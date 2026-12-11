package com.upscnewshub.service;

import com.upscnewshub.entity.DocumentChunk;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class KeywordScorerTest {

    private KeywordScorer scorer;

    @BeforeEach
    void setUp() {
        scorer = new KeywordScorer();
    }

    @Test
    void extractSearchKeywordsFiltersStopwordsAndShortTokensAndExpandsDomainSynonyms() {
        Set<String> keywords = scorer.extractSearchKeywords("tell me the important news on defence in 2026");

        assertThat(keywords)
                .doesNotContain("tell", "the", "important", "news", "on", "in")
                .contains("defence", "2026", "brahmos", "drdo", "armed forces", "missile");
    }

    @Test
    void weightedKeywordScoringAppliesExactWeightsOccurrenceCapAndPhraseBonus() {
        DocumentChunk singleHit = chunk(0, 5, "The semiconductor factory opens next quarter.");
        DocumentChunk repeatedHit = chunk(1, 5,
                "semiconductor semiconductor semiconductor semiconductor semiconductor semiconductor semiconductor");
        DocumentChunk phraseHit = chunk(2, 5, "The armed forces conducted exercises.");
        DocumentChunk substringOnly = chunk(3, 5, "Global commodity trading rose.");

        List<KeywordScorer.ScoredChunk> singleScored =
                scorer.scoreAndRankChunks(List.of(singleHit, repeatedHit), Set.of("semiconductor"), false);

        // Repeated (7x): 20 + min(35, 25) = 45.0; Single (1x): 20 + 5 = 25.0
        assertThat(singleScored.get(0).chunk()).isSameAs(repeatedHit);
        assertThat(singleScored.get(0).score()).isEqualTo(45.0);
        assertThat(singleScored.get(1).chunk()).isSameAs(singleHit);
        assertThat(singleScored.get(1).score()).isEqualTo(25.0);

        // Multi-word phrase adds +30.0
        List<KeywordScorer.ScoredChunk> phraseScored =
                scorer.scoreAndRankChunks(List.of(phraseHit), Set.of("armed forces"), false);
        assertThat(phraseScored.get(0).score()).isEqualTo(30.0);

        // Whole-word matching prevents "mod" from matching "commodity"
        List<KeywordScorer.ScoredChunk> subScored =
                scorer.scoreAndRankChunks(List.of(substringOnly), Set.of("mod"), false);
        assertThat(subScored.get(0).score()).isEqualTo(0.0);
    }

    @Test
    void generalActionAddsOnePointBonusOnlyToFirstThreePages() {
        DocumentChunk page2 = chunk(0, 2, "Cabinet approved budget proposals.");
        DocumentChunk page8 = chunk(1, 8, "Cabinet approved budget proposals.");

        List<KeywordScorer.ScoredChunk> general =
                scorer.scoreAndRankChunks(List.of(page8, page2), Set.of("cabinet"), true);

        assertThat(general.get(0).chunk().getPageNumber()).isEqualTo(2);
        assertThat(general.get(0).score()).isEqualTo(26.0);
        assertThat(general.get(1).score()).isEqualTo(25.0);

        // Specific query does NOT give page bonus
        List<KeywordScorer.ScoredChunk> specific =
                scorer.scoreAndRankChunks(List.of(page8, page2), Set.of("cabinet"), false);
        assertThat(specific.get(0).score()).isEqualTo(25.0);
        assertThat(specific.get(1).score()).isEqualTo(25.0);
    }

    @Test
    void extractMatchingExcerptSelectsRelevantLineAndTruncatesLongLines() {
        String longLine = "RBI announced " + "monetary ".repeat(50) + "guidance today.";
        String content = "Unrelated sports headline about cricket.\n" + longLine;

        String excerpt = scorer.extractMatchingExcerpt(content, Set.of("rbi"));

        assertThat(excerpt).startsWith("RBI announced").endsWith("...");
        assertThat(excerpt.length()).isEqualTo(363);
    }

    @Test
    void extractMatchingExcerptFallsBackToFirstMeaningfulSentenceWhenNoKeywordLineMatches() {
        String content = "Page 1 epaper header.\nParliament enacted sweeping renewable energy reforms across India.";

        String excerpt = scorer.extractMatchingExcerpt(content, Set.of("nonexistent"));

        assertThat(excerpt).contains("Parliament enacted sweeping renewable energy reforms");
    }

    private static DocumentChunk chunk(int idx, int page, String content) {
        return DocumentChunk.builder()
                .chunkIndex(idx)
                .pageNumber(page)
                .content(content)
                .build();
    }
}
