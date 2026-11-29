package com.typing.controller;

import com.typing.dto.leaderboard.LeaderboardDtos.LeaderboardResponse;
import com.typing.service.LeaderboardService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public LeaderboardResponse getLeaderboard(
            @RequestParam(defaultValue = "time") String mode,
            @RequestParam(defaultValue = "15") String modeConfig,
            @RequestParam(defaultValue = "english") String language,
            @RequestParam(defaultValue = "false") boolean punctuation,
            @RequestParam(defaultValue = "false") boolean numbers) {
        return leaderboardService.getLeaderboard(mode, modeConfig, language, punctuation, numbers);
    }
}
