package com.typing.dto.leaderboard;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record LeaderboardDtos() {
    public record LeaderboardEntryDto(
            int rank,
            String username,
            BigDecimal wpm,
            BigDecimal accuracy,
            Instant achievedAt
    ) {}

    public record LeaderboardResponse(
            String mode,
            String modeConfig,
            String language,
            List<LeaderboardEntryDto> entries
    ) {}
}
