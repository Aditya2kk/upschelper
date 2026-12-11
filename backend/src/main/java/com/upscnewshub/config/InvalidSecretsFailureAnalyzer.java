package com.upscnewshub.config;

import org.springframework.boot.diagnostics.AbstractFailureAnalyzer;
import org.springframework.boot.diagnostics.FailureAnalysis;

/** Prints a readable "APPLICATION FAILED TO START" report for {@link InvalidSecretsException}. */
public class InvalidSecretsFailureAnalyzer extends AbstractFailureAnalyzer<InvalidSecretsException> {

    @Override
    protected FailureAnalysis analyze(Throwable rootFailure, InvalidSecretsException cause) {
        String description = "Required security configuration is missing or invalid:\n  - "
                + String.join("\n  - ", cause.getProblems());
        String action = "Set the environment variables listed above (see .env.example). "
                + "Generate strong values with, for example: openssl rand -base64 48";
        return new FailureAnalysis(description, action, cause);
    }
}
