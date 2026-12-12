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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String TEST_ADMIN_SECRET = "unit-test-admin-secret-value";
    private static final long REFRESH_TTL_MS = 604_800_000L;

    @Mock
    private UserRepository userRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private UserLoginAuditRepository userLoginAuditRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtTokenProvider tokenProvider;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                userRepository,
                refreshTokenRepository,
                userLoginAuditRepository,
                passwordEncoder,
                authenticationManager,
                tokenProvider,
                REFRESH_TTL_MS,
                TEST_ADMIN_SECRET
        );
    }

    @Test
    void registerCreatesRegularUserWithHashedPasswordAndHashedRefreshToken() {
        RegisterRequest req = new RegisterRequest("  Asha Verma ", "  Asha@Example.COM ", "Password123!", null);
        UUID userId = UUID.randomUUID();

        when(userRepository.existsByEmail("asha@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123!")).thenReturn("$2a$10$encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(userId);
            return u;
        });
        when(tokenProvider.generateTokenFromUserId(userId, "asha@example.com", "USER")).thenReturn("jwt-access");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse res = authService.register(req);

        assertThat(res.getAccessToken()).isEqualTo("jwt-access");
        assertThat(res.getRefreshToken()).isNotBlank();
        assertThat(res.getUser().getRole()).isEqualTo("USER");
        assertThat(res.getUser().getEmail()).isEqualTo("asha@example.com");
        assertThat(res.getUser().getName()).isEqualTo("Asha Verma");

        // Stored refresh token in DB must be the SHA-256 hash, never the raw token
        ArgumentCaptor<RefreshToken> rtCaptor = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository).save(rtCaptor.capture());
        assertThat(rtCaptor.getValue().getToken())
                .isEqualTo(AuthService.hashToken(res.getRefreshToken()))
                .isNotEqualTo(res.getRefreshToken());
    }

    @Test
    void registerWithValidAdminSecretAssignsAdminRole() {
        RegisterRequest req = new RegisterRequest("Admin One", "admin@example.com", "Password123!", TEST_ADMIN_SECRET);
        UUID userId = UUID.randomUUID();

        when(userRepository.existsByEmail("admin@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123!")).thenReturn("$2a$10$encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(userId);
            return u;
        });
        when(tokenProvider.generateTokenFromUserId(userId, "admin@example.com", "ADMIN")).thenReturn("admin-jwt");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse res = authService.register(req);

        assertThat(res.getUser().getRole()).isEqualTo("ADMIN");
        assertThat(res.getAccessToken()).isEqualTo("admin-jwt");
    }

    @Test
    void loginRejectsNonAdminUserOnAdminPortalWithoutIssuingTokens() {
        UUID userId = UUID.randomUUID();
        User aspirant = User.builder()
                .id(userId)
                .name("Regular Aspirant")
                .email("aspirant@example.com")
                .passwordHash("$2a$10$encoded")
                .role("USER")
                .build();
        CustomUserDetails principal = CustomUserDetails.create(aspirant);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findById(userId)).thenReturn(Optional.of(aspirant));

        LoginRequest adminPortalLogin = new LoginRequest("aspirant@example.com", "Password123!", "ADMIN");

        assertThatThrownBy(() -> authService.login(adminPortalLogin, "127.0.0.1", "TestBrowser"))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Administrator privileges");

        verify(tokenProvider, never()).generateToken(any());
        verify(refreshTokenRepository, never()).save(any());
        verify(userLoginAuditRepository, never()).save(any());
    }

    @Test
    void registerWithInvalidAdminSecretThrowsAndDoesNotSaveUser() {
        RegisterRequest req = new RegisterRequest("Fake Admin", "fake@example.com", "Password123!", "wrong-secret");
        when(userRepository.existsByEmail("fake@example.com")).thenReturn(false);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Invalid Admin Secret Key");

        verify(userRepository, never()).save(any());
    }

    @Test
    void registerRejectsDuplicateEmail() {
        RegisterRequest req = new RegisterRequest("Dup User", "dup@example.com", "Password123!", null);
        when(userRepository.existsByEmail("dup@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("already exists");
    }

    @Test
    void loginAuthenticatesRecordsAuditAndReplacesRefreshTokens() {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .name("Aspirant")
                .email("aspirant@example.com")
                .passwordHash("$2a$10$encoded")
                .role("USER")
                .build();
        CustomUserDetails principal = CustomUserDetails.create(user);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(tokenProvider.generateToken(auth)).thenReturn("login-jwt");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse res = authService.login(new LoginRequest("Aspirant@Example.com", "Password123!"), "198.51.100.7", "Chrome");

        assertThat(res.getAccessToken()).isEqualTo("login-jwt");
        assertThat(res.getRefreshToken()).isNotBlank();
        assertThat(user.getLastLoginIp()).isEqualTo("198.51.100.7");
        verify(userLoginAuditRepository).save(any(UserLoginAudit.class));
        verify(refreshTokenRepository).deleteByUserId(userId);
    }

    @Test
    void loginLocksAccountAfterFiveConsecutiveFailures() {
        LoginRequest req = new LoginRequest("locked@example.com", "bad-password");
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));

        for (int i = 0; i < 4; i++) {
            assertThatThrownBy(() -> authService.login(req))
                    .isInstanceOf(BadCredentialsException.class);
        }

        // 5th failure triggers lockout
        assertThatThrownBy(() -> authService.login(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Account temporarily locked");

        // 6th attempt fails immediately without calling AuthenticationManager again
        assertThatThrownBy(() -> authService.login(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Too many failed login attempts");

        verify(authenticationManager, times(5)).authenticate(any());
    }

    @Test
    void refreshTokenRotatesTokenAndDeletesPresentedOne() {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId).name("Aspirant").email("a@example.com").passwordHash("hash").role("USER").build();
        String presentedRaw = "original-refresh-token-value";
        String presentedHash = AuthService.hashToken(presentedRaw);
        RefreshToken stored = RefreshToken.builder()
                .id(UUID.randomUUID())
                .user(user)
                .token(presentedHash)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();

        when(refreshTokenRepository.findByToken(presentedHash)).thenReturn(Optional.of(stored));
        when(tokenProvider.generateTokenFromUserId(userId, "a@example.com", "USER")).thenReturn("new-access-jwt");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse res = authService.refreshToken(new RefreshTokenRequest(presentedRaw));

        assertThat(res.getAccessToken()).isEqualTo("new-access-jwt");
        assertThat(res.getRefreshToken())
                .isNotBlank()
                .isNotEqualTo(presentedRaw);

        verify(refreshTokenRepository).delete(stored);
        ArgumentCaptor<RefreshToken> savedCaptor = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository).save(savedCaptor.capture());
        assertThat(savedCaptor.getValue().getToken()).isEqualTo(AuthService.hashToken(res.getRefreshToken()));
    }

    @Test
    void refreshTokenDeletesAndRejectsExpiredToken() {
        User user = User.builder()
                .id(UUID.randomUUID()).name("Aspirant").email("a@example.com").passwordHash("hash").role("USER").build();
        String raw = "expired-token";
        RefreshToken expired = RefreshToken.builder()
                .id(UUID.randomUUID())
                .user(user)
                .token(AuthService.hashToken(raw))
                .expiresAt(LocalDateTime.now().minusMinutes(5))
                .build();

        when(refreshTokenRepository.findByToken(AuthService.hashToken(raw))).thenReturn(Optional.of(expired));

        assertThatThrownBy(() -> authService.refreshToken(new RefreshTokenRequest(raw)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("expired");

        verify(refreshTokenRepository).delete(expired);
        verify(refreshTokenRepository, never()).save(any());
    }

    @Test
    void refreshTokenRejectsUnknownOrBlankToken() {
        assertThatThrownBy(() -> authService.refreshToken(new RefreshTokenRequest("   ")))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Invalid refresh token");

        when(refreshTokenRepository.findByToken(AuthService.hashToken("unknown"))).thenReturn(Optional.empty());
        assertThatThrownBy(() -> authService.refreshToken(new RefreshTokenRequest("unknown")))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Invalid refresh token");
    }

    @Test
    void logoutAndRevokeRefreshTokenDeleteStoredTokens() {
        UUID userId = UUID.randomUUID();
        authService.logout(userId);
        verify(refreshTokenRepository).deleteByUserId(userId);

        String raw = "token-to-revoke";
        RefreshToken token = RefreshToken.builder().token(AuthService.hashToken(raw)).build();
        when(refreshTokenRepository.findByToken(eq(AuthService.hashToken(raw)))).thenReturn(Optional.of(token));

        authService.revokeRefreshToken(raw);
        verify(refreshTokenRepository).delete(token);

        // Blank token is a safe no-op
        authService.revokeRefreshToken("  ");
        verifyNoMoreInteractions(refreshTokenRepository);
    }
}
