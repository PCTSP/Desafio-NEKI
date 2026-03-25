package com.eventadmin.api.dto.auth;

public class RegisterResponse {

    private String message;
    private AdministratorResponse administrator;

    public RegisterResponse() {
    }

    public RegisterResponse(String message, AdministratorResponse administrator) {
        this.message = message;
        this.administrator = administrator;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public AdministratorResponse getAdministrator() { return administrator; }
    public void setAdministrator(AdministratorResponse administrator) { this.administrator = administrator; }
}
