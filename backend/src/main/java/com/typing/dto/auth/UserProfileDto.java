package com.typing.dto.auth;

import java.time.Instant;
import java.util.UUID;

public record UserProfileDto(
        UUID id,
        String username,
        String email,
        Instant createdAt
) {}
