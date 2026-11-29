package com.typing.controller;

import com.typing.dto.results.ResultDtos.*;
import com.typing.service.TestResultService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/results")
public class ResultController {

    private final TestResultService resultService;

    public ResultController(TestResultService resultService) {
        this.resultService = resultService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SubmitResultResponse submitResult(
            Authentication authentication,
            @Valid @RequestBody SubmitResultRequest request) {
        UUID userId = (UUID) authentication.getPrincipal();
        return resultService.submitResult(userId, request);
    }

    @GetMapping("/history")
    public Page<TestResultDto> getHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        UUID userId = (UUID) authentication.getPrincipal();
        return resultService.getHistory(userId, page, size);
    }

    @GetMapping("/stats")
    public UserStatsDto getStats(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return resultService.getStats(userId);
    }
}
