package com.upscnewshub.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Component
public class HttpGeminiClient implements GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(HttpGeminiClient.class);
    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String geminiApiKey;

    @Autowired
    public HttpGeminiClient(ObjectMapper objectMapper,
                            @Value("${app.ai.gemini.api-key:${GEMINI_API_KEY:}}") String geminiApiKey) {
        this(new RestTemplate(), objectMapper, geminiApiKey);
    }

    HttpGeminiClient(RestTemplate restTemplate, ObjectMapper objectMapper, String geminiApiKey) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.geminiApiKey = geminiApiKey;
    }

    @Override
    public boolean isConfigured() {
        return geminiApiKey != null && !geminiApiKey.trim().isEmpty();
    }

    @Override
    public String generateContent(String systemPrompt, String userPrompt) {
        if (!isConfigured()) {
            throw new IllegalStateException("Gemini API key is not configured");
        }

        Map<String, Object> payload = Map.of(
                "contents", List.of(
                        Map.of("role", "user", "parts", List.of(
                                Map.of("text", systemPrompt + "\n\n" + userPrompt)
                        ))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.1,
                        "maxOutputTokens", 1500
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        // Send API key in header rather than URL query parameter to keep it out of error logs and proxies.
        headers.set("x-goog-api-key", geminiApiKey.trim());

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(payload, headers);
        ResponseEntity<String> apiResponse = restTemplate.exchange(GEMINI_URL, HttpMethod.POST, requestEntity, String.class);

        if (apiResponse.getStatusCode().is2xxSuccessful() && apiResponse.getBody() != null) {
            try {
                JsonNode root = objectMapper.readTree(apiResponse.getBody());
                JsonNode candidate = root.path("candidates").get(0);
                return candidate.path("content").path("parts").get(0).path("text").asText();
            } catch (Exception e) {
                log.error("Failed to parse Gemini response", e);
            }
        }

        throw new RuntimeException("Empty or invalid Gemini response");
    }
}
