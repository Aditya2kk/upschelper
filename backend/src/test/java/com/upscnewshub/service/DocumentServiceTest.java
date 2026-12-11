package com.upscnewshub.service;

import com.upscnewshub.dto.DocumentDto;
import com.upscnewshub.entity.Document;
import com.upscnewshub.entity.User;
import com.upscnewshub.exception.BadRequestException;
import com.upscnewshub.repository.DocumentRepository;
import com.upscnewshub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DocumentServiceTest {

    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private DocumentProcessorService documentProcessorService;

    private DocumentService documentService;

    @TempDir
    Path tempDir;

    @BeforeEach
    void setUp() {
        documentService = new DocumentService(documentRepository, userRepository, documentProcessorService);
        ReflectionTestUtils.setField(documentService, "storageBasePath", tempDir.toString());
    }

    @Test
    void uploadAcceptsValidPdfAndTriggersAsyncProcessing() {
        UUID userId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        User user = User.builder().id(userId).email("a@example.com").name("Aspirant").passwordHash("h").role("USER").build();

        byte[] pdfBytes = "%PDF-1.4\n%minimal".getBytes(StandardCharsets.US_ASCII);
        MockMultipartFile file = new MockMultipartFile("file", "../notes.pdf", "application/pdf", pdfBytes);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(documentRepository.save(any(Document.class))).thenAnswer(inv -> {
            Document d = inv.getArgument(0);
            d.setId(docId);
            return d;
        });

        DocumentDto dto = documentService.uploadAndProcessDocument(file, userId);

        assertThat(dto.getId()).isEqualTo(docId);
        assertThat(dto.getFilename()).isEqualTo("notes.pdf");
        assertThat(dto.getProcessingStatus()).isEqualTo("PROCESSING");
        verify(documentProcessorService).processDocumentAsync(eq(docId), any(String.class));
    }

    @Test
    void uploadRejectsEmptyWrongExtensionWrongMimeAndFakePdfMagicBytes() {
        UUID userId = UUID.randomUUID();

        MockMultipartFile empty = new MockMultipartFile("file", "a.pdf", "application/pdf", new byte[0]);
        assertThatThrownBy(() -> documentService.uploadAndProcessDocument(empty, userId))
                .isInstanceOf(BadRequestException.class);

        MockMultipartFile wrongExt = new MockMultipartFile(
                "file", "notes.txt", "application/pdf", "%PDF-1.4".getBytes(StandardCharsets.US_ASCII));
        assertThatThrownBy(() -> documentService.uploadAndProcessDocument(wrongExt, userId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining(".pdf");

        MockMultipartFile wrongMime = new MockMultipartFile(
                "file", "notes.pdf", "text/plain", "%PDF-1.4".getBytes(StandardCharsets.US_ASCII));
        assertThatThrownBy(() -> documentService.uploadAndProcessDocument(wrongMime, userId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("application/pdf");

        MockMultipartFile fakePdf = new MockMultipartFile(
                "file", "notes.pdf", "application/pdf", "<html>not a pdf</html>".getBytes(StandardCharsets.UTF_8));
        assertThatThrownBy(() -> documentService.uploadAndProcessDocument(fakePdf, userId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("PDF header");

        verifyNoInteractions(documentProcessorService);
    }

    @Test
    void uploadRejectsFilesLargerThan50MbWithMaxUploadSizeExceeded() {
        UUID userId = UUID.randomUUID();
        MultipartFile oversized = mock(MultipartFile.class);
        when(oversized.isEmpty()).thenReturn(false);
        when(oversized.getSize()).thenReturn(DocumentService.MAX_FILE_SIZE + 1);

        assertThatThrownBy(() -> documentService.uploadAndProcessDocument(oversized, userId))
                .isInstanceOf(MaxUploadSizeExceededException.class);

        verifyNoInteractions(documentProcessorService);
    }
}
