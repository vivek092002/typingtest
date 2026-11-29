package com.typing.service;

import com.typing.dto.auth.AuthResponse;
import com.typing.dto.auth.LoginRequest;
import com.typing.dto.auth.RegisterRequest;
import com.typing.dto.auth.UserProfileDto;
import com.typing.entity.User;
import com.typing.entity.UserSettings;
import com.typing.repository.UserRepository;
import com.typing.repository.UserSettingsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final UserSettingsService settingsService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            UserSettingsRepository settingsRepository,
            UserSettingsService settingsService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.settingsService = settingsService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsernameIgnoreCase(request.username())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username is already taken");
        }
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        User user = new User();
        user.setUsername(request.username().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user = userRepository.save(user);

        UserSettings settings = new UserSettings();
        settings.setUser(user);
        settings = settingsRepository.save(settings);

        String token = jwtService.generateToken(user.getId(), user.getUsername());
        return new AuthResponse(token, toProfileDto(user), settingsService.toDto(settings));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String identifier = request.emailOrUsername().trim();
        User user = userRepository.findByEmailIgnoreCase(identifier)
                .or(() -> userRepository.findByUsernameIgnoreCase(identifier))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        UserSettings settings = settingsRepository.findById(user.getId())
                .orElseGet(() -> {
                    UserSettings def = new UserSettings();
                    def.setUser(user);
                    return def;
                });

        String token = jwtService.generateToken(user.getId(), user.getUsername());
        return new AuthResponse(token, toProfileDto(user), settingsService.toDto(settings));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toProfileDto(user);
    }

    private UserProfileDto toProfileDto(User user) {
        return new UserProfileDto(user.getId(), user.getUsername(), user.getEmail(), user.getCreatedAt());
    }
}
