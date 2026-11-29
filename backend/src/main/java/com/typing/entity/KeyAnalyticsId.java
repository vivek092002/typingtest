package com.typing.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class KeyAnalyticsId implements Serializable {

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "key_char", length = 1)
    private String keyChar;

    public KeyAnalyticsId() {}

    public KeyAnalyticsId(UUID userId, String keyChar) {
        this.userId = userId;
        this.keyChar = keyChar;
    }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getKeyChar() { return keyChar; }
    public void setKeyChar(String keyChar) { this.keyChar = keyChar; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof KeyAnalyticsId that)) return false;
        return Objects.equals(userId, that.userId) && Objects.equals(keyChar, that.keyChar);
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, keyChar);
    }
}
