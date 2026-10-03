package com.campuscare.modules.auth.dto;

public class LoginResponse {

    private boolean requires2FA = false;
    private String temp2faToken;
    private String accessToken;
    private String refreshToken;
    private String tokenType = "Bearer";
    private UserProfileDto user;

    public LoginResponse() {}

    public static LoginResponse requires2FA(String temp2faToken) {
        LoginResponse response = new LoginResponse();
        response.setRequires2FA(true);
        response.setTemp2faToken(temp2faToken);
        return response;
    }

    public static LoginResponse success(String accessToken, String refreshToken, UserProfileDto user) {
        LoginResponse response = new LoginResponse();
        response.setAccessToken(accessToken);
        response.setRefreshToken(refreshToken);
        response.setUser(user);
        return response;
    }

    public boolean isRequires2FA() { return requires2FA; }
    public void setRequires2FA(boolean requires2FA) { this.requires2FA = requires2FA; }

    public String getTemp2faToken() { return temp2faToken; }
    public void setTemp2faToken(String temp2faToken) { this.temp2faToken = temp2faToken; }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public UserProfileDto getUser() { return user; }
    public void setUser(UserProfileDto user) { this.user = user; }
}
