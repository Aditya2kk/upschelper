package com.upscnewshub.service;

import com.upscnewshub.entity.DocumentChunk;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Weighted whole-word & multi-word phrase keyword scorer with UPSC domain synonym
 * expansion and excerpt extraction, extracted from AiService for unit testability.
 */
@Component
public class KeywordScorer {

    // Strict list of query-noise stopwords that must never match chunks
    private static final Set<String> STOP_WORDS = Set.of(
            "a", "an", "the", "in", "on", "at", "to", "for", "of", "and", "or", "but", "is", "are",
            "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did",
            "with", "by", "from", "up", "about", "into", "over", "after", "news", "newspaper",
            "paper", "today", "that", "this", "these", "those", "what", "which", "who", "whom",
            "whose", "why", "how", "all", "any", "both", "each", "few", "more", "most", "other",
            "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too",
            "very", "can", "will", "just", "should", "now", "tell", "give", "show", "find",
            "extract", "important", "specific", "type", "summarize", "summary", "page", "epaper", "express",
            "hindu", "article", "report", "edition", "delhi", "daily", "material", "brief",
            "related", "relating", "relation", "relations", "regarding", "based", "discussed",
            "mentioned", "details", "coverage", "developments", "matters", "issues", "aspects",
            "points", "content", "information", "story", "stories", "section", "sections", "item", "items"
    );

    // Precise domain synonyms (whole-word and multi-word phrases only, no loose 3-letter substrings)
    private static final Map<String, List<String>> DOMAIN_SYNONYMS = Map.of(
            "defence", List.of("defence", "defense", "military", "army", "navy", "airforce", "armed forces", "drdo", "missile", "missiles", "weapon", "weapons", "warfare", "artillery", "battalion", "regiment", "rajnath singh", "gorkha rifles", "ins", "corvette", "frigate", "fighter jet", "sukhoi", "rafale", "tejas", "brahmos", "agniveer", "tri-service", "security forces", "border security"),
            "defense", List.of("defence", "defense", "military", "army", "navy", "airforce", "armed forces", "drdo", "missile", "missiles", "weapon", "weapons", "warfare", "artillery", "battalion", "regiment", "rajnath singh", "gorkha rifles", "ins", "corvette", "frigate", "fighter jet", "sukhoi", "rafale", "tejas", "brahmos", "agniveer", "tri-service", "security forces", "border security"),
            "military", List.of("defence", "defense", "military", "army", "navy", "airforce", "armed forces", "drdo", "missile", "weapons", "warfare", "artillery", "battalion", "regiment", "security forces"),
            "geopolitics", List.of("geopolitics", "foreign policy", "diplomacy", "bilateral", "multilateral", "summit", "treaty", "unsc", "g20", "brics", "quad", "china", "russia", "pakistan", "middle east", "israel", "iran", "embassy", "ambassador"),
            "economy", List.of("economy", "gdp", "rbi", "inflation", "repo rate", "fiscal deficit", "gst", "tax revenue", "trade deficit", "export", "import", "banking", "sebi", "union budget", "rupee", "forex", "fdi"),
            "polity", List.of("polity", "parliament", "supreme court", "high court", "constitution", "constitutional article", "governor", "election commission", "cabinet", "judiciary", "ordinance", "lok sabha", "rajya sabha", "chief justice"),
            "environment", List.of("environment", "climate change", "carbon emissions", "cop", "biodiversity", "wildlife sanctuary", "pollution", "renewable energy", "solar", "wetland", "forest conservation", "air quality"),
            "science", List.of("science", "technology", "isro", "satellite", "space mission", "artificial intelligence", "quantum computing", "biotechnology", "semiconductor", "cybersecurity", "nuclear")
    );

    public record ScoredChunk(DocumentChunk chunk, double score) {}

    /**
     * Extracts search keywords after filtering all noise stopwords and adding domain synonyms.
     */
    public Set<String> extractSearchKeywords(String rawQuery) {
        if (rawQuery == null || rawQuery.isBlank()) {
            return Collections.emptySet();
        }
        String[] words = rawQuery.toLowerCase().split("[^a-zA-Z0-9]+");
        Set<String> coreKeywords = Arrays.stream(words)
                .filter(w -> w.length() > 2 && !STOP_WORDS.contains(w))
                .collect(Collectors.toSet());

        Set<String> expandedKeywords = new HashSet<>(coreKeywords);
        for (String kw : coreKeywords) {
            for (Map.Entry<String, List<String>> entry : DOMAIN_SYNONYMS.entrySet()) {
                if (entry.getKey().equalsIgnoreCase(kw) || kw.contains(entry.getKey())) {
                    expandedKeywords.addAll(entry.getValue());
                }
            }
        }
        return expandedKeywords;
    }

    /**
     * High-precision whole-word chunk ranking:
     * - Uses exact whole-word matching (no false positive substring matches like 'mod' in 'commodity')
     * - Multi-word phrases add +30.0; whole words add +20.0 plus min(count * 5.0, 25.0)
     * - General actions (no specific query) add a +1.0 bonus to pages 1..3
     */
    public List<ScoredChunk> scoreAndRankChunks(List<DocumentChunk> chunks, Set<String> targetKeywords, boolean isGeneralAction) {
        if (chunks == null || chunks.isEmpty()) {
            return Collections.emptyList();
        }

        List<ScoredChunk> scoredList = new ArrayList<>();

        for (DocumentChunk chunk : chunks) {
            String contentLower = chunk.getContent().toLowerCase();
            String[] tokens = contentLower.split("[^a-zA-Z0-9]+");
            Set<String> wordSet = new HashSet<>(Arrays.asList(tokens));

            double score = 0.0;

            for (String kw : targetKeywords) {
                if (kw.contains(" ")) {
                    Pattern pattern = Pattern.compile("\\b" + Pattern.quote(kw) + "\\b");
                    if (pattern.matcher(contentLower).find()) {
                        score += 30.0;
                    }
                } else {
                    if (wordSet.contains(kw)) {
                        score += 20.0;
                        long count = Arrays.stream(tokens).filter(t -> t.equals(kw)).count();
                        score += Math.min(count * 5.0, 25.0);
                    }
                }
            }

            if (isGeneralAction && chunk.getPageNumber() <= 3) {
                score += 1.0;
            }

            scoredList.add(new ScoredChunk(chunk, score));
        }

        scoredList.sort((a, b) -> Double.compare(b.score(), a.score()));
        return scoredList;
    }

    /**
     * Extracts the specific paragraph or sentence in the chunk that actually contains
     * the target search keywords, rather than just returning the top of the page.
     */
    public String extractMatchingExcerpt(String content, Set<String> targetKeywords) {
        if (content == null || content.isEmpty()) {
            return "";
        }
        String[] lines = content.split("\n+");

        for (String line : lines) {
            String lineLower = line.toLowerCase();
            String[] tokens = lineLower.split("[^a-zA-Z0-9]+");
            Set<String> lineWords = new HashSet<>(Arrays.asList(tokens));

            for (String kw : targetKeywords) {
                if (kw.contains(" ")) {
                    if (Pattern.compile("\\b" + Pattern.quote(kw) + "\\b").matcher(lineLower).find()) {
                        String clean = cleanSnippet(line);
                        if (clean.length() > 20) {
                            return clean.length() > 360 ? clean.substring(0, 360) + "..." : clean;
                        }
                    }
                } else {
                    if (lineWords.contains(kw)) {
                        String clean = cleanSnippet(line);
                        if (clean.length() > 20) {
                            return clean.length() > 360 ? clean.substring(0, 360) + "..." : clean;
                        }
                    }
                }
            }
        }

        return getFirstMeaningfulSentence(content);
    }

    public String cleanSnippet(String raw) {
        return raw.replaceAll("\uFFFD", "")
                .replaceAll("[\uE000-\uF8FF]", "")
                .replaceAll("[\\p{Cntrl}]", " ")
                .replaceAll(" +", " ")
                .trim();
    }

    public String getFirstMeaningfulSentence(String text) {
        if (text == null) {
            return "";
        }
        String[] sentences = text.split("(?<=[.!?])\\s+");
        for (String s : sentences) {
            String clean = cleanSnippet(s);
            long letterCount = clean.chars().filter(Character::isLetter).count();
            if (letterCount > 20 && !clean.toLowerCase().contains("epaper") && !clean.toLowerCase().contains("page")) {
                return clean.length() > 140 ? clean.substring(0, 140) + "..." : clean;
            }
        }
        String fallback = cleanSnippet(text);
        return fallback.length() > 120 ? fallback.substring(0, 120) + "..." : fallback;
    }
}
