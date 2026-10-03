package com.campuscare.modules.storage.service;

import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;

public interface StorageService {
    String store(MultipartFile file, String subFolder);
    String store(InputStream inputStream, String originalFilename, String contentType, long size, String subFolder);
    void delete(String fileUrl);
}
