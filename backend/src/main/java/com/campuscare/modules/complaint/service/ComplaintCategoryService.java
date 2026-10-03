package com.campuscare.modules.complaint.service;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.complaint.domain.ComplaintCategory;
import com.campuscare.modules.complaint.dto.ComplaintCategoryDto;
import com.campuscare.modules.complaint.repository.ComplaintCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ComplaintCategoryService {

    private final ComplaintCategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<ComplaintCategoryDto.Response> getActiveCategories() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ComplaintCategoryDto.Response> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public ComplaintCategoryDto.Response createCategory(ComplaintCategoryDto.Request req) {
        if (categoryRepository.existsByCode(req.getCode().trim().toUpperCase())) {
            throw new InvalidRequestException("Category code already exists: " + req.getCode());
        }

        ComplaintCategory category = ComplaintCategory.builder()
                .code(req.getCode().trim().toUpperCase())
                .name(req.getName().trim())
                .description(req.getDescription())
                .active(req.getActive() != null ? req.getActive() : true)
                .build();

        return mapToResponse(categoryRepository.save(category));
    }

    @Transactional
    public ComplaintCategoryDto.Response updateCategory(Long id, ComplaintCategoryDto.Request req) {
        ComplaintCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));

        category.setName(req.getName().trim());
        category.setDescription(req.getDescription());
        if (req.getActive() != null) {
            category.setActive(req.getActive());
        }

        return mapToResponse(categoryRepository.save(category));
    }

    private ComplaintCategoryDto.Response mapToResponse(ComplaintCategory c) {
        return ComplaintCategoryDto.Response.builder()
                .id(c.getId())
                .code(c.getCode())
                .name(c.getName())
                .description(c.getDescription())
                .active(c.isActive())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
