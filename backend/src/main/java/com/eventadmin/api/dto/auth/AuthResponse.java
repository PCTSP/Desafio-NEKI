package com.eventadmin.api.dto.auth;

public class AuthResponse {

    private String token;
    private String type;
    private AdministratorResponse administrator;

    public AuthResponse() {
    }

    public AuthResponse(String token, String type, AdministratorResponse administrator) {
        this.token = token;
        this.type = type;
        this.administrator = administrator;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public AdministratorResponse getAdministrator() { return administrator; }
    public void setAdministrator(AdministratorResponse administrator) { this.administrator = administrator; }
}
