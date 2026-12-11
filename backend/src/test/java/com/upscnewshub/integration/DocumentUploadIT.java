package com.upscnewshub.integration;

import com.fasterxml.jackson.databind.JsonNode;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DocumentUploadIT extends AbstractPostgresIT {

    @Test
    void validPdfUploadIndexesWithMockedOcrAndAnswersQueryWithMockedGemini() throws Exception {
        String email = "uploader-" + UUID.randomUUID() + "@example.com";
        String token = registerUser("PDF Aspirant", email, "Password123!", null)
                .path("accessToken").asText();

        // Mock OCR engine (no Windows needed) and Gemini client (no API key needed)
        when(ocrService.ocrPagesBatch(any(PDDocument.class), anyList()))
                .thenReturn(Map.of(0, "DRDO successfully tested the BrahMos supersonic cruise missile for the Indian Navy."));
        when(geminiClient.isConfigured()).thenReturn(true);
        when(geminiClient.generateContent(anyString(), anyString()))
                .thenReturn("## Key Developments\n- BrahMos tested by DRDO (Page 1)");

        // Upload a scanned (blank text layer) valid PDF so OCR path is exercised cross-platform
        byte[] validPdfBytes = createBlankPdfBytes();
        MockMultipartFile file = new MockMultipartFile(
                "file", "daily-brief.pdf", "application/pdf", validPdfBytes);

        MvcResult uploadResult = mockMvc.perform(multipart("/api/documents/upload")
                        .file(file)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.originalName").value("daily-brief.pdf"))
                .andReturn();

        String docId = objectMapper.readTree(uploadResult.getResponse().getContentAsString())
                .path("data").path("id").asText();
        assertThat(docId).isNotBlank();

        // Poll until async processing finishes and status becomes READY
        String status = pollUntilProcessed(docId, token);
        assertThat(status).isEqualTo("READY");

        // Query the indexed document using mocked Gemini client
        mockMvc.perform(post("/api/ai/document-query")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "documentId", docId,
                                "query", "defence",
                                "action", "QUERY"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.answer").value("## Key Developments\n- BrahMos tested by DRDO (Page 1)"))
                .andExpect(jsonPath("$.data.sources[0].pageNumber").value(1));
    }

    @Test
    void uploadValidatesAuthContentTypeMagicBytesAnd50MbSizeLimit() throws Exception {
        String email = "validator-" + UUID.randomUUID() + "@example.com";
        String token = registerUser("Upload Validator", email, "Password123!", null)
                .path("accessToken").asText();

        MockMultipartFile validPdf = new MockMultipartFile(
                "file", "valid.pdf", "application/pdf", createNativeTextPdfBytes());

        // 1. Unauthenticated -> 401
        mockMvc.perform(multipart("/api/documents/upload").file(validPdf))
                .andExpect(status().isUnauthorized());

        // 2. Wrong Content-Type -> 400
        MockMultipartFile wrongMime = new MockMultipartFile(
                "file", "notes.pdf", "text/plain", "%PDF-1.4\n".getBytes(StandardCharsets.US_ASCII));
        mockMvc.perform(multipart("/api/documents/upload")
                        .file(wrongMime)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("BAD_REQUEST"));

        // 3. Fake PDF (application/pdf + .pdf extension, but non-%PDF- content) -> 400
        MockMultipartFile fakePdf = new MockMultipartFile(
                "file", "fake.pdf", "application/pdf", "<html>not a pdf</html>".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/documents/upload")
                        .file(fakePdf)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("BAD_REQUEST"));

        // 4. Oversize (> 50 MB) -> 413 Payload Too Large
        MockMultipartFile oversized = new MockMultipartFile(
                "file", "huge.pdf", "application/pdf", "%PDF-1.4\n".getBytes(StandardCharsets.US_ASCII)) {
            @Override
            public long getSize() {
                return 50L * 1024 * 1024 + 1;
            }
        };
        mockMvc.perform(multipart("/api/documents/upload")
                        .file(oversized)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.errorCode").value("FILE_TOO_LARGE"));
    }

    private String pollUntilProcessed(String docId, String token) throws Exception {
        long deadline = System.currentTimeMillis() + 10_000;
        String currentStatus = "PROCESSING";
        while (System.currentTimeMillis() < deadline) {
            MvcResult res = mockMvc.perform(get("/api/documents/" + docId + "/status")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andReturn();
            JsonNode data = objectMapper.readTree(res.getResponse().getContentAsString()).path("data");
            currentStatus = data.path("processingStatus").asText();
            if (!"PROCESSING".equalsIgnoreCase(currentStatus)) {
                return currentStatus;
            }
            Thread.sleep(150);
        }
        return currentStatus;
    }

    private static byte[] createBlankPdfBytes() throws IOException {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.addPage(new PDPage());
            doc.save(out);
            return out.toByteArray();
        }
    }

    private static byte[] createNativeTextPdfBytes() throws IOException {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 10);
                stream.newLineAtOffset(40, 720);
                stream.showText("Sample native PDF text for upload validation integration test.");
                stream.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
