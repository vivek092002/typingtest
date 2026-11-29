package com.typing.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.typing.dto.results.ResultDtos.*;
import com.typing.entity.*;
import com.typing.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class TestResultService {

    private static final BigDecimal MAX_REALISTIC_WPM = BigDecimal.valueOf(350);

    private final TestResultRepository resultRepository;
    private final PersonalBestRepository pbRepository;
    private final KeyAnalyticsRepository keyAnalyticsRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public TestResultService(
            TestResultRepository resultRepository,
            PersonalBestRepository pbRepository,
            KeyAnalyticsRepository keyAnalyticsRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper) {
        this.resultRepository = resultRepository;
        this.pbRepository = pbRepository;
        this.keyAnalyticsRepository = keyAnalyticsRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public SubmitResultResponse submitResult(UUID userId, SubmitResultRequest req) {
        validateResultSanity(req);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        TestResult entity = new TestResult();
        entity.setUser(user);
        entity.setMode(req.mode());
        entity.setModeConfig(req.modeConfig());
        entity.setLanguage(req.language() != null ? req.language() : "english");
        entity.setPunctuation(req.punctuation());
        entity.setNumbers(req.numbers());
        entity.setWpm(req.wpm());
        entity.setRawWpm(req.rawWpm());
        entity.setAccuracy(req.accuracy());
        entity.setConsistency(req.consistency());
        entity.setCharCorrect(req.charCorrect());
        entity.setCharIncorrect(req.charIncorrect());
        entity.setCharExtra(req.charExtra());
        entity.setCharMissed(req.charMissed());
        entity.setDurationSeconds(req.durationSeconds());
        entity.setWpmTimeline(serializeTimeline(req.wpmTimeline()));

        entity = resultRepository.save(entity);

        boolean isNewPb = false;
        BigDecimal previousBest = null;

        var existingPbOpt = pbRepository.findByUserIdAndModeAndModeConfigAndLanguageAndPunctuationAndNumbers(
                userId, entity.getMode(), entity.getModeConfig(), entity.getLanguage(),
                entity.isPunctuation(), entity.isNumbers());

        if (existingPbOpt.isPresent()) {
            PersonalBest pb = existingPbOpt.get();
            previousBest = pb.getWpm();
            if (entity.getWpm().compareTo(pb.getWpm()) > 0) {
                pb.setWpm(entity.getWpm());
                pb.setAccuracy(entity.getAccuracy());
                pb.setBestResultId(entity.getId());
                pb.setAchievedAt(Instant.now());
                pbRepository.save(pb);
                isNewPb = true;
            }
        } else {
            PersonalBest pb = new PersonalBest();
            pb.setUser(user);
            pb.setMode(entity.getMode());
            pb.setModeConfig(entity.getModeConfig());
            pb.setLanguage(entity.getLanguage());
            pb.setPunctuation(entity.isPunctuation());
            pb.setNumbers(entity.isNumbers());
            pb.setWpm(entity.getWpm());
            pb.setAccuracy(entity.getAccuracy());
            pb.setBestResultId(entity.getId());
            pbRepository.save(pb);
            isNewPb = true;
        }

        updateKeyAnalytics(userId, req.keyStats());

        return new SubmitResultResponse(toDto(entity), isNewPb, previousBest);
    }

    @Transactional(readOnly = true)
    public Page<TestResultDto> getHistory(UUID userId, int page, int size) {
        return resultRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, Math.min(size, 50)))
                .map(this::toDto);
    }

    @Transactional(readOnly = true)
    public UserStatsDto getStats(UUID userId) {
        long totalTests = resultRepository.countByUserId(userId);
        long totalTime = totalTests > 0 ? resultRepository.sumDurationByUserId(userId) : 0;
        BigDecimal avgWpm = totalTests > 0
                ? resultRepository.avgWpmByUserId(userId).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        BigDecimal avgAcc = totalTests > 0
                ? resultRepository.avgAccuracyByUserId(userId).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        List<PersonalBestDto> pbs = pbRepository.findByUserIdOrderByWpmDesc(userId).stream()
                .map(pb -> new PersonalBestDto(
                        pb.getMode(), pb.getModeConfig(), pb.getLanguage(),
                        pb.isPunctuation(), pb.isNumbers(), pb.getWpm(), pb.getAccuracy(), pb.getAchievedAt()))
                .toList();

        List<KeyStatDeltaDto> weakKeys = keyAnalyticsRepository.findByIdUserIdOrderByTotalMissesDesc(userId).stream()
                .limit(10)
                .map(ka -> new KeyStatDeltaDto(
                        ka.getId().getKeyChar(), ka.getTotalHits(), ka.getTotalMisses(),
                        ka.getAvgLatencyMs().doubleValue()))
                .toList();

        return new UserStatsDto(totalTests, totalTime, avgWpm, avgAcc, pbs, weakKeys);
    }

    private void updateKeyAnalytics(UUID userId, List<KeyStatDeltaDto> deltas) {
        if (deltas == null || deltas.isEmpty()) return;
        for (KeyStatDeltaDto delta : deltas) {
            if (delta.keyChar() == null || delta.keyChar().length() != 1) continue;
            KeyAnalyticsId id = new KeyAnalyticsId(userId, delta.keyChar());
            KeyAnalytics ka = keyAnalyticsRepository.findById(id).orElseGet(() -> {
                KeyAnalytics created = new KeyAnalytics();
                created.setId(id);
                return created;
            });
            int prevTotal = ka.getTotalHits() + ka.getTotalMisses();
            int addedTotal = delta.hits() + delta.misses();
            if (addedTotal > 0) {
                double newAvg = (ka.getAvgLatencyMs().doubleValue() * prevTotal + delta.avgLatencyMs() * addedTotal)
                        / (prevTotal + addedTotal);
                ka.setAvgLatencyMs(BigDecimal.valueOf(newAvg).setScale(2, RoundingMode.HALF_UP));
            }
            ka.setTotalHits(ka.getTotalHits() + Math.max(0, delta.hits()));
            ka.setTotalMisses(ka.getTotalMisses() + Math.max(0, delta.misses()));
            keyAnalyticsRepository.save(ka);
        }
    }

    private void validateResultSanity(SubmitResultRequest req) {
        if (req.durationSeconds() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duration must be positive");
        }
        if (req.wpm() == null || req.wpm().compareTo(BigDecimal.ZERO) < 0 || req.wpm().compareTo(MAX_REALISTIC_WPM) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "WPM out of valid bounds");
        }
        if (req.accuracy() == null || req.accuracy().compareTo(BigDecimal.ZERO) < 0 || req.accuracy().compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Accuracy must be between 0 and 100");
        }
        if (req.charCorrect() < 0 || req.charIncorrect() < 0 || req.charExtra() < 0 || req.charMissed() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Character counts cannot be negative");
        }
    }

    private String serializeTimeline(List<WpmSampleDto> timeline) {
        if (timeline == null || timeline.isEmpty()) return null;
        try {
            return objectMapper.writeValueAsString(timeline);
        } catch (Exception e) {
            return null;
        }
    }

    private List<WpmSampleDto> deserializeTimeline(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private TestResultDto toDto(TestResult entity) {
        return new TestResultDto(
                entity.getId(),
                entity.getMode(),
                entity.getModeConfig(),
                entity.getLanguage(),
                entity.isPunctuation(),
                entity.isNumbers(),
                entity.getWpm(),
                entity.getRawWpm(),
                entity.getAccuracy(),
                entity.getConsistency(),
                entity.getCharCorrect(),
                entity.getCharIncorrect(),
                entity.getCharExtra(),
                entity.getCharMissed(),
                entity.getDurationSeconds(),
                deserializeTimeline(entity.getWpmTimeline()),
                entity.getCreatedAt()
        );
    }
}
