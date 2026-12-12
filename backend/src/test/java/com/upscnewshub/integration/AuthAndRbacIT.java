package com.upscnewshub.integration;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthAndRbacIT extends AbstractPostgresIT {

    private static final String TEST_ADMIN_SECRET = "test-admin-secret-for-integration-tests";

    @Test
    void seededDemoAdminWasRemovedByFlywayV4() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@upsc.gov.in",
                                "password", "Password123!"
                        ))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.errorCode").value("INVALID_CREDENTIALS"));
    }

    @Test
    void loginRefreshRotationAndLogoutRevocationFlow() throws Exception {
        String email = "aspirant-" + UUID.randomUUID() + "@example.com";
        registerUser("Aspirant One", email, "Password123!", null);

        // 1. Login returns access token + refresh token
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", "Password123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.user.role").value("USER"))
                .andReturn();

        JsonNode loginData = objectMapper.readTree(loginResult.getResponse().getContentAsString()).path("data");
        String accessToken = loginData.path("accessToken").asText();
        String refreshToken = loginData.path("refreshToken").asText();
        assertThat(accessToken).isNotBlank();
        assertThat(refreshToken).isNotBlank();

        // 2. /api/auth/me requires authentication (401 without token, 200 with Bearer token)
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value(email));

        // 3. Refresh returns a NEW rotated refresh token
        MvcResult refreshResult = mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();

        JsonNode refreshData = objectMapper.readTree(refreshResult.getResponse().getContentAsString()).path("data");
        String rotatedAccess = refreshData.path("accessToken").asText();
        String rotatedRefresh = refreshData.path("refreshToken").asText();
        assertThat(rotatedRefresh).isNotBlank().isNotEqualTo(refreshToken);

        // 4. Replaying the old (pre-rotation) refresh token fails
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isBadRequest());

        // 5. Logout revokes the rotated refresh token
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + rotatedAccess)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", rotatedRefresh))))
                .andExpect(status().isOk());

        // 6. Revoked token can no longer be refreshed
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", rotatedRefresh))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void aspirantRoleGets403OnAdminRoutesWhileAdminGets200() throws Exception {
        String aspirantEmail = "user-" + UUID.randomUUID() + "@example.com";
        String adminEmail = "admin-" + UUID.randomUUID() + "@example.com";

        String aspirantToken = registerUser("Regular Aspirant", aspirantEmail, "Password123!", null)
                .path("accessToken").asText();
        String adminToken = registerUser("Verified Admin", adminEmail, "Password123!", TEST_ADMIN_SECRET)
                .path("accessToken").asText();

        // Aspirant cannot log in via the ADMIN portal (403 Forbidden), while Admin succeeds (200 OK)
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", aspirantEmail,
                                "password", "Password123!",
                                "portal", "ADMIN"
                        ))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", adminEmail,
                                "password", "Password123!",
                                "portal", "ADMIN"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("ADMIN"));

        String[] adminRoutes = {
                "/api/admin/users",
                "/api/admin/login-history",
                "/api/admin/channels",
                "/api/admin/feedback"
        };

        for (String route : adminRoutes) {
            // Unauthenticated -> 401
            mockMvc.perform(get(route))
                    .andExpect(status().isUnauthorized());

            // Aspirant (role USER) -> 403
            mockMvc.perform(get(route)
                            .header("Authorization", "Bearer " + aspirantToken))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));

            // Admin (role ADMIN) -> 200
            mockMvc.perform(get(route)
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }
    }
}
