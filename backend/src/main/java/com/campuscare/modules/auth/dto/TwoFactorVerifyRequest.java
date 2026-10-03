package com.campuscare.modules.auth.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class TwoFactorVerifyRequest {

    @NotBlank(message = "Temporary 2FA token is required")
    private String tempToken;

    @NotNull(message = "6-digit TOTP verification code is required")
    @Min(value = 100000, message = "Code must be 6 digits")
    @Max(value = 999999, message = "Code must be 6 digits")
    private Integer code;

    public String getTempToken() { return tempToken; }
    public void setTempToken(String tempToken) { this.tempToken = tempToken; }

    public Integer getCode() { return code; }
    public void setCode(Integer code) { this.code = code; }
}
