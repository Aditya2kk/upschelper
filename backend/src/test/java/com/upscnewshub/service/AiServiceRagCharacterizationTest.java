package com.upscnewshub.service;

import com.upscnewshub.dto.DocumentQueryRequest;
import com.upscnewshub.dto.DocumentQueryResponse;
import com.upscnewshub.entity.Document;
import com.upscnewshub.entity.DocumentChunk;
import com.upscnewshub.exception.BadRequestException;
import com.upscnewshub.exception.ResourceNotFoundException;
import com.upscnewshub.repository.DocumentChunkRepository;
import com.upscnewshub.repository.DocumentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

/**
 * Characterization tests locking down AiService's weighted keyword scoring,
 * domain synonym expansion, whole-word precision, citation building, and local
 * RAG answer synthesis (including no-relevant-chunk-found) before refactoring.
 */
@ExtendWith(MockitoExtension.class)
class AiServiceRagCharacterizationTest {

    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private DocumentChunkRepository documentChunkRepository;

    private AiService aiService;
    private UUID userId;
    private UUID docId;
    private Document readyDoc;

    @BeforeEach
    void setUp() {
        aiService = new AiService(documentRepository, documentChunkRepository);
        userId = UUID.randomUUID();
        docId = UUID.randomUUID();
        readyDoc = Document.builder()
                .id(docId)
                .filename("the-hindu.pdf")
                .originalName("The Hindu 2026.pdf")
                .processingStatus("READY")
                .build();
    }

    @Test
    void queryMatchesDomainSynonymsAndMultiWordPhrasesAndRanksHigherScoringChunkFirst() {
        DocumentChunk economyChunk = chunk(0, 2,
                "The RBI Monetary Policy Committee kept the repo rate unchanged amid easing food inflation.");
        DocumentChunk defenceHigh = chunk(1, 5,
                "India successfully test-fired the BrahMos missile with the armed forces conducting joint tri-service drills.");
        DocumentChunk defenceLow = chunk(2, 7,
                "The Army inaugurated a new border post in Ladakh for routine logistics.");

        stubReadyDocument(List.of(economyChunk, defenceLow, defenceHigh));

        DocumentQueryResponse res = aiService.queryDocument(query("defence", "QUERY"), userId);

        assertThat(res.getDocumentName()).isEqualTo("The Hindu 2026.pdf");
        assertThat(res.getUpscRelevance()).isEqualTo("Direct Document Evidence");
        assertThat(res.getSources()).extracting(DocumentQueryResponse.SourceCitation::getPageNumber)
                .containsExactly(5, 7);
        assertThat(res.getAnswer())
                .contains("## Grounded Evidence for \"defence\"")
                .contains("### From Page 5:")
                .contains("BrahMos");
    }

    @Test
    void wholeWordMatchingRejectsSubstringFalsePositivesAndReturnsNoMatchResponse() {
        DocumentChunk commodityChunk = chunk(0, 1,
                "Global commodity markets reacted to crude oil supply adjustments announced in Vienna.");
        stubReadyDocument(List.of(commodityChunk));

        // "mod" is a substring of "commodity" but must NOT match as a whole word
        DocumentQueryResponse res = aiService.queryDocument(query("mod", "QUERY"), userId);

        assertThat(res.getSources()).isEmpty();
        assertThat(res.getUpscRelevance()).isEqualTo("Topic Not Reported in this Edition");
        assertThat(res.getAnswer())
                .contains("## No Specific Information Found for \"mod\"")
                .contains("does not contain specific articles or reports matching this topic")
                .contains("### Key Topics Covered in this Document:")
                .contains("Page 1");
    }

    @Test
    void stopwordOnlyQueryFindsNoRelevantChunks() {
        DocumentChunk chunk1 = chunk(0, 1,
                "Parliament passed the coastal shipping bill after prolonged committee deliberations.");
        stubReadyDocument(List.of(chunk1));

        DocumentQueryResponse res = aiService.queryDocument(
                query("tell me the important news about today", "QUERY"), userId);

        assertThat(res.getSources()).isEmpty();
        assertThat(res.getUpscRelevance()).isEqualTo("Topic Not Reported in this Edition");
    }

    @Test
    void limitsRelevantChunksToTopFiveAndDeduplicatesCitationsPerPage() {
        List<DocumentChunk> chunks = List.of(
                chunk(0, 1, "ISRO launched an earth observation satellite for agriculture."),
                chunk(1, 2, "ISRO ISRO ISRO announced a manned space mission and satellite launch."),
                chunk(2, 3, "ISRO signed a bilateral satellite tracking pact."),
                chunk(3, 4, "ISRO tested a cryogenic engine for deep space mission."),
                chunk(4, 5, "ISRO shared satellite rainfall data with state agencies."),
                chunk(5, 6, "ISRO opened a regional student robotics centre."),
                chunk(6, 2, "ISRO confirmed second satellite payload calibration on the same page.")
        );
        stubReadyDocument(chunks);

        DocumentQueryResponse res = aiService.queryDocument(query("ISRO", "QUERY"), userId);

        // Page 2 has highest frequency so it must rank first, and only appear once in citations
        assertThat(res.getSources().get(0).getPageNumber()).isEqualTo(2);
        assertThat(res.getSources()).extracting(DocumentQueryResponse.SourceCitation::getPageNumber)
                .doesNotHaveDuplicates();
        // TOP_K_CHUNKS is 5, so at most 5 citations
        assertThat(res.getSources().size()).isLessThanOrEqualTo(5);
    }

    @Test
    void localSynthesisSupportsAllUpscActionModes() {
        DocumentChunk policyChunk = chunk(0, 3,
                "The Supreme Court upheld constitutional article provisions while the cabinet approved major policy reforms and a new government scheme.");
        stubReadyDocument(List.of(policyChunk));

        DocumentQueryResponse topics = aiService.queryDocument(query("", "UPSC_TOPICS"), userId);
        assertThat(topics.getAnswer()).contains("## High-Yield UPSC Topics Identified in The Hindu 2026.pdf");
        assertThat(topics.getUpscRelevance()).isEqualTo("Syllabus: GS Paper II & Paper III Current Affairs");
        assertThat(topics.getQuery()).isEqualTo("Top UPSC Topics & Syllabus Analysis");

        DocumentQueryResponse summary = aiService.queryDocument(query("", "SUMMARIZE"), userId);
        assertThat(summary.getAnswer()).contains("## Executive UPSC Summary: The Hindu 2026.pdf");
        assertThat(summary.getUpscRelevance()).isEqualTo("GS Daily Comprehensive Brief");

        DocumentQueryResponse mcqs = aiService.queryDocument(query("", "MCQS"), userId);
        assertThat(mcqs.getAnswer())
                .contains("## Practice UPSC Prelims MCQs Grounded in The Hindu 2026.pdf")
                .contains("### Question 1")
                .contains("**Correct Answer:** A");
        assertThat(mcqs.getUpscRelevance()).isEqualTo("Prelims High-Yield Practice");

        DocumentQueryResponse mains = aiService.queryDocument(query("", "MAINS_ANSWER"), userId);
        assertThat(mains.getAnswer())
                .contains("## UPSC Mains Model Structure (200 Words)")
                .contains("### 1. Introduction")
                .contains("### 2. Core Arguments & Evidence")
                .contains("### 3. Way Forward");
        assertThat(mains.getUpscRelevance()).isEqualTo("GS-II & GS-III Mains Analytical Structure");
    }

    @Test
    void rejectsMissingOrUnreadyOrEmptyDocuments() {
        when(documentRepository.findByIdAndUploadedById(docId, userId)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> aiService.queryDocument(query("polity", "QUERY"), userId))
                .isInstanceOf(ResourceNotFoundException.class);

        Document processingDoc = Document.builder()
                .id(docId).filename("p.pdf").originalName("p.pdf").processingStatus("PROCESSING").build();
        when(documentRepository.findByIdAndUploadedById(docId, userId)).thenReturn(Optional.of(processingDoc));
        assertThatThrownBy(() -> aiService.queryDocument(query("polity", "QUERY"), userId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("still processing");

        stubReadyDocument(List.of());
        assertThatThrownBy(() -> aiService.queryDocument(query("polity", "QUERY"), userId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("No readable text chunks");
    }

    private void stubReadyDocument(List<DocumentChunk> chunks) {
        when(documentRepository.findByIdAndUploadedById(docId, userId)).thenReturn(Optional.of(readyDoc));
        when(documentChunkRepository.findAllChunksByDocId(docId)).thenReturn(chunks);
    }

    private DocumentQueryRequest query(String text, String action) {
        DocumentQueryRequest req = new DocumentQueryRequest();
        req.setDocumentId(docId);
        req.setQuery(text);
        req.setAction(action);
        return req;
    }

    private DocumentChunk chunk(int idx, int page, String content) {
        return DocumentChunk.builder()
                .id(UUID.randomUUID())
                .document(readyDoc)
                .chunkIndex(idx)
                .pageNumber(page)
                .content(content)
                .tokenCount((int) Math.ceil(content.length() / 4.0))
                .build();
    }
}
