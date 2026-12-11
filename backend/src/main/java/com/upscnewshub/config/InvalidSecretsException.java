package com.upscnewshub.config;

import java.util.List;

/** Thrown at startup when required secrets are missing or too weak. */
public class InvalidSecretsException extends IllegalStateException {

    private final List<String> problems;

    public InvalidSecretsException(List<String> problems) {
        super("Invalid security configuration: " + String.join(" ", problems));
        this.problems = List.copyOf(problems);
    }

    public List<String> getProblems() {
        return problems;
    }
}
