package com.typing.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, length = 50)
    private String theme = "obsidian_mint";

    @Column(name = "custom_theme_json", columnDefinition = "TEXT")
    private String customThemeJson;

    @Column(name = "font_family", nullable = false, length = 50)
    private String fontFamily = "JetBrains Mono";

    @Column(name = "font_size", nullable = false)
    private int fontSize = 24;

    @Column(name = "caret_style", nullable = false, length = 20)
    private String caretStyle = "line";

    @Column(name = "smooth_caret", nullable = false)
    private boolean smoothCaret = true;

    @Column(name = "sound_profile", nullable = false, length = 30)
    private String soundProfile = "off";

    @Column(name = "show_live_wpm", nullable = false)
    private boolean showLiveWpm = true;

    @Column(name = "blind_mode", nullable = false)
    private boolean blindMode = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }

    public String getCustomThemeJson() { return customThemeJson; }
    public void setCustomThemeJson(String customThemeJson) { this.customThemeJson = customThemeJson; }

    public String getFontFamily() { return fontFamily; }
    public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }

    public int getFontSize() { return fontSize; }
    public void setFontSize(int fontSize) { this.fontSize = fontSize; }

    public String getCaretStyle() { return caretStyle; }
    public void setCaretStyle(String caretStyle) { this.caretStyle = caretStyle; }

    public boolean isSmoothCaret() { return smoothCaret; }
    public void setSmoothCaret(boolean smoothCaret) { this.smoothCaret = smoothCaret; }

    public String getSoundProfile() { return soundProfile; }
    public void setSoundProfile(String soundProfile) { this.soundProfile = soundProfile; }

    public boolean isShowLiveWpm() { return showLiveWpm; }
    public void setShowLiveWpm(boolean showLiveWpm) { this.showLiveWpm = showLiveWpm; }

    public boolean isBlindMode() { return blindMode; }
    public void setBlindMode(boolean blindMode) { this.blindMode = blindMode; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
