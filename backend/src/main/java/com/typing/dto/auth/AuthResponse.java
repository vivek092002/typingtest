package com.typing.dto.auth;

import com.typing.dto.settings.UserSettingsDto;

public record AuthResponse(
        String token,
        UserProfileDto user,
        UserSettingsDto settings
) {}
