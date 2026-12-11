package com.upscnewshub.service;

import com.upscnewshub.dto.DocumentQueryRequest;
import com.upscnewshub.dto.DocumentQueryResponse;
import com.upscnewshub.entity.Document;
import com.upscnewshub.entity.DocumentChunk;
import com.upscnewshub.exception.BadRequestException;
import com.upscnewshub.exception.ResourceNotFoundException;
import com.upscnewshub.repository.DocumentChunkRepository;
import com.upscnewshub.repository.DocumentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiService {

    private static final Logger log = LoggerFactory.getLogger(AiService.class);
    private static final int TOP_K_CHUNKS = 5;

    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository documentChunkRepository;
    private final KeywordScorer keywordScorer;
    private final RagAnswerBuilder answerBuilder;
    private final GeminiClient geminiClient;

    @Autowired
    public AiService(DocumentRepository documentRepository,
                     DocumentChunkRepository documentChunkRepository,
                     KeywordScorer keywordScorer,
                     RagAnswerBuilder answerBuilder,
                     GeminiClient geminiClient) {
        this.documentRepository = documentRepository;
        this.documentChunkRepository = documentChunkRepository;
        this.keywordScorer = keywordScorer;
        this.answerBuilder = answerBuilder;
        this.geminiClient = geminiClient;
    }

    AiService(DocumentRepository documentRepository, DocumentChunkRepository documentChunkRepository) {
        this.documentRepository = documentRepository;
        this.documentChunkRepository = documentChunkRepository;
        this.keywordScorer = new KeywordScorer();
        this.answerBuilder = new RagAnswerBuilder(this.keywordScorer);
        this.geminiClient = new GeminiClient() {
            @Override
            public boolean isConfigured() {
                return false;
            }

            @Override
            public String generateContent(String systemPrompt, String userPrompt) {
                throw new IllegalStateException("Gemini API key is not configured");
            }
        };
    }

    @Transactional(readOnly = true)
    public DocumentQueryResponse queryDocument(DocumentQueryRequest request, UUID userId) {
        UUID docId = request.getDocumentId();
        Document document = documentRepository.findByIdAndUploadedById(docId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found or you do not have permission to access it."));

        if (!"READY".equalsIgnoreCase(document.getProcessingStatus())) {
            throw new BadRequestException("Document is still processing. Please wait until it is ready.");
        }

        List<DocumentChunk> allChunks = documentChunkRepository.findAllChunksByDocId(docId);
        if (allChunks.isEmpty()) {
            throw new BadRequestException("No readable text chunks found for this document.");
        }

        String action = request.getAction() != null ? request.getAction().toUpperCase() : "QUERY";
        String userQuery = request.getQuery() != null ? request.getQuery().trim() : "";

        // Formulate target query based on action
        String searchTarget = userQuery;
        boolean isGeneralAction = false;
        if (searchTarget.isEmpty()) {
            isGeneralAction = true;
            switch (action) {
                case "UPSC_TOPICS" -> searchTarget = "government schemes policy national international economy environment polity judiciary";
                case "SUMMARIZE" -> searchTarget = "headline summary editorial development cabinet decision supreme court agreement";
                case "MCQS" -> searchTarget = "committee act scheme constitutional article index report treaty launch";
                case "MAINS_ANSWER" -> searchTarget = "critical analysis challenges way forward government initiatives policy impact reforms";
                default -> searchTarget = "important current affairs news";
            }
        }

        // 1. Retrieve relevant chunks with high-precision whole-word & domain filtering
        Set<String> searchKeywords = keywordScorer.extractSearchKeywords(searchTarget);
        List<KeywordScorer.ScoredChunk> scoredChunks = keywordScorer.scoreAndRankChunks(allChunks, searchKeywords, isGeneralAction);

        // Filter strictly to chunks with positive relevance (score > 0)
        List<DocumentChunk> relevantChunks = scoredChunks.stream()
                .filter(sc -> sc.score() > 0)
                .limit(TOP_K_CHUNKS)
                .map(KeywordScorer.ScoredChunk::chunk)
                .collect(Collectors.toList());

        // 2. Build Context String & Verified Page Citations
        StringBuilder contextBuilder = new StringBuilder();
        List<DocumentQueryResponse.SourceCitation> citations = new ArrayList<>();
        Set<Integer> citedPages = new LinkedHashSet<>();

        for (DocumentChunk chunk : relevantChunks) {
            contextBuilder.append(String.format("[PAGE %d, Chunk #%d]\n%s\n\n",
                    chunk.getPageNumber(), chunk.getChunkIndex() + 1, chunk.getContent()));

            if (citedPages.add(chunk.getPageNumber())) {
                String excerpt = keywordScorer.extractMatchingExcerpt(chunk.getContent(), searchKeywords);
                citations.add(new DocumentQueryResponse.SourceCitation(
                        document.getOriginalName() + " - Page " + chunk.getPageNumber(),
                        chunk.getPageNumber(),
                        excerpt
                ));
            }
        }

        String contextText = contextBuilder.toString();

        // 3. Generate Answer
        DocumentQueryResponse response = new DocumentQueryResponse();
        response.setDocumentId(document.getId());
        response.setDocumentName(document.getOriginalName());
        response.setQuery(userQuery.isEmpty() ? answerBuilder.getActionTitle(action) : userQuery);
        response.setSources(citations);
        response.setTimestamp(LocalDateTime.now().format(DateTimeFormatter.ofPattern("hh:mm a, dd MMM yyyy")));

        if (geminiClient.isConfigured() && !relevantChunks.isEmpty()) {
            try {
                String systemPrompt = answerBuilder.buildSystemPrompt(document.getOriginalName());
                String userPrompt = answerBuilder.buildPromptByAction(action, userQuery, contextText);
                response.setAnswer(geminiClient.generateContent(systemPrompt, userPrompt));
                response.setUpscRelevance("GS Contextual Analysis");
                return response;
            } catch (Exception ex) {
                log.warn("Gemini API call failed, falling back to local grounded synthesis: {}", ex.getMessage());
            }
        }

        // High-precision Local Grounded Synthesis
        answerBuilder.populateLocalGroundedAnswer(
                userQuery, action, relevantChunks, allChunks, searchKeywords, document.getOriginalName(), response);
        return response;
    }
}
