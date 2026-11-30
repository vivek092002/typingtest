package com.typing.controller;

import com.typing.dto.auth.AuthResponse;
import com.typing.service.SupabaseUserIdentity;
import com.typing.service.UserProvisioningService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserProvisioningService userProvisioningService;

    public AuthController(UserProvisioningService userProvisioningService) {
        this.userProvisioningService = userProvisioningService;
    }

    @GetMapping("/me")
    public AuthResponse me(Authentication authentication) {
        return userProvisioningService.provision((SupabaseUserIdentity) authentication.getDetails());
    }
}
