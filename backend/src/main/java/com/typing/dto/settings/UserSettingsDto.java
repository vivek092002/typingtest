package com.typing.dto.settings;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;

public record UserSettingsDto(
        @NotBlank String theme,
        Map<String, String> customThemeJson,
        @NotBlank String fontFamily,
        @Min(12) @Max(48) int fontSize,
        @NotBlank String caretStyle,
        boolean smoothCaret,
        @NotBlank String soundProfile,
        boolean showLiveWpm,
        boolean blindMode
) {}
