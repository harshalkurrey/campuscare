package com.campuscare.modules.auth.dto;

public class TwoFactorSetupResponse {

    private String secret;
    private String qrCodeUri;

    public TwoFactorSetupResponse() {}

    public TwoFactorSetupResponse(String secret, String qrCodeUri) {
        this.secret = secret;
        this.qrCodeUri = qrCodeUri;
    }

    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }

    public String getQrCodeUri() { return qrCodeUri; }
    public void setQrCodeUri(String qrCodeUri) { this.qrCodeUri = qrCodeUri; }
}
