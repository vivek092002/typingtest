package com.typing.dto.auth;

import com.typing.dto.settings.UserSettingsDto;

public record AuthResponse(
        UserProfileDto user,
        UserSettingsDto settings
) {}
