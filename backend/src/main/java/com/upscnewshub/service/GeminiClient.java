package com.upscnewshub.service;

/**
 * Abstraction over the external Gemini LLM API so unit and integration tests
 * can mock LLM calls without requiring an API key or network access.
 */
public interface GeminiClient {

    boolean isConfigured();

    String generateContent(String systemPrompt, String userPrompt);
}
