package com.upscnewshub.service;

import com.upscnewshub.dto.DocumentDto;
import com.upscnewshub.entity.Document;
import com.upscnewshub.entity.User;
import com.upscnewshub.exception.BadRequestException;
import com.upscnewshub.exception.ResourceNotFoundException;
import com.upscnewshub.repository.DocumentRepository;
import com.upscnewshub.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DocumentService {

    private static final Logger log = LoggerFactory.getLogger(DocumentService.class);

    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final DocumentProcessorService documentProcessorService;

    @Value("${app.storage.local-path:./uploads}")
    private String storageBasePath;

    static final long MAX_FILE_SIZE = 50L * 1024 * 1024; // 50 MB
    private static final byte[] PDF_MAGIC = {'%', 'P', 'D', 'F', '-'};

    public DocumentService(DocumentRepository documentRepository,
                           UserRepository userRepository,
                           DocumentProcessorService documentProcessorService) {
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
        this.documentProcessorService = documentProcessorService;
    }

    /**
     * Upload a document: saves file to disk, creates DB record with PROCESSING status,
     * and returns immediately (~1 second). Actual PDF processing happens asynchronously
     * in DocumentProcessorService.
     */
    public DocumentDto uploadAndProcessDocument(MultipartFile file, UUID userId) {
        // 1. Validation: presence, size (<= 50 MB), extension, Content-Type, and %PDF- magic bytes
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a valid file to upload.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new MaxUploadSizeExceededException(MAX_FILE_SIZE);
        }

        String rawFilename = file.getOriginalFilename();
        String originalFilename = rawFilename == null ? "" : extractBaseFilename(rawFilename);
        if (originalFilename.isEmpty() || !originalFilename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new BadRequestException("Please upload a valid PDF document (.pdf).");
        }

        String contentType = file.getContentType();
        String normalizedContentType = contentType == null
                ? ""
                : contentType.split(";")[0].trim().toLowerCase(Locale.ROOT);
        if (!"application/pdf".equals(normalizedContentType)) {
            throw new BadRequestException("Invalid file type. Only application/pdf documents are accepted.");
        }

        if (!hasPdfMagicBytes(file)) {
            throw new BadRequestException("Invalid PDF file: content does not start with a PDF header.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 2. Prepare storage path
        String safeName = sanitizeFilename(originalFilename);
        String docIdStr = UUID.randomUUID().toString();
        Path userDir = Paths.get(storageBasePath, "documents", userId.toString()).toAbsolutePath().normalize();
        try {
            Files.createDirectories(userDir);
        } catch (IOException e) {
            throw new BadRequestException("Could not initialize document storage location.");
        }

        Path targetPath = userDir.resolve(docIdStr + "_" + safeName).normalize();
        if (!targetPath.startsWith(userDir)) {
            throw new BadRequestException("Invalid document filename.");
        }

        try {
            Files.copy(file.getInputStream(), targetPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            log.error("Failed to save uploaded file to {}", targetPath, e);
            throw new BadRequestException("Could not save uploaded document to server.");
        }

        // 3. Create Document entity in PROCESSING status and return immediately
        Document document = Document.builder()
                .filename(safeName)
                .originalName(originalFilename)
                .fileType("PDF")
                .source("UPLOAD")
                .uploadedBy(user)
                .fileSize(file.getSize())
                .processingStatus("PROCESSING")
                .build();

        document = documentRepository.save(document);
        log.info("Document '{}' saved with PROCESSING status. Starting async processing...", safeName);

        // 4. Kick off async background processing (called on a DIFFERENT bean so @Async works)
        documentProcessorService.processDocumentAsync(document.getId(), targetPath.toString());

        return mapToDto(document);
    }

    private String extractBaseFilename(String filename) {
        String normalized = filename.replace('\\', '/');
        int lastSlash = normalized.lastIndexOf('/');
        return (lastSlash >= 0 ? normalized.substring(lastSlash + 1) : normalized).trim();
    }

    private String sanitizeFilename(String filename) {
        return extractBaseFilename(filename)
                .replaceAll("[^a-zA-Z0-9._-]", "_")
                .replaceAll("\\.{2,}", ".");
    }

    private boolean hasPdfMagicBytes(MultipartFile file) {
        try (InputStream in = file.getInputStream()) {
            byte[] header = in.readNBytes(PDF_MAGIC.length);
            return Arrays.equals(header, PDF_MAGIC);
        } catch (IOException e) {
            log.warn("Could not read uploaded file header: {}", e.getMessage());
            return false;
        }
    }

    @Transactional(readOnly = true)
    public List<DocumentDto> getUserDocuments(UUID userId) {
        return documentRepository.findByUploadedByIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DocumentDto getDocumentById(UUID docId, UUID userId) {
        Document doc = documentRepository.findByIdAndUploadedById(docId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        return mapToDto(doc);
    }

    @Transactional
    public void deleteDocument(UUID docId, UUID userId) {
        Document doc = documentRepository.findByIdAndUploadedById(docId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        documentRepository.delete(doc);
    }

    private DocumentDto mapToDto(Document document) {
        return new DocumentDto(
                document.getId(),
                document.getFilename(),
                document.getOriginalName(),
                document.getFileType(),
                document.getProcessingStatus(),
                document.getPageCount(),
                document.getFileSize(),
                document.getCreatedAt()
        );
    }
}
