package com.typing.dto.results;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ResultDtos() {
    public record WpmSampleDto(int second, double wpm, double rawWpm, int errors) {}

    public record KeyStatDeltaDto(String keyChar, int hits, int misses, double avgLatencyMs) {}

    public record SubmitResultRequest(
            String mode,
            String modeConfig,
            String language,
            boolean punctuation,
            boolean numbers,
            BigDecimal wpm,
            BigDecimal rawWpm,
            BigDecimal accuracy,
            BigDecimal consistency,
            int charCorrect,
            int charIncorrect,
            int charExtra,
            int charMissed,
            int durationSeconds,
            List<WpmSampleDto> wpmTimeline,
            List<KeyStatDeltaDto> keyStats
    ) {}

    public record TestResultDto(
            UUID id,
            String mode,
            String modeConfig,
            String language,
            boolean punctuation,
            boolean numbers,
            BigDecimal wpm,
            BigDecimal rawWpm,
            BigDecimal accuracy,
            BigDecimal consistency,
            int charCorrect,
            int charIncorrect,
            int charExtra,
            int charMissed,
            int durationSeconds,
            List<WpmSampleDto> wpmTimeline,
            Instant createdAt
    ) {}

    public record SubmitResultResponse(
            TestResultDto result,
            boolean isNewPersonalBest,
            BigDecimal previousBestWpm
    ) {}

    public record PersonalBestDto(
            String mode,
            String modeConfig,
            String language,
            boolean punctuation,
            boolean numbers,
            BigDecimal wpm,
            BigDecimal accuracy,
            Instant achievedAt
    ) {}

    public record UserStatsDto(
            long totalTests,
            long totalTimeSeconds,
            BigDecimal averageWpm,
            BigDecimal averageAccuracy,
            List<PersonalBestDto> personalBests,
            List<KeyStatDeltaDto> weakKeys
    ) {}
}
