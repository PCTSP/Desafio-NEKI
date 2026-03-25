package com.eventadmin.api.service;

import com.eventadmin.api.dto.auth.AdministratorResponse;
import com.eventadmin.api.dto.auth.AuthResponse;
import com.eventadmin.api.dto.auth.LoginRequest;
import com.eventadmin.api.dto.auth.RegisterRequest;
import com.eventadmin.api.dto.auth.RegisterResponse;
import com.eventadmin.api.entity.Administrator;
import com.eventadmin.api.exception.ApiException;
import com.eventadmin.api.repository.AdministratorRepository;
import com.eventadmin.api.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AdministratorRepository administratorRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            AdministratorRepository administratorRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.administratorRepository = administratorRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public RegisterResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (administratorRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ja existe um administrador com este email.");
        }

        Administrator administrator = new Administrator();
        administrator.setName(request.getName().trim());
        administrator.setEmail(email);
        administrator.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        Administrator saved = administratorRepository.save(administrator);
        return new RegisterResponse("Administrador cadastrado com sucesso.", toResponse(saved));
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.getPassword()));
        } catch (BadCredentialsException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Email ou senha invalidos.");
        }

        Administrator administrator = administratorRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Email ou senha invalidos."));

        return new AuthResponse(jwtService.generateToken(administrator), "Bearer", toResponse(administrator));
    }

    private AdministratorResponse toResponse(Administrator administrator) {
        return new AdministratorResponse(administrator.getId(), administrator.getName(), administrator.getEmail());
    }
}
