package com.typing.controller;

import com.typing.dto.settings.UserSettingsDto;
import com.typing.service.SupabaseUserIdentity;
import com.typing.service.UserProvisioningService;
import com.typing.service.UserSettingsService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final UserSettingsService settingsService;
    private final UserProvisioningService userProvisioningService;

    public SettingsController(UserSettingsService settingsService, UserProvisioningService userProvisioningService) {
        this.settingsService = settingsService;
        this.userProvisioningService = userProvisioningService;
    }

    @GetMapping
    public UserSettingsDto getSettings(Authentication authentication) {
        return userProvisioningService.provision((SupabaseUserIdentity) authentication.getDetails()).settings();
    }

    @PutMapping
    public UserSettingsDto updateSettings(
            Authentication authentication,
            @Valid @RequestBody UserSettingsDto request) {
        UUID userId = (UUID) authentication.getPrincipal();
        userProvisioningService.provision((SupabaseUserIdentity) authentication.getDetails());
        return settingsService.updateSettings(userId, request);
    }
}
