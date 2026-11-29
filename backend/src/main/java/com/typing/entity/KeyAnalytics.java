package com.typing.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "key_analytics")
public class KeyAnalytics {

    @EmbeddedId
    private KeyAnalyticsId id;

    @Column(name = "total_hits", nullable = false)
    private int totalHits;

    @Column(name = "total_misses", nullable = false)
    private int totalMisses;

    @Column(name = "avg_latency_ms", nullable = false, precision = 6, scale = 2)
    private BigDecimal avgLatencyMs = BigDecimal.ZERO;

    public KeyAnalyticsId getId() { return id; }
    public void setId(KeyAnalyticsId id) { this.id = id; }

    public int getTotalHits() { return totalHits; }
    public void setTotalHits(int totalHits) { this.totalHits = totalHits; }

    public int getTotalMisses() { return totalMisses; }
    public void setTotalMisses(int totalMisses) { this.totalMisses = totalMisses; }

    public BigDecimal getAvgLatencyMs() { return avgLatencyMs; }
    public void setAvgLatencyMs(BigDecimal avgLatencyMs) { this.avgLatencyMs = avgLatencyMs; }
}
