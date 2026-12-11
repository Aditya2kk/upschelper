package com.upscnewshub.service;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Pure text normalization, sliding-window word chunking (default 400 words with
 * 50-word overlap), and token estimation extracted from DocumentProcessorService.
 */
@Component
public class TextChunker {

    public static final int DEFAULT_CHUNK_WORD_SIZE = 400;
    public static final int DEFAULT_CHUNK_WORD_OVERLAP = 50;

    public List<String> splitIntoWordChunks(String text) {
        return splitIntoWordChunks(text, DEFAULT_CHUNK_WORD_SIZE, DEFAULT_CHUNK_WORD_OVERLAP);
    }

    public List<String> splitIntoWordChunks(String text, int chunkSize, int overlap) {
        if (chunkSize <= 0) {
            throw new IllegalArgumentException("chunkSize must be positive");
        }
        if (overlap < 0 || overlap >= chunkSize) {
            throw new IllegalArgumentException("overlap must be >= 0 and < chunkSize");
        }
        if (text == null || text.isBlank()) {
            return Collections.emptyList();
        }

        List<String> chunks = new ArrayList<>();
        String[] words = text.trim().split("\\s+");
        if (words.length <= chunkSize) {
            chunks.add(text);
            return chunks;
        }

        int start = 0;
        while (start < words.length) {
            int end = Math.min(start + chunkSize, words.length);
            StringBuilder chunk = new StringBuilder();
            for (int i = start; i < end; i++) {
                chunk.append(words[i]).append(" ");
            }
            chunks.add(chunk.toString().trim());

            if (end == words.length) {
                break;
            }
            start += (chunkSize - overlap);
        }
        return chunks;
    }

    public String cleanText(String raw) {
        if (raw == null) {
            return "";
        }
        return raw.replaceAll("\uFFFD", " ")
                .replaceAll("[\uE000-\uF8FF]", " ")
                .replaceAll("(?i)https?://[^\\s]+", " ")
                .replaceAll("[\\p{Cntrl}&&[^\r\n\t]]", " ")
                .replaceAll("\\r\\n", "\n")
                .replaceAll("\\r", "\n")
                .replaceAll("[\\t\\f]", " ")
                .replaceAll(" +", " ")
                .replaceAll("\n{3,}", "\n\n")
                .trim();
    }

    public int estimateTokens(String text) {
        if (text == null) {
            return 0;
        }
        return (int) Math.ceil(text.length() / 4.0);
    }
}
