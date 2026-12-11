package com.upscnewshub.service;

import com.upscnewshub.dto.DocumentQueryResponse;
import com.upscnewshub.entity.DocumentChunk;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Builds grounded local Markdown answers and LLM prompts for UPSC document RAG queries.
 * Extracted from AiService so answer-building logic (including the no-relevant-chunk case)
 * can be unit-tested in isolation.
 */
@Component
public class RagAnswerBuilder {

    private final KeywordScorer keywordScorer;

    public RagAnswerBuilder(KeywordScorer keywordScorer) {
        this.keywordScorer = keywordScorer;
    }

    public void populateLocalGroundedAnswer(String userQuery,
                                            String action,
                                            List<DocumentChunk> relevantChunks,
                                            List<DocumentChunk> allChunks,
                                            Set<String> searchKeywords,
                                            String docName,
                                            DocumentQueryResponse response) {
        StringBuilder answerBuilder = new StringBuilder();

        if (relevantChunks.isEmpty()) {
            answerBuilder.append("## No Specific Information Found for \"")
                    .append(userQuery.isEmpty() ? "Topic" : userQuery)
                    .append("\"\n\n");
            answerBuilder.append("The uploaded newspaper/document **")
                    .append(docName)
                    .append("** does not contain specific articles or reports matching this topic.\n\n");
            answerBuilder.append("### Key Topics Covered in this Document:\n");

            int count = 1;
            Set<Integer> sampledPages = new HashSet<>();
            for (DocumentChunk chunk : allChunks) {
                if (count > 4) {
                    break;
                }
                if (!sampledPages.contains(chunk.getPageNumber())) {
                    String sentence = keywordScorer.getFirstMeaningfulSentence(chunk.getContent());
                    if (sentence.length() > 25) {
                        answerBuilder.append(count++).append(". **").append(sentence)
                                .append("** (Page ").append(chunk.getPageNumber()).append(")\n");
                        sampledPages.add(chunk.getPageNumber());
                    }
                }
            }
            response.setAnswer(answerBuilder.toString());
            response.setUpscRelevance("Topic Not Reported in this Edition");
            return;
        }

        switch (action) {
            case "UPSC_TOPICS" -> {
                answerBuilder.append("## High-Yield UPSC Topics Identified in ").append(docName).append("\n\n");
                int item = 1;
                for (DocumentChunk c : relevantChunks) {
                    String snippet = keywordScorer.extractMatchingExcerpt(c.getContent(), searchKeywords);
                    if (!snippet.isEmpty()) {
                        answerBuilder.append(item++).append(". **").append(snippet).append("**\n");
                        answerBuilder.append("   - *Source: Page ").append(c.getPageNumber()).append("*\n\n");
                    }
                }
                response.setUpscRelevance("Syllabus: GS Paper II & Paper III Current Affairs");
            }
            case "SUMMARIZE" -> {
                answerBuilder.append("## Executive UPSC Summary: ").append(docName).append("\n\n");
                for (DocumentChunk c : relevantChunks) {
                    answerBuilder.append("### Highlight from Page ").append(c.getPageNumber()).append("\n");
                    answerBuilder.append(keywordScorer.extractMatchingExcerpt(c.getContent(), searchKeywords)).append("\n\n");
                }
                response.setUpscRelevance("GS Daily Comprehensive Brief");
            }
            case "MCQS" -> {
                answerBuilder.append("## Practice UPSC Prelims MCQs Grounded in ").append(docName).append("\n\n");
                int qNum = 1;
                for (DocumentChunk c : relevantChunks) {
                    if (qNum > 5) {
                        break;
                    }
                    String sentence = keywordScorer.extractMatchingExcerpt(c.getContent(), searchKeywords);
                    answerBuilder.append("### Question ").append(qNum).append("\n");
                    answerBuilder.append("With reference to developments reported on **Page ").append(c.getPageNumber()).append("**, consider the following statement:\n");
                    answerBuilder.append("> \"").append(sentence).append("\"\n\n");
                    answerBuilder.append("Which of the statements given above is/are correct?\n");
                    answerBuilder.append("A) 1 only\nB) 2 only\nC) Both 1 and 2\nD) Neither 1 nor 2\n\n");
                    answerBuilder.append("**Correct Answer:** A\n");
                    answerBuilder.append("**Explanation:** Grounded directly in reported text on Page ").append(c.getPageNumber()).append(".\n\n");
                    qNum++;
                }
                response.setUpscRelevance("Prelims High-Yield Practice");
            }
            case "MAINS_ANSWER" -> {
                answerBuilder.append("## UPSC Mains Model Structure (200 Words)\n\n");
                answerBuilder.append("### Question:\n");
                answerBuilder.append("*Critically analyze the key developments in ").append(docName).append(" with reference to governance and strategic priorities. (10 Marks, 200 Words)*\n\n");
                answerBuilder.append("### 1. Introduction\n");
                answerBuilder.append("Recent reports in ").append(docName).append(" highlight critical national priorities impacting institutional frameworks and policy execution.\n\n");
                answerBuilder.append("### 2. Core Arguments & Evidence\n");
                for (DocumentChunk c : relevantChunks.stream().limit(3).toList()) {
                    answerBuilder.append("- **Point (Page ").append(c.getPageNumber()).append("):** ")
                            .append(keywordScorer.extractMatchingExcerpt(c.getContent(), searchKeywords)).append("\n");
                }
                answerBuilder.append("\n### 3. Way Forward\n");
                answerBuilder.append("- Enhancing institutional coordination and timely policy execution.\n");
                answerBuilder.append("- Fostering transparency and structured stakeholder reviews.\n");
                response.setUpscRelevance("GS-II & GS-III Mains Analytical Structure");
            }
            default -> {
                answerBuilder.append("## Grounded Evidence for \"").append(userQuery).append("\"\n\n");
                answerBuilder.append("Extracted directly from **").append(docName).append("**:\n\n");
                for (DocumentChunk c : relevantChunks) {
                    String matchedSnippet = keywordScorer.extractMatchingExcerpt(c.getContent(), searchKeywords);
                    answerBuilder.append("### From Page ").append(c.getPageNumber()).append(":\n");
                    answerBuilder.append(matchedSnippet).append("\n\n");
                }
                response.setUpscRelevance("Direct Document Evidence");
            }
        }

        response.setAnswer(answerBuilder.toString());
    }

    public String buildSystemPrompt(String docName) {
        return """
                You are UPSC NewsHub AI, an expert UPSC CSE research assistant.
                You are analyzing an uploaded newspaper/document: "%s".
                
                CRITICAL INSTRUCTIONS:
                1. Answer ONLY using facts present in the provided DOCUMENT CONTEXT.
                2. Do NOT invent facts or hallucinate outside information.
                3. If the user asks for a specific topic (e.g. Defence, Economy) and it is NOT mentioned in the context, explicitly say: "No specific reports on [topic] were found in this uploaded newspaper/document."
                4. Structure your response with clean Markdown:
                   - ## Key Developments (Direct, clear bullet points)
                   - ## UPSC Relevance (GS Paper I/II/III/IV syllabus significance)
                   - ## Page Sources (Cite exact page numbers like Page 4, Page 12)
                """.formatted(docName);
    }

    public String buildPromptByAction(String action, String userQuery, String contextText) {
        return switch (action) {
            case "UPSC_TOPICS" -> """
                    DOCUMENT CONTEXT:
                    %s
                    
                    TASK: Identify the top 5 most important UPSC CSE topics from this document.
                    Categorize each by GS Paper (GS-I, GS-II, GS-III, GS-IV), explain significance in 2 lines, and cite exact Page numbers.
                    """.formatted(contextText);
            case "SUMMARIZE" -> """
                    DOCUMENT CONTEXT:
                    %s
                    
                    TASK: Summarize key developments in this document in a structured UPSC Daily Brief format with exact Page citations.
                    """.formatted(contextText);
            case "MCQS" -> """
                    DOCUMENT CONTEXT:
                    %s
                    
                    TASK: Generate 5 UPSC Prelims-style multiple choice questions based strictly on the document context with answers and explanations.
                    """.formatted(contextText);
            case "MAINS_ANSWER" -> """
                    DOCUMENT CONTEXT:
                    %s
                    
                    TASK: Write a high-scoring 200-word UPSC Mains answer based on: "%s". Include Introduction, Body with Page Citations, and Way Forward.
                    """.formatted(contextText, userQuery.isEmpty() ? "Analyze key developments" : userQuery);
            default -> """
                    DOCUMENT CONTEXT:
                    %s
                    
                    USER QUESTION:
                    %s
                    
                    TASK: Provide a precise, well-structured answer grounded ONLY in the above document context. Cite page numbers. If the topic is not mentioned in the context, state clearly that it is not present in the document.
                    """.formatted(contextText, userQuery);
        };
    }

    public String getActionTitle(String action) {
        return switch (action) {
            case "UPSC_TOPICS" -> "Top UPSC Topics & Syllabus Analysis";
            case "SUMMARIZE" -> "Comprehensive Document Summary";
            case "MCQS" -> "5 Practice Prelims MCQs";
            case "MAINS_ANSWER" -> "200-Word UPSC Mains Model Answer";
            default -> "Document Inquiry";
        };
    }
}
