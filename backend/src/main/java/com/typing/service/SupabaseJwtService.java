package com.typing.service;

import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Locale;
import java.util.UUID;

@Service
public class SupabaseJwtService {

    private final JwtDecoder jwtDecoder;

    public SupabaseJwtService(JwtDecoder jwtDecoder) {
        this.jwtDecoder = jwtDecoder;
    }

    public SupabaseUserIdentity validate(String token) {
        Jwt jwt = jwtDecoder.decode(token);
        UUID userId;
        try {
            userId = UUID.fromString(jwt.getSubject());
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new BadJwtException("Token subject must be a UUID", ex);
        }

        String email = jwt.getClaimAsString("email");
        if (email == null || email.isBlank()) {
            throw new BadJwtException("Token email claim is required");
        }

        String usernameHint = null;
        Object metadataClaim = jwt.getClaims().get("user_metadata");
        if (metadataClaim instanceof Map<?, ?> metadata) {
            usernameHint = firstNonBlank(
                    metadata.get("full_name"),
                    metadata.get("name"),
                    metadata.get("user_name"));
        }
        return new SupabaseUserIdentity(userId, email.trim().toLowerCase(Locale.ROOT), usernameHint);
    }

    private String firstNonBlank(Object... values) {
        for (Object value : values) {
            if (value instanceof String text && !text.isBlank()) {
                return text.trim();
            }
        }
        return null;
    }
}
