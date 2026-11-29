package com.typing.repository;

import com.typing.entity.PersonalBest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PersonalBestRepository extends JpaRepository<PersonalBest, UUID> {

    Optional<PersonalBest> findByUserIdAndModeAndModeConfigAndLanguageAndPunctuationAndNumbers(
            UUID userId, String mode, String modeConfig, String language, boolean punctuation, boolean numbers);

    List<PersonalBest> findByUserIdOrderByWpmDesc(UUID userId);

    @Query("""
        SELECT pb FROM PersonalBest pb JOIN FETCH pb.user
        WHERE pb.mode = :mode AND pb.modeConfig = :modeConfig
          AND pb.language = :language AND pb.punctuation = :punctuation AND pb.numbers = :numbers
        ORDER BY pb.wpm DESC
        """)
    List<PersonalBest> findTopLeaderboard(
            @Param("mode") String mode,
            @Param("modeConfig") String modeConfig,
            @Param("language") String language,
            @Param("punctuation") boolean punctuation,
            @Param("numbers") boolean numbers,
            Pageable pageable);
}
