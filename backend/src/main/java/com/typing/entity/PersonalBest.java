package com.typing.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "personal_bests")
public class PersonalBest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 20)
    private String mode;

    @Column(name = "mode_config", nullable = false, length = 20)
    private String modeConfig;

    @Column(nullable = false, length = 30)
    private String language = "english";

    @Column(nullable = false)
    private boolean punctuation;

    @Column(nullable = false)
    private boolean numbers;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal wpm;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal accuracy;

    @Column(name = "best_result_id")
    private UUID bestResultId;

    @Column(name = "achieved_at", nullable = false)
    private Instant achievedAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getModeConfig() { return modeConfig; }
    public void setModeConfig(String modeConfig) { this.modeConfig = modeConfig; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public boolean isPunctuation() { return punctuation; }
    public void setPunctuation(boolean punctuation) { this.punctuation = punctuation; }

    public boolean isNumbers() { return numbers; }
    public void setNumbers(boolean numbers) { this.numbers = numbers; }

    public BigDecimal getWpm() { return wpm; }
    public void setWpm(BigDecimal wpm) { this.wpm = wpm; }

    public BigDecimal getAccuracy() { return accuracy; }
    public void setAccuracy(BigDecimal accuracy) { this.accuracy = accuracy; }

    public UUID getBestResultId() { return bestResultId; }
    public void setBestResultId(UUID bestResultId) { this.bestResultId = bestResultId; }

    public Instant getAchievedAt() { return achievedAt; }
    public void setAchievedAt(Instant achievedAt) { this.achievedAt = achievedAt; }
}
