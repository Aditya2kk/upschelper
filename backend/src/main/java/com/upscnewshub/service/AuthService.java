package com.upscnewshub.service;

import com.upscnewshub.dto.*;
import com.upscnewshub.entity.RefreshToken;
import com.upscnewshub.entity.User;
import com.upscnewshub.entity.UserLoginAudit;
import com.upscnewshub.exception.BadRequestException;
import com.upscnewshub.repository.RefreshTokenRepository;
import com.upscnewshub.repository.UserLoginAuditRepository;
import com.upscnewshub.repository.UserRepository;
import com.upscnewshub.security.CustomUserDetails;
import com.upscnewshub.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    /** 256 bits of randomness per refresh token. */
    private static final int REFRESH_TOKEN_BYTES = 32;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserLoginAuditRepository userLoginAuditRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final long refreshExpirationMs;
    private final String adminSecret;

    // Brute-force protection: track failed attempts per email
    private final Map<String, Integer> failedAttempts = new ConcurrentHashMap<>();
    private final Map<String, Instant> lockoutExpiry = new ConcurrentHashMap<>();
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCKOUT_DURATION_SECONDS = 300; // 5 minutes

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       UserLoginAuditRepository userLoginAuditRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider,
                       @Value("${app.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs,
                       @Value("${app.security.admin-secret:}") String adminSecret) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.userLoginAuditRepository = userLoginAuditRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.refreshExpirationMs = refreshExpirationMs;
        this.adminSecret = adminSecret;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with this email address already exists.");
        }

        String userRole = "USER";
        if (request.getAdminSecret() != null && !request.getAdminSecret().trim().isEmpty()) {
            if (isValidAdminSecret(request.getAdminSecret().trim())) {
                userRole = "ADMIN";
                log.info("Registering user '{}' with verified ADMIN role.", normalizedEmail);
            } else {
                throw new BadRequestException("Invalid Admin Secret Key. Please check your admin passphrase.");
            }
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(userRole)
                .lastLoginAt(LocalDateTime.now())
                .build();

        user = userRepository.save(user);

        String accessToken = tokenProvider.generateTokenFromUserId(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = issueRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(mapToUserDto(user))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String clientIp, String userAgent) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        // Check if account is temporarily locked out due to excessive failed attempts
        Instant lockoutUntil = lockoutExpiry.get(normalizedEmail);
        if (lockoutUntil != null) {
            if (Instant.now().isBefore(lockoutUntil)) {
                long remainingSeconds = lockoutUntil.getEpochSecond() - Instant.now().getEpochSecond();
                long remainingMinutes = Math.max(1, (remainingSeconds + 59) / 60);
                throw new BadRequestException("Too many failed login attempts. Please try again in " + remainingMinutes + " minute(s).");
            } else {
                // Lockout period expired
                lockoutExpiry.remove(normalizedEmail);
                failedAttempts.remove(normalizedEmail);
            }
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
            );
            // Login successful: reset failed attempt counters
            failedAttempts.remove(normalizedEmail);
            lockoutExpiry.remove(normalizedEmail);
        } catch (BadCredentialsException ex) {
            // Track failed attempt
            int attempts = failedAttempts.getOrDefault(normalizedEmail, 0) + 1;
            failedAttempts.put(normalizedEmail, attempts);

            if (attempts >= MAX_FAILED_ATTEMPTS) {
                lockoutExpiry.put(normalizedEmail, Instant.now().plusSeconds(LOCKOUT_DURATION_SECONDS));
                throw new BadRequestException("Too many failed login attempts. Account temporarily locked for 5 minutes.");
            }

            throw new BadCredentialsException("Invalid email or password");
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new BadRequestException("User not found"));

        // Enforce Admin portal role restriction server-side before issuing tokens or logging success
        if ("ADMIN".equalsIgnoreCase(request.getPortal()) && !"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new AccessDeniedException(
                    "Access denied. This account is an Aspirant account and does not have Administrator privileges.");
        }

        // Record last login timestamp, IP address, and User-Agent
        user.setLastLoginAt(LocalDateTime.now());
        if (clientIp != null && !clientIp.isEmpty()) {
            user.setLastLoginIp(clientIp);
        }
        if (userAgent != null && !userAgent.isEmpty()) {
            user.setUserAgent(userAgent.length() > 490 ? userAgent.substring(0, 490) : userAgent);
        }
        user = userRepository.save(user);

        // Record login audit event
        try {
            UserLoginAudit audit = new UserLoginAudit(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                clientIp,
                userAgent
            );
            userLoginAuditRepository.save(audit);
        } catch (Exception e) {
            log.warn("Could not save login audit log: {}", e.getMessage());
        }

        String accessToken = tokenProvider.generateToken(authentication);

        // Delete old refresh tokens for user (one active session per user, as before)
        refreshTokenRepository.deleteByUserId(user.getId());
        String refreshToken = issueRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(mapToUserDto(user))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        return login(request, null, null);
    }

    /**
     * Exchanges a refresh token for a new access token AND a new refresh token.
     * The presented token is deleted (rotation), so each refresh token works only once.
     * noRollbackFor keeps the deletion of an expired token even though we then throw.
     */
    @Transactional(noRollbackFor = BadRequestException.class)
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String presented = request.getRefreshToken();
        if (presented == null || presented.isBlank()) {
            throw new BadRequestException("Invalid refresh token");
        }

        RefreshToken stored = refreshTokenRepository.findByToken(hashToken(presented.trim()))
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        // One-time use: revoke the presented token whether or not it is still valid.
        refreshTokenRepository.delete(stored);

        if (stored.isExpired()) {
            throw new BadRequestException("Refresh token has expired. Please sign in again");
        }

        User user = stored.getUser();
        String accessToken = tokenProvider.generateTokenFromUserId(user.getId(), user.getEmail(), user.getRole());
        String rotatedRefreshToken = issueRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rotatedRefreshToken)
                .user(mapToUserDto(user))
                .build();
    }

    /** Revokes every refresh token belonging to the user. */
    @Transactional
    public void logout(UUID userId) {
        refreshTokenRepository.deleteByUserId(userId);
    }

    /** Revokes a single refresh token by its raw value (idempotent if already revoked). */
    @Transactional
    public void revokeRefreshToken(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        refreshTokenRepository.findByToken(hashToken(rawRefreshToken.trim()))
                .ifPresent(refreshTokenRepository::delete);
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User not found"));
        return mapToUserDto(user);
    }

    /**
     * Creates a new random refresh token, stores only its SHA-256 hash and returns the raw value
     * (which is sent to the client exactly once).
     */
    private String issueRefreshToken(User user) {
        byte[] randomBytes = new byte[REFRESH_TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(randomBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(hashToken(rawToken))
                .expiresAt(LocalDateTime.now().plus(Duration.ofMillis(refreshExpirationMs)))
                .build();
        refreshTokenRepository.save(refreshToken);
        return rawToken;
    }

    static String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(rawToken.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    /** Constant-time comparison so response timing does not leak the admin secret. */
    private boolean isValidAdminSecret(String candidate) {
        if (adminSecret == null || adminSecret.isBlank()) {
            return false;
        }
        return MessageDigest.isEqual(
                candidate.getBytes(StandardCharsets.UTF_8),
                adminSecret.trim().getBytes(StandardCharsets.UTF_8));
    }

    private UserDto mapToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .avatarUrl(user.getAvatarUrl())
                .lastLoginAt(user.getLastLoginAt())
                .lastLoginIp(user.getLastLoginIp())
                .userAgent(user.getUserAgent())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
