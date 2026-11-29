package com.typing.service;

import com.typing.dto.leaderboard.LeaderboardDtos.LeaderboardEntryDto;
import com.typing.dto.leaderboard.LeaderboardDtos.LeaderboardResponse;
import com.typing.entity.PersonalBest;
import com.typing.repository.PersonalBestRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class LeaderboardService {

    private final PersonalBestRepository pbRepository;

    public LeaderboardService(PersonalBestRepository pbRepository) {
        this.pbRepository = pbRepository;
    }

    @Transactional(readOnly = true)
    public LeaderboardResponse getLeaderboard(
            String mode, String modeConfig, String language, boolean punctuation, boolean numbers) {
        List<PersonalBest> top = pbRepository.findTopLeaderboard(
                mode, modeConfig, language, punctuation, numbers, PageRequest.of(0, 50));

        List<LeaderboardEntryDto> entries = new ArrayList<>(top.size());
        for (int i = 0; i < top.size(); i++) {
            PersonalBest pb = top.get(i);
            entries.add(new LeaderboardEntryDto(
                    i + 1,
                    pb.getUser().getUsername(),
                    pb.getWpm(),
                    pb.getAccuracy(),
                    pb.getAchievedAt()
            ));
        }
        return new LeaderboardResponse(mode, modeConfig, language, entries);
    }
}
