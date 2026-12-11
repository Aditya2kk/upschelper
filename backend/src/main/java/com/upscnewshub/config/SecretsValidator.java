package com.upscnewshub.config;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Validates the secrets the backend cannot run safely without.
 * Messages never include the secret values themselves.
 */
public final class SecretsValidator {

    /** HMAC-SHA256 needs a key of at least 256 bits. */
    public static final int MIN_JWT_SECRET_BYTES = 32;

    /** Values that were committed to this repository in the past or are placeholders and must never be used. */
    private static final Set<String> PUBLISHED_VALUES = Set.of(
            "UPSC_ADMIN_2026",
            "CHANGE_ME",
            "CHANGE_ME_AT_LEAST_32_BYTES",
            "upsc-newshub-ai-secret-key-for-development-only-change-in-production-must-be-256-bits",
            "your-super-secret-jwt-key-change-this-in-production-minimum-256-bits"
    );

    private SecretsValidator() {}

    public static List<String> jwtSecretProblems(String jwtSecret) {
        List<String> problems = new ArrayList<>();
        if (jwtSecret == null || jwtSecret.isBlank()) {
            problems.add("JWT_SECRET is not set.");
            return problems;
        }
        int bytes = jwtSecret.getBytes(StandardCharsets.UTF_8).length;
        if (bytes < MIN_JWT_SECRET_BYTES) {
            problems.add("JWT_SECRET is too short (" + bytes + " bytes); it must be at least "
                    + MIN_JWT_SECRET_BYTES + " bytes.");
        }
        if (PUBLISHED_VALUES.contains(jwtSecret.trim())) {
            problems.add("JWT_SECRET uses a placeholder or previously published value; generate a new random secret.");
        }
        return problems;
    }

    public static List<String> adminSecretProblems(String adminSecret) {
        List<String> problems = new ArrayList<>();
        if (adminSecret == null || adminSecret.isBlank()) {
            problems.add("ADMIN_SECRET is not set.");
        } else if (PUBLISHED_VALUES.contains(adminSecret.trim())) {
            problems.add("ADMIN_SECRET uses a placeholder or previously published value; generate a new random secret.");
        }
        return problems;
    }

    /** @throws InvalidSecretsException listing every problem found */
    public static void requireValid(String jwtSecret, String adminSecret) {
        List<String> problems = new ArrayList<>(jwtSecretProblems(jwtSecret));
        problems.addAll(adminSecretProblems(adminSecret));
        if (!problems.isEmpty()) {
            throw new InvalidSecretsException(problems);
        }
    }
}
