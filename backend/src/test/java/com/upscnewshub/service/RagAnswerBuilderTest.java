package com.upscnewshub.service;

import com.upscnewshub.dto.DocumentQueryRequest;
import com.upscnewshub.dto.DocumentQueryResponse;
import com.upscnewshub.entity.Document;
import com.upscnewshub.entity.DocumentChunk;
import com.upscnewshub.repository.DocumentChunkRepository;
import com.upscnewshub.repository.DocumentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RagAnswerBuilderTest {

    private KeywordScorer keywordScorer;
    private RagAnswerBuilder builder;

    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private DocumentChunkRepository documentChunkRepository;
    @Mock
    private GeminiClient geminiClient;

    @BeforeEach
    void setUp() {
        keywordScorer = new KeywordScorer();
        builder = new RagAnswerBuilder(keywordScorer);
    }

    @Test
    void noRelevantChunksBuildsExplicitNotFoundAnswerAndSamplesUpToFourPages() {
        List<DocumentChunk> allChunks = List.of(
                chunk(0, 1, "India launched its national green hydrogen mission for industrial decarbonization."),
                chunk(1, 2, "The Finance Commission initiated consultations with state governments on tax devolution."),
                chunk(2, 3, "ISRO completed thermal testing for its next polar satellite vehicle stage."),
                chunk(3, 4, "Supreme Court clarified environmental clearance timelines for infrastructure projects."),
                chunk(4, 5, "Ministry of Agriculture reported higher kharif sowing across northern plains.")
        );

        DocumentQueryResponse response = new DocumentQueryResponse();
        builder.populateLocalGroundedAnswer(
                "antarctic treaty", "QUERY", List.of(), allChunks, Set.of("antarctic", "treaty"), "Express.pdf", response);

        assertThat(response.getUpscRelevance()).isEqualTo("Topic Not Reported in this Edition");
        assertThat(response.getAnswer())
                .contains("## No Specific Information Found for \"antarctic treaty\"")
                .contains("Express.pdf")
                .contains("### Key Topics Covered in this Document:")
                .contains("1. **")
                .contains("4. **")
                .doesNotContain("5. **");
    }

    @Test
    void noRelevantChunksWithEmptyQueryUsesGenericTopicHeading() {
        DocumentQueryResponse response = new DocumentQueryResponse();
        builder.populateLocalGroundedAnswer(
                "", "QUERY", List.of(), List.of(), Set.of(), "Daily.pdf", response);

        assertThat(response.getAnswer()).contains("## No Specific Information Found for \"Topic\"");
        assertThat(response.getUpscRelevance()).isEqualTo("Topic Not Reported in this Edition");
    }

    @Test
    void mainsAnswerCapsEvidencePointsAtThreeAndMcqsCapsAtFive() {
        List<DocumentChunk> sixChunks = List.of(
                chunk(0, 1, "Policy reform development one affects governance transparency across districts."),
                chunk(1, 2, "Policy reform development two strengthens fiscal accountability in states."),
                chunk(2, 3, "Policy reform development three accelerates digital public infrastructure."),
                chunk(3, 4, "Policy reform development four expands rural broadband connectivity."),
                chunk(4, 5, "Policy reform development five improves judicial case management."),
                chunk(5, 6, "Policy reform development six supports renewable grid storage.")
        );

        DocumentQueryResponse mains = new DocumentQueryResponse();
        builder.populateLocalGroundedAnswer(
                "policy", "MAINS_ANSWER", sixChunks, sixChunks, Set.of("policy"), "Brief.pdf", mains);
        assertThat(mains.getAnswer())
                .contains("Point (Page 1)")
                .contains("Point (Page 3)")
                .doesNotContain("Point (Page 4)");

        DocumentQueryResponse mcqs = new DocumentQueryResponse();
        builder.populateLocalGroundedAnswer(
                "policy", "MCQS", sixChunks, sixChunks, Set.of("policy"), "Brief.pdf", mcqs);
        assertThat(mcqs.getAnswer())
                .contains("### Question 1")
                .contains("### Question 5")
                .doesNotContain("### Question 6");
    }

    @Test
    void aiServiceUsesMockedGeminiClientWhenConfiguredAndFallsBackOnError() {
        UUID userId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        Document doc = Document.builder()
                .id(docId).filename("paper.pdf").originalName("Paper.pdf").processingStatus("READY").build();
        DocumentChunk relevant = chunk(0, 4, "DRDO successfully tested the BrahMos supersonic missile system.");

        when(documentRepository.findByIdAndUploadedById(docId, userId)).thenReturn(Optional.of(doc));
        when(documentChunkRepository.findAllChunksByDocId(docId)).thenReturn(List.of(relevant));

        AiService aiService = new AiService(
                documentRepository, documentChunkRepository, keywordScorer, builder, geminiClient);

        // 1. Happy path: mocked Gemini client returns LLM synthesis (no real API key needed)
        when(geminiClient.isConfigured()).thenReturn(true);
        when(geminiClient.generateContent(anyString(), anyString())).thenReturn("## Key Developments\n- BrahMos tested (Page 4)");

        DocumentQueryResponse llmRes = aiService.queryDocument(new DocumentQueryRequest(docId, "defence", "QUERY"), userId);
        assertThat(llmRes.getAnswer()).contains("BrahMos tested (Page 4)");
        assertThat(llmRes.getUpscRelevance()).isEqualTo("GS Contextual Analysis");
        verify(geminiClient).generateContent(anyString(), anyString());

        // 2. Fallback path: Gemini failure falls back cleanly to local grounded synthesis
        when(geminiClient.generateContent(anyString(), anyString())).thenThrow(new RuntimeException("503 Unavailable"));
        DocumentQueryResponse fallbackRes = aiService.queryDocument(new DocumentQueryRequest(docId, "defence", "QUERY"), userId);
        assertThat(fallbackRes.getUpscRelevance()).isEqualTo("Direct Document Evidence");
        assertThat(fallbackRes.getAnswer()).contains("### From Page 4:");

        // 3. No-match path: Gemini is NOT invoked when no relevant chunk exists
        reset(geminiClient);
        when(geminiClient.isConfigured()).thenReturn(true);
        DocumentQueryResponse noMatchRes = aiService.queryDocument(new DocumentQueryRequest(docId, "mars rover", "QUERY"), userId);
        assertThat(noMatchRes.getSources()).isEmpty();
        assertThat(noMatchRes.getUpscRelevance()).isEqualTo("Topic Not Reported in this Edition");
        verify(geminiClient, never()).generateContent(anyString(), anyString());
    }

    @Test
    void buildsPromptsForAllActions() {
        assertThat(builder.buildSystemPrompt("Paper.pdf")).contains("Paper.pdf");
        assertThat(builder.buildPromptByAction("UPSC_TOPICS", "", "ctx")).contains("top 5");
        assertThat(builder.buildPromptByAction("SUMMARIZE", "", "ctx")).contains("UPSC Daily Brief");
        assertThat(builder.buildPromptByAction("MCQS", "", "ctx")).contains("5 UPSC Prelims");
        assertThat(builder.buildPromptByAction("MAINS_ANSWER", "", "ctx")).contains("Analyze key developments");
        assertThat(builder.buildPromptByAction("QUERY", "GDP growth", "ctx")).contains("GDP growth");
        assertThat(builder.getActionTitle("UNKNOWN")).isEqualTo("Document Inquiry");
    }

    private static DocumentChunk chunk(int idx, int page, String content) {
        return DocumentChunk.builder()
                .chunkIndex(idx)
                .pageNumber(page)
                .content(content)
                .build();
    }
}
