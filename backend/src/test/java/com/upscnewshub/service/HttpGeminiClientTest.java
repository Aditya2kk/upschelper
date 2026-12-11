package com.upscnewshub.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class HttpGeminiClientTest {

    @Test
    void sendsApiKeyInHeaderNotUrlAndParsesCandidateText() {
        RestTemplate restTemplate = mock(RestTemplate.class);
        HttpGeminiClient client = new HttpGeminiClient(restTemplate, new ObjectMapper(), "  test-gemini-key  ");

        String body = """
                {
                  "candidates": [
                    { "content": { "parts": [ { "text": "## Key Developments\\n- Verified fact." } ] } }
                  ]
                }
                """;
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), eq(String.class)))
                .thenReturn(ResponseEntity.ok(body));

        assertThat(client.isConfigured()).isTrue();
        String result = client.generateContent("sys", "usr");

        assertThat(result).isEqualTo("## Key Developments\n- Verified fact.");

        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<HttpEntity<?>> entityCaptor = ArgumentCaptor.forClass(HttpEntity.class);
        verify(restTemplate).exchange(urlCaptor.capture(), eq(HttpMethod.POST), entityCaptor.capture(), eq(String.class));

        assertThat(urlCaptor.getValue()).doesNotContain("key=").doesNotContain("test-gemini-key");
        assertThat(entityCaptor.getValue().getHeaders().getFirst("x-goog-api-key")).isEqualTo("test-gemini-key");
    }

    @Test
    void unconfiguredClientReportsNotConfiguredAndRefusesCall() {
        HttpGeminiClient client = new HttpGeminiClient(mock(RestTemplate.class), new ObjectMapper(), "   ");

        assertThat(client.isConfigured()).isFalse();
        assertThatThrownBy(() -> client.generateContent("sys", "usr"))
                .isInstanceOf(IllegalStateException.class);
    }
}
