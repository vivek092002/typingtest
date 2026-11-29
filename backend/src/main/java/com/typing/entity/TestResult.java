package com.typing.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "test_results")
public class TestResult {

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

    @Column(name = "raw_wpm", nullable = false, precision = 6, scale = 2)
    private BigDecimal rawWpm;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal accuracy;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal consistency;

    @Column(name = "char_correct", nullable = false)
    private int charCorrect;

    @Column(name = "char_incorrect", nullable = false)
    private int charIncorrect;

    @Column(name = "char_extra", nullable = false)
    private int charExtra;

    @Column(name = "char_missed", nullable = false)
    private int charMissed;

    @Column(name = "duration_seconds", nullable = false)
    private int durationSeconds;

    @Column(name = "wpm_timeline", columnDefinition = "TEXT")
    private String wpmTimeline;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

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

    public BigDecimal getRawWpm() { return rawWpm; }
    public void setRawWpm(BigDecimal rawWpm) { this.rawWpm = rawWpm; }

    public BigDecimal getAccuracy() { return accuracy; }
    public void setAccuracy(BigDecimal accuracy) { this.accuracy = accuracy; }

    public BigDecimal getConsistency() { return consistency; }
    public void setConsistency(BigDecimal consistency) { this.consistency = consistency; }

    public int getCharCorrect() { return charCorrect; }
    public void setCharCorrect(int charCorrect) { this.charCorrect = charCorrect; }

    public int getCharIncorrect() { return charIncorrect; }
    public void setCharIncorrect(int charIncorrect) { this.charIncorrect = charIncorrect; }

    public int getCharExtra() { return charExtra; }
    public void setCharExtra(int charExtra) { this.charExtra = charExtra; }

    public int getCharMissed() { return charMissed; }
    public void setCharMissed(int charMissed) { this.charMissed = charMissed; }

    public int getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(int durationSeconds) { this.durationSeconds = durationSeconds; }

    public String getWpmTimeline() { return wpmTimeline; }
    public void setWpmTimeline(String wpmTimeline) { this.wpmTimeline = wpmTimeline; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
