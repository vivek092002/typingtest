package com.typing.service;

import java.util.UUID;

public record SupabaseUserIdentity(UUID userId, String email, String usernameHint) {
}
