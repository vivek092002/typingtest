package com.typing.repository;

import com.typing.entity.KeyAnalytics;
import com.typing.entity.KeyAnalyticsId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface KeyAnalyticsRepository extends JpaRepository<KeyAnalytics, KeyAnalyticsId> {
    List<KeyAnalytics> findByIdUserIdOrderByTotalMissesDesc(UUID userId);
}
