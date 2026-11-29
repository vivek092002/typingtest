package com.typing.controller;

import com.typing.dto.settings.UserSettingsDto;
import com.typing.service.UserSettingsService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final UserSettingsService settingsService;

    public SettingsController(UserSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public UserSettingsDto getSettings(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return settingsService.getSettings(userId);
    }

    @PutMapping
    public UserSettingsDto updateSettings(
            Authentication authentication,
            @Valid @RequestBody UserSettingsDto request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return settingsService.updateSettings(userId, request);
    }
}
