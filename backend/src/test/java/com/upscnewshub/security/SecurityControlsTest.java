package com.upscnewshub.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.upscnewshub.config.InvalidSecretsException;
import com.upscnewshub.config.SecretsValidator;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

class SecurityControlsTest {

    private static final String VALID_JWT_SECRET = "0123456789abcdef0123456789abcdef";

    @Test
    void secretsValidatorRejectsMissingShortAndPublishedSecrets() {
        assertThatThrownBy(() -> SecretsValidator.requireValid("", ""))
                .isInstanceOf(InvalidSecretsException.class)
                .hasMessageContaining("JWT_SECRET is not set")
                .hasMessageContaining("ADMIN_SECRET is not set");

        assertThatThrownBy(() -> SecretsValidator.requireValid("short-key", "strong-admin"))
                .isInstanceOf(InvalidSecretsException.class)
                .hasMessageContaining("at least 32 bytes");

        assertThatThrownBy(() -> SecretsValidator.requireValid(VALID_JWT_SECRET, "UPSC_ADMIN_2026"))
                .isInstanceOf(InvalidSecretsException.class)
                .hasMessageContaining("placeholder or previously published");

        // Valid combination succeeds
        SecretsValidator.requireValid(VALID_JWT_SECRET, "fresh-random-admin-passphrase");
    }

    @Test
    void jwtTokenProviderGeneratesValidatesAndRejectsShortOrTamperedTokens() {
        assertThatThrownBy(() -> new JwtTokenProvider("too-short", 60_000))
                .isInstanceOf(InvalidSecretsException.class);

        JwtTokenProvider provider = new JwtTokenProvider(VALID_JWT_SECRET, 60_000);
        UUID userId = UUID.randomUUID();
        String token = provider.generateTokenFromUserId(userId, "user@example.com", "USER");

        assertThat(provider.validateToken(token)).isTrue();
        assertThat(provider.getUserIdFromToken(token)).isEqualTo(userId);
        assertThat(provider.validateToken(token + "tampered")).isFalse();
        assertThat(provider.validateToken("not-a-jwt")).isFalse();
    }

    @Test
    void corsOriginParserRejectsWildcardsEmptyAndInvalidSchemes() {
        assertThat(SecurityConfig.parseAllowedOrigins("https://app.example.com, http://localhost:5173"))
                .containsExactly("https://app.example.com", "http://localhost:5173");

        assertThatThrownBy(() -> SecurityConfig.parseAllowedOrigins("*"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("wildcards");

        assertThatThrownBy(() -> SecurityConfig.parseAllowedOrigins("https://*.example.com"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("wildcards");

        assertThatThrownBy(() -> SecurityConfig.parseAllowedOrigins("  "))
                .isInstanceOf(IllegalStateException.class);

        assertThatThrownBy(() -> SecurityConfig.parseAllowedOrigins("example.com"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("http:// or https://");
    }

    @Test
    void authRateLimitFilterEnforcesPerIpLimitAndResetsAfterWindow() throws Exception {
        ObjectMapper mapper = new ObjectMapper().registerModule(new JavaTimeModule());
        MutableClock clock = new MutableClock(Instant.parse("2026-12-11T10:00:00Z"));
        AuthRateLimitFilter filter = new AuthRateLimitFilter(2, mapper, clock);

        FilterChain chain = mock(FilterChain.class);

        // First 2 POST /api/auth/login pass
        for (int i = 0; i < 2; i++) {
            MockHttpServletRequest req = postRequest("/api/auth/login", "203.0.113.5");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertThat(res.getStatus()).isEqualTo(200);
        }
        verify(chain, times(2)).doFilter(any(), any());

        // 3rd POST /api/auth/login from same IP -> 429 + Retry-After
        MockHttpServletResponse blocked = new MockHttpServletResponse();
        filter.doFilter(postRequest("/api/auth/login", "203.0.113.5"), blocked, chain);
        assertThat(blocked.getStatus()).isEqualTo(429);
        assertThat(blocked.getHeader("Retry-After")).isNotBlank();
        assertThat(blocked.getContentAsString()).contains("RATE_LIMITED");

        // Separate endpoint (/api/auth/register) has its own counter
        MockHttpServletResponse regRes = new MockHttpServletResponse();
        filter.doFilter(postRequest("/api/auth/register", "203.0.113.5"), regRes, chain);
        assertThat(regRes.getStatus()).isEqualTo(200);

        // Advance clock by 61 seconds -> login window resets
        clock.advanceSeconds(61);
        MockHttpServletResponse afterWindow = new MockHttpServletResponse();
        filter.doFilter(postRequest("/api/auth/login", "203.0.113.5"), afterWindow, chain);
        assertThat(afterWindow.getStatus()).isEqualTo(200);
    }

    private static MockHttpServletRequest postRequest(String path, String remoteAddr) {
        MockHttpServletRequest req = new MockHttpServletRequest("POST", path);
        req.setServletPath(path);
        req.setRemoteAddr(remoteAddr);
        return req;
    }

    private static final class MutableClock extends Clock {
        private Instant current;

        MutableClock(Instant initial) {
            this.current = initial;
        }

        void advanceSeconds(long seconds) {
            this.current = this.current.plusSeconds(seconds);
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return current;
        }
    }
}
