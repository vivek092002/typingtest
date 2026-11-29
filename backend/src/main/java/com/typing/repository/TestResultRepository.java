package com.typing.repository;

import com.typing.entity.TestResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.UUID;

public interface TestResultRepository extends JpaRepository<TestResult, UUID> {
    Page<TestResult> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);
    long countByUserId(UUID userId);

    @Query("SELECT COALESCE(SUM(t.durationSeconds), 0) FROM TestResult t WHERE t.user.id = :userId")
    long sumDurationByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(AVG(t.wpm), 0) FROM TestResult t WHERE t.user.id = :userId")
    BigDecimal avgWpmByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(AVG(t.accuracy), 0) FROM TestResult t WHERE t.user.id = :userId")
    BigDecimal avgAccuracyByUserId(@Param("userId") UUID userId);
}
