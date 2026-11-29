package com.typing.controller;

import com.typing.dto.auth.AuthResponse;
import com.typing.dto.auth.LoginRequest;
import com.typing.dto.auth.RegisterRequest;
import com.typing.dto.auth.UserProfileDto;
import com.typing.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserProfileDto me(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return authService.getProfile(userId);
    }
}
