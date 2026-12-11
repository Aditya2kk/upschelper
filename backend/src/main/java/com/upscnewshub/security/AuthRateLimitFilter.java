package com.upscnewshub.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.upscnewshub.dto.ApiResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Clock;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Fixed-window rate limiter for POST /api/auth/login and POST /api/auth/register,
 * keyed by client IP and endpoint. In-memory and per instance (no extra dependency);
 * it complements the per-email lockout in AuthService, which an attacker can sidestep
 * by rotating emails.
 */
public class AuthRateLimitFilter extends OncePerRequestFilter {

    static final Set<String> LIMITED_PATHS = Set.of("/api/auth/login", "/api/auth/register");
    private static final long WINDOW_MS = 60_000;
    private static final int CLEANUP_THRESHOLD = 10_000;

    private final int maxRequestsPerWindow;
    private final Clock clock;
    private final ObjectMapper objectMapper;
    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    public AuthRateLimitFilter(int maxRequestsPerWindow, ObjectMapper objectMapper) {
        this(maxRequestsPerWindow, objectMapper, Clock.systemUTC());
    }

    AuthRateLimitFilter(int maxRequestsPerWindow, ObjectMapper objectMapper, Clock clock) {
        if (maxRequestsPerWindow < 1) {
            throw new IllegalArgumentException("auth-requests-per-minute must be >= 1");
        }
        this.maxRequestsPerWindow = maxRequestsPerWindow;
        this.objectMapper = objectMapper;
        this.clock = clock;
    }

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        return !"POST".equalsIgnoreCase(request.getMethod())
                || !LIMITED_PATHS.contains(request.getServletPath());
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        long now = clock.millis();
        if (windows.size() > CLEANUP_THRESHOLD) {
            windows.values().removeIf(w -> now - w.startMs >= WINDOW_MS);
        }

        String key = request.getRemoteAddr() + "|" + request.getServletPath();
        Window window = windows.compute(key, (k, w) ->
                (w == null || now - w.startMs >= WINDOW_MS) ? new Window(now) : w.increment());

        if (window.count > maxRequestsPerWindow) {
            long retryAfterSeconds = Math.max(1, (window.startMs + WINDOW_MS - now + 999) / 1000);
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            ApiResponse<Void> body = ApiResponse.error(
                    "Too many requests. Please try again in " + retryAfterSeconds + " seconds.",
                    "RATE_LIMITED", request.getRequestURI());
            objectMapper.writeValue(response.getOutputStream(), body);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private static final class Window {
        final long startMs;
        final int count;

        Window(long startMs) {
            this(startMs, 1);
        }

        private Window(long startMs, int count) {
            this.startMs = startMs;
            this.count = count;
        }

        Window increment() {
            return new Window(startMs, count + 1);
        }
    }
}
