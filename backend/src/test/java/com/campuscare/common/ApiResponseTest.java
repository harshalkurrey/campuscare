package com.campuscare.common;

import com.campuscare.common.dto.ApiErrorResponse;
import com.campuscare.common.dto.ApiResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ApiResponseTest {

    @Test
    void testSuccessEnvelope() {
        ApiResponse<String> response = ApiResponse.success("Data payload");

        assertTrue(response.isSuccess());
        assertEquals("Data payload", response.getData());
        assertNotNull(response.getTimestamp());
    }

    @Test
    void testErrorEnvelopeWithFieldDetails() {
        ApiErrorResponse error = new ApiErrorResponse("VALIDATION_ERROR", "Invalid input detected");
        error.addFieldError("email", "invalid-email", "Email must be well-formed");

        assertFalse(error.isSuccess());
        assertEquals("VALIDATION_ERROR", error.getErrorCode());
        assertEquals(1, error.getErrors().size());
        assertEquals("email", error.getErrors().get(0).getField());
    }
}
