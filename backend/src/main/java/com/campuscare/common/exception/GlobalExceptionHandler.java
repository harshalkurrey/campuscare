package com.campuscare.common.exception;

import com.campuscare.common.dto.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.UUID;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidationExceptions(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        
        String requestId = getOrGenerateRequestId(request);
        ApiErrorResponse error = new ApiErrorResponse("VALIDATION_ERROR", "One or more input fields failed validation");
        error.setRequestId(requestId);

        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            error.addFieldError(fieldError.getField(), fieldError.getRejectedValue(), fieldError.getDefaultMessage());
        }

        log.warn("[{}] Validation error: {}", requestId, error.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleResourceNotFoundException(
            ResourceNotFoundException ex, HttpServletRequest request) {
        
        String requestId = getOrGenerateRequestId(request);
        ApiErrorResponse error = new ApiErrorResponse("RESOURCE_NOT_FOUND", ex.getMessage());
        error.setRequestId(requestId);

        log.warn("[{}] Resource not found: {}", requestId, ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(InvalidRequestException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidRequestException(
            InvalidRequestException ex, HttpServletRequest request) {
        
        String requestId = getOrGenerateRequestId(request);
        ApiErrorResponse error = new ApiErrorResponse("INVALID_REQUEST", ex.getMessage());
        error.setRequestId(requestId);

        log.warn("[{}] Invalid request: {}", requestId, ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ApiErrorResponse> handleForbiddenException(
            ForbiddenException ex, HttpServletRequest request) {
        
        String requestId = getOrGenerateRequestId(request);
        ApiErrorResponse error = new ApiErrorResponse("FORBIDDEN", ex.getMessage());
        error.setRequestId(requestId);

        log.warn("[{}] Forbidden action: {}", requestId, ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrorResponse> handleAccessDeniedException(
            AccessDeniedException ex, HttpServletRequest request) {
        
        String requestId = getOrGenerateRequestId(request);
        ApiErrorResponse error = new ApiErrorResponse("FORBIDDEN", "You do not have permission to access this resource");
        error.setRequestId(requestId);

        log.warn("[{}] Access denied: {}", requestId, ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGlobalException(
            Exception ex, HttpServletRequest request) {
        
        String requestId = getOrGenerateRequestId(request);
        ApiErrorResponse error = new ApiErrorResponse("INTERNAL_SERVER_ERROR", "An unexpected internal server error occurred");
        error.setRequestId(requestId);

        log.error("[{}] Internal server error:", requestId, ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    private String getOrGenerateRequestId(HttpServletRequest request) {
        String reqId = request.getHeader("X-Request-ID");
        if (reqId == null || reqId.isBlank()) {
            return "srv-" + UUID.randomUUID().toString().substring(0, 8);
        }
        return reqId;
    }
}
