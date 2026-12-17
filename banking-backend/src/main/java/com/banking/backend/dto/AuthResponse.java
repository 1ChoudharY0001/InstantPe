
package com.banking.backend.dto;

public class AuthResponse {

    private Long id;
    private String fullName;
    private String mobileNumber;
    private String token;
    private String tokenType;

    public AuthResponse() {
    }

    public AuthResponse(
            Long id,
            String fullName,
            String mobileNumber,
            String token,
            String tokenType) {

        this.id = id;
        this.fullName = fullName;
        this.mobileNumber = mobileNumber;
        this.token = token;
        this.tokenType = tokenType;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }
}
