package com.campuscare.modules.storage.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Slf4j
@Service
public class LocalStorageServiceImpl implements StorageService {

    @Value("${app.storage.local-dir:uploads}")
    private String uploadDir;

    @Override
    public String store(MultipartFile file, String subFolder) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot store empty file");
        }
        try {
            return store(file.getInputStream(), file.getOriginalFilename(), file.getContentType(), file.getSize(), subFolder);
        } catch (IOException e) {
            log.error("Failed to store file: {}", e.getMessage());
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }

    @Override
    public String store(InputStream inputStream, String originalFilename, String contentType, long size, String subFolder) {
        try {
            String sanitizedFolder = (subFolder != null && !subFolder.isBlank()) ? subFolder : "general";
            Path targetDir = Paths.get(uploadDir, sanitizedFolder);
            if (!Files.exists(targetDir)) {
                Files.createDirectories(targetDir);
            }

            String ext = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                ext = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String uniqueName = UUID.randomUUID().toString() + ext;
            Path targetPath = targetDir.resolve(uniqueName);

            try (FileOutputStream fos = new FileOutputStream(targetPath.toFile())) {
                byte[] buffer = new byte[8192];
                int bytesRead;
                while ((bytesRead = inputStream.read(buffer)) != -1) {
                    fos.write(buffer, 0, bytesRead);
                }
            }

            log.info("Stored file successfully at: {}", targetPath);
            return "/api/v1/files/" + sanitizedFolder + "/" + uniqueName;
        } catch (IOException e) {
            log.error("Failed to store stream: {}", e.getMessage());
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }

    @Override
    public void delete(String fileUrl) {
        if (fileUrl == null || !fileUrl.contains("/api/v1/files/")) {
            return;
        }
        try {
            String relative = fileUrl.replace("/api/v1/files/", "");
            Path targetPath = Paths.get(uploadDir, relative);
            Files.deleteIfExists(targetPath);
            log.info("Deleted file: {}", targetPath);
        } catch (IOException e) {
            log.warn("Failed to delete file {}: {}", fileUrl, e.getMessage());
        }
    }
}
