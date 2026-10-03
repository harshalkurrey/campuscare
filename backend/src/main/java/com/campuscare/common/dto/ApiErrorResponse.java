package com.campuscare.common.dto;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class ApiErrorResponse {

    private boolean success = false;
    private String timestamp;
    private String requestId;
    private String errorCode;
    private String message;
    private List<FieldErrorDetail> errors = new ArrayList<>();

    public ApiErrorResponse() {
        this.timestamp = Instant.now().toString();
    }

    public ApiErrorResponse(String errorCode, String message) {
        this.timestamp = Instant.now().toString();
        this.errorCode = errorCode;
        this.message = message;
    }

    public static class FieldErrorDetail {
        private String field;
        private Object rejectedValue;
        private String reason;

        public FieldErrorDetail() {}

        public FieldErrorDetail(String field, Object rejectedValue, String reason) {
            this.field = field;
            this.rejectedValue = rejectedValue;
            this.reason = reason;
        }

        public String getField() {
            return field;
        }

        public void setField(String field) {
            this.field = field;
        }

        public Object getRejectedValue() {
            return rejectedValue;
        }

        public void setRejectedValue(Object rejectedValue) {
            this.rejectedValue = rejectedValue;
        }

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public void setErrorCode(String errorCode) {
        this.errorCode = errorCode;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<FieldErrorDetail> getErrors() {
        return errors;
    }

    public void setErrors(List<FieldErrorDetail> errors) {
        this.errors = errors;
    }

    public void addFieldError(String field, Object rejectedValue, String reason) {
        this.errors.add(new FieldErrorDetail(field, rejectedValue, reason));
    }
}
