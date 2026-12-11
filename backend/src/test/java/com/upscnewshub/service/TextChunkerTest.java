package com.upscnewshub.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TextChunkerTest {

    private TextChunker chunker;

    @BeforeEach
    void setUp() {
        chunker = new TextChunker();
    }

    @Test
    void exact400WordsProducesSingleChunk() {
        String text = words(1, 400);
        List<String> chunks = chunker.splitIntoWordChunks(text);

        assertThat(chunks).hasSize(1);
        assertThat(chunks.get(0).split("\\s+")).hasSize(400);
    }

    @Test
    void words401ProducesTwoChunksWithExact50WordOverlap() {
        String text = words(1, 401);
        List<String> chunks = chunker.splitIntoWordChunks(text);

        assertThat(chunks).hasSize(2);
        List<String> first = Arrays.asList(chunks.get(0).split("\\s+"));
        List<String> second = Arrays.asList(chunks.get(1).split("\\s+"));

        assertThat(first).hasSize(400);
        assertThat(second).hasSize(51);
        assertThat(second.subList(0, 50)).isEqualTo(first.subList(350, 400));
        assertThat(second.get(50)).isEqualTo("w401");
    }

    @Test
    void words1000ProducesThreeChunksSteppingBy350With50WordOverlap() {
        String text = words(1, 1000);
        List<String> chunks = chunker.splitIntoWordChunks(text);

        assertThat(chunks).hasSize(3);
        List<String> c0 = Arrays.asList(chunks.get(0).split("\\s+"));
        List<String> c1 = Arrays.asList(chunks.get(1).split("\\s+"));
        List<String> c2 = Arrays.asList(chunks.get(2).split("\\s+"));

        assertThat(c0).hasSize(400);
        assertThat(c0.get(0)).isEqualTo("w1");
        assertThat(c0.get(399)).isEqualTo("w400");

        assertThat(c1).hasSize(400);
        assertThat(c1.get(0)).isEqualTo("w351");
        assertThat(c1.get(399)).isEqualTo("w750");
        assertThat(c1.subList(0, 50)).isEqualTo(c0.subList(350, 400));

        assertThat(c2).hasSize(300);
        assertThat(c2.get(0)).isEqualTo("w701");
        assertThat(c2.get(299)).isEqualTo("w1000");
        assertThat(c2.subList(0, 50)).isEqualTo(c1.subList(350, 400));
    }

    @Test
    void handlesBlankInputAndRejectsInvalidChunkParameters() {
        assertThat(chunker.splitIntoWordChunks(null)).isEmpty();
        assertThat(chunker.splitIntoWordChunks("   \n\t  ")).isEmpty();

        assertThatThrownBy(() -> chunker.splitIntoWordChunks("hello world", 0, 0))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> chunker.splitIntoWordChunks("hello world", 10, -1))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> chunker.splitIntoWordChunks("hello world", 10, 10))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void cleanTextStripsNoiseUrlsAndNormalizesWhitespace() {
        String dirty = "India\uFFFD\uE001  GDP\t\tgrew\r\n\r\n\r\nhttps://spam.example/x  fast.\u0007";
        assertThat(chunker.cleanText(dirty)).isEqualTo("India GDP grew\n\n fast.");
        assertThat(chunker.cleanText(null)).isEmpty();
    }

    @Test
    void estimateTokensUsesCeilingOfQuarterLength() {
        assertThat(chunker.estimateTokens(null)).isZero();
        assertThat(chunker.estimateTokens("")).isZero();
        assertThat(chunker.estimateTokens("abcd")).isEqualTo(1);
        assertThat(chunker.estimateTokens("abcde")).isEqualTo(2);
    }

    private static String words(int from, int to) {
        return IntStream.rangeClosed(from, to)
                .mapToObj(i -> "w" + i)
                .collect(Collectors.joining(" "));
    }
}
