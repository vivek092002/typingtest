package com.typing.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.typing.dto.settings.UserSettingsDto;
import com.typing.entity.UserSettings;
import com.typing.repository.UserSettingsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
public class UserSettingsService {

    private final UserSettingsRepository settingsRepository;
    private final ObjectMapper objectMapper;

    public UserSettingsService(UserSettingsRepository settingsRepository, ObjectMapper objectMapper) {
        this.settingsRepository = settingsRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public UserSettingsDto getSettings(UUID userId) {
        UserSettings settings = settingsRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Settings not found"));
        return toDto(settings);
    }

    @Transactional
    public UserSettingsDto updateSettings(UUID userId, UserSettingsDto dto) {
        UserSettings settings = settingsRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Settings not found"));

        settings.setTheme(dto.theme());
        settings.setCustomThemeJson(serializeCustomTheme(dto.customThemeJson()));
        settings.setFontFamily(dto.fontFamily());
        settings.setFontSize(dto.fontSize());
        settings.setCaretStyle(dto.caretStyle());
        settings.setSmoothCaret(dto.smoothCaret());
        settings.setSoundProfile(dto.soundProfile());
        settings.setShowLiveWpm(dto.showLiveWpm());
        settings.setBlindMode(dto.blindMode());
        settings.setUpdatedAt(Instant.now());

        return toDto(settingsRepository.save(settings));
    }

    public UserSettingsDto toDto(UserSettings settings) {
        return new UserSettingsDto(
                settings.getTheme(),
                deserializeCustomTheme(settings.getCustomThemeJson()),
                settings.getFontFamily(),
                settings.getFontSize(),
                settings.getCaretStyle(),
                settings.isSmoothCaret(),
                settings.getSoundProfile(),
                settings.isShowLiveWpm(),
                settings.isBlindMode()
        );
    }

    private String serializeCustomTheme(Map<String, String> map) {
        if (map == null || map.isEmpty()) return null;
        try {
            return objectMapper.writeValueAsString(map);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid custom theme payload");
        }
    }

    private Map<String, String> deserializeCustomTheme(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return null;
        }
    }
}
