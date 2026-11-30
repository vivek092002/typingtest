package com.typing.service;

import com.typing.dto.auth.AuthResponse;
import com.typing.dto.auth.UserProfileDto;
import com.typing.entity.User;
import com.typing.entity.UserSettings;
import com.typing.repository.UserRepository;
import com.typing.repository.UserSettingsRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class UserProvisioningService {

    private static final ReentrantLock[] USER_LOCKS = createLocks();

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final UserSettingsService settingsService;
    private final TransactionTemplate transactionTemplate;

    public UserProvisioningService(
            UserRepository userRepository,
            UserSettingsRepository settingsRepository,
            UserSettingsService settingsService,
            PlatformTransactionManager transactionManager) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.settingsService = settingsService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    public AuthResponse provision(SupabaseUserIdentity identity) {
        ReentrantLock lock = USER_LOCKS[Math.floorMod(identity.userId().hashCode(), USER_LOCKS.length)];
        lock.lock();
        try {
            for (int attempt = 0; attempt < 5; attempt++) {
                try {
                    return transactionTemplate.execute(status -> provisionInTransaction(identity));
                } catch (DataIntegrityViolationException ex) {
                    AuthResponse existing = transactionTemplate.execute(status -> existingAccount(identity.userId()));
                    if (existing != null) {
                        return existing;
                    }
                    if (attempt == 4) {
                        throw ex;
                    }
                }
            }
            throw new IllegalStateException("Unable to provision user");
        } finally {
            lock.unlock();
        }
    }

    private AuthResponse provisionInTransaction(SupabaseUserIdentity identity) {
        User user = userRepository.findById(identity.userId()).orElse(null);
        if (user == null) {
            if (userRepository.existsByEmailIgnoreCase(identity.email())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This email is already linked to a different account");
            }
            user = new User();
            user.setId(identity.userId());
            user.setEmail(identity.email());
            user.setUsername(uniqueUsername(identity.usernameHint(), identity.email()));
            user = userRepository.saveAndFlush(user);
        }

        UserSettings settings = settingsRepository.findById(identity.userId()).orElse(null);
        if (settings == null) {
            settings = new UserSettings();
            settings.setUser(user);
            settings = settingsRepository.saveAndFlush(settings);
        }
        return toResponse(user, settings);
    }

    private AuthResponse existingAccount(UUID userId) {
        User user = userRepository.findById(userId).orElse(null);
        UserSettings settings = settingsRepository.findById(userId).orElse(null);
        return user == null || settings == null ? null : toResponse(user, settings);
    }

    private AuthResponse toResponse(User user, UserSettings settings) {
        return new AuthResponse(
                new UserProfileDto(user.getId(), user.getUsername(), user.getEmail(), user.getCreatedAt()),
                settingsService.toDto(settings));
    }

    private String uniqueUsername(String hint, String email) {
        String source = hint == null || hint.isBlank() ? email.substring(0, email.indexOf('@')) : hint;
        String normalized = Normalizer.normalize(source, Normalizer.Form.NFKD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^A-Za-z0-9_]", "_")
                .replaceAll("_+", "_")
                .replaceAll("^_+|_+$", "")
                .toLowerCase(Locale.ROOT);
        if (normalized.isBlank()) {
            normalized = "typer";
        }
        String base = normalized.substring(0, Math.min(normalized.length(), 24));
        String candidate = base;
        int suffix = 1;
        while (userRepository.existsByUsernameIgnoreCase(candidate)) {
            String tail = "_" + suffix++;
            candidate = base.substring(0, Math.min(base.length(), 32 - tail.length())) + tail;
        }
        return candidate;
    }

    private static ReentrantLock[] createLocks() {
        ReentrantLock[] locks = new ReentrantLock[64];
        for (int i = 0; i < locks.length; i++) {
            locks[i] = new ReentrantLock();
        }
        return locks;
    }
}
