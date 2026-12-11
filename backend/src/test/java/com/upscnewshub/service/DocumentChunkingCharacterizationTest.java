package com.upscnewshub.service;

import com.upscnewshub.entity.Document;
import com.upscnewshub.entity.DocumentChunk;
import com.upscnewshub.repository.DocumentChunkRepository;
import com.upscnewshub.repository.DocumentRepository;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.File;
import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Characterization tests locking down DocumentProcessorService's exact chunking
 * (400 words, 50-word overlap), text cleaning, OCR fallback, and empty-PDF behavior
 * before extracting TextChunker.
 */
@ExtendWith(MockitoExtension.class)
class DocumentChunkingCharacterizationTest {

    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private DocumentChunkRepository documentChunkRepository;
    @Mock
    private OcrService ocrService;

    @Captor
    private ArgumentCaptor<List<DocumentChunk>> chunksCaptor;

    private DocumentProcessorService processorService;

    @BeforeEach
    void setUp() {
        processorService = new DocumentProcessorService(
                documentRepository, documentChunkRepository, ocrService);
    }

    @Test
    void nativePdfWith820WordsProducesThreeOverlappingChunksOf400WordsWith50WordOverlap(@TempDir Path tempDir) throws IOException {
        List<String> words = IntStream.rangeClosed(1, 820)
                .mapToObj(i -> String.format("word%03d", i))
                .toList();
        File pdfFile = createPdfWithWords(tempDir.resolve("long.pdf"), words);

        UUID docId = UUID.randomUUID();
        Document doc = Document.builder()
                .id(docId)
                .filename("long.pdf")
                .originalName("long.pdf")
                .processingStatus("PROCESSING")
                .build();
        when(documentRepository.findById(docId)).thenReturn(Optional.of(doc));

        processorService.processDocumentAsync(docId, pdfFile.getAbsolutePath());

        verify(ocrService, never()).ocrPagesBatch(any(), any());
        verify(documentChunkRepository).saveAll(chunksCaptor.capture());

        List<DocumentChunk> saved = chunksCaptor.getValue();
        assertThat(saved).hasSize(3);

        List<String> chunk0 = Arrays.asList(saved.get(0).getContent().split("\\s+"));
        List<String> chunk1 = Arrays.asList(saved.get(1).getContent().split("\\s+"));
        List<String> chunk2 = Arrays.asList(saved.get(2).getContent().split("\\s+"));

        assertThat(chunk0).hasSize(400);
        assertThat(chunk0.get(0)).isEqualTo("word001");
        assertThat(chunk0.get(399)).isEqualTo("word400");

        // Chunk 1 starts 350 words in (50-word overlap with chunk 0)
        assertThat(chunk1).hasSize(400);
        assertThat(chunk1.subList(0, 50)).isEqualTo(chunk0.subList(350, 400));
        assertThat(chunk1.get(0)).isEqualTo("word351");
        assertThat(chunk1.get(399)).isEqualTo("word750");

        // Chunk 2 starts at word701 (50-word overlap with chunk 1) and runs to word820
        assertThat(chunk2).hasSize(120);
        assertThat(chunk2.subList(0, 50)).isEqualTo(chunk1.subList(350, 400));
        assertThat(chunk2.get(0)).isEqualTo("word701");
        assertThat(chunk2.get(119)).isEqualTo("word820");

        assertThat(saved).extracting(DocumentChunk::getChunkIndex).containsExactly(0, 1, 2);
        assertThat(saved).extracting(DocumentChunk::getPageNumber).containsOnly(1);
        assertThat(saved.get(0).getTokenCount())
                .isEqualTo((int) Math.ceil(saved.get(0).getContent().length() / 4.0));
        assertThat(doc.getProcessingStatus()).isEqualTo("READY");
        assertThat(doc.getPageCount()).isEqualTo(1);
    }

    @Test
    void nativePdfWith400OrFewerWordsProducesSingleChunk(@TempDir Path tempDir) throws IOException {
        List<String> words = IntStream.rangeClosed(1, 120)
                .mapToObj(i -> String.format("policy%03d", i))
                .toList();
        File pdfFile = createPdfWithWords(tempDir.resolve("short.pdf"), words);

        UUID docId = UUID.randomUUID();
        Document doc = Document.builder()
                .id(docId)
                .filename("short.pdf")
                .originalName("short.pdf")
                .processingStatus("PROCESSING")
                .build();
        when(documentRepository.findById(docId)).thenReturn(Optional.of(doc));

        processorService.processDocumentAsync(docId, pdfFile.getAbsolutePath());

        verify(ocrService, never()).ocrPagesBatch(any(), any());
        verify(documentChunkRepository).saveAll(chunksCaptor.capture());

        List<DocumentChunk> saved = chunksCaptor.getValue();
        assertThat(saved).hasSize(1);
        assertThat(saved.get(0).getContent().split("\\s+")).hasSize(120);
        assertThat(doc.getProcessingStatus()).isEqualTo("READY");
    }

    @Test
    void scannedPdfUsesMockedOcrAndCleansUrlsAndReplacementChars(@TempDir Path tempDir) throws IOException {
        File pdfFile = createBlankPdf(tempDir.resolve("scanned.pdf"));
        UUID docId = UUID.randomUUID();
        Document doc = Document.builder()
                .id(docId)
                .filename("scanned.pdf")
                .originalName("scanned.pdf")
                .processingStatus("PROCESSING")
                .build();
        when(documentRepository.findById(docId)).thenReturn(Optional.of(doc));
        when(ocrService.ocrPagesBatch(any(PDDocument.class), eq(List.of(0))))
                .thenReturn(Map.of(0, "RBI\uFFFD Monetary Policy Committee https://example.com/ad held repo rate steady."));

        processorService.processDocumentAsync(docId, pdfFile.getAbsolutePath());

        verify(ocrService).ocrPagesBatch(any(PDDocument.class), eq(List.of(0)));
        verify(documentChunkRepository).saveAll(chunksCaptor.capture());

        List<DocumentChunk> saved = chunksCaptor.getValue();
        assertThat(saved).hasSize(1);
        assertThat(saved.get(0).getContent())
                .doesNotContain("\uFFFD")
                .doesNotContain("https://")
                .contains("RBI Monetary Policy Committee")
                .contains("held repo rate steady.");
        assertThat(doc.getProcessingStatus()).isEqualTo("READY");
    }

    @Test
    void emptyOcrCreatesFallbackSummaryChunk(@TempDir Path tempDir) throws IOException {
        File pdfFile = createBlankPdf(tempDir.resolve("empty.pdf"));
        UUID docId = UUID.randomUUID();
        Document doc = Document.builder()
                .id(docId)
                .filename("empty.pdf")
                .originalName("empty.pdf")
                .processingStatus("PROCESSING")
                .build();
        when(documentRepository.findById(docId)).thenReturn(Optional.of(doc));
        when(ocrService.ocrPagesBatch(any(PDDocument.class), eq(List.of(0))))
                .thenReturn(Map.of(0, ""));

        processorService.processDocumentAsync(docId, pdfFile.getAbsolutePath());

        verify(documentChunkRepository).saveAll(chunksCaptor.capture());
        List<DocumentChunk> saved = chunksCaptor.getValue();
        assertThat(saved).hasSize(1);
        assertThat(saved.get(0).getContent()).contains("Notice: Scanned image document.");
        assertThat(doc.getProcessingStatus()).isEqualTo("READY");
    }

    private File createPdfWithWords(Path output, List<String> words) throws IOException {
        try (PDDocument pdf = new PDDocument()) {
            PDPage page = new PDPage();
            pdf.addPage(page);
            PDType1Font font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            // Put 12 words per line so 820 words (~69 lines) fit cleanly on one page with tiny leading
            List<String> lines = new ArrayList<>();
            for (int i = 0; i < words.size(); i += 12) {
                lines.add(String.join(" ", words.subList(i, Math.min(i + 12, words.size()))));
            }
            try (PDPageContentStream stream = new PDPageContentStream(pdf, page)) {
                stream.beginText();
                stream.setFont(font, 8);
                stream.setLeading(9.5f);
                stream.newLineAtOffset(25, 760);
                for (String line : lines) {
                    stream.showText(line);
                    stream.newLine();
                }
                stream.endText();
            }
            File file = output.toFile();
            pdf.save(file);
            return file;
        }
    }

    private File createBlankPdf(Path output) throws IOException {
        try (PDDocument pdf = new PDDocument()) {
            pdf.addPage(new PDPage());
            File file = output.toFile();
            pdf.save(file);
            return file;
        }
    }
}
