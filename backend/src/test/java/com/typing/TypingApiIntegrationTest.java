package com.typing;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class TypingApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.supabase.jwt-secret}")
    private String jwtSecret;

    @Test
    void provisionsSupabaseIdentityAndCompletesSettingsResultsAndLeaderboardFlow() throws Exception {
        UUID userId = testUserId(1);
        String token = createSupabaseToken(userId, "speed@example.com", Map.of("user_name", "speedtyper"));

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.id").value(userId.toString()))
                .andExpect(jsonPath("$.user.username").value("speedtyper"))
                .andExpect(jsonPath("$.user.email").value("speed@example.com"))
                .andExpect(jsonPath("$.settings.theme").value("obsidian_mint"))
                .andExpect(jsonPath("$.token").doesNotExist());

        String updateSettingsPayload = """
                {
                  "theme": "dracula",
                  "customThemeJson": null,
                  "fontFamily": "Fira Code",
                  "fontSize": 26,
                  "caretStyle": "block",
                  "smoothCaret": true,
                  "soundProfile": "mechanical",
                  "showLiveWpm": true,
                  "blindMode": false
                }
                """;
        mockMvc.perform(put("/api/settings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateSettingsPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.theme").value("dracula"))
                .andExpect(jsonPath("$.fontSize").value(26));
        mockMvc.perform(get("/api/settings").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.theme").value("dracula"));

        String resultPayload = """
                {
                  "mode": "time",
                  "modeConfig": "15",
                  "language": "english",
                  "punctuation": false,
                  "numbers": false,
                  "wpm": 112.50,
                  "rawWpm": 118.00,
                  "accuracy": 97.40,
                  "consistency": 88.50,
                  "charCorrect": 140,
                  "charIncorrect": 3,
                  "charExtra": 0,
                  "charMissed": 0,
                  "durationSeconds": 15,
                  "wpmTimeline": [{"second": 1, "wpm": 100, "rawWpm": 100, "errors": 0}],
                  "keyStats": [{"keyChar": "e", "hits": 20, "misses": 1, "avgLatencyMs": 85.5}]
                }
                """;
        mockMvc.perform(post("/api/results")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(resultPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.isNewPersonalBest").value(true))
                .andExpect(jsonPath("$.result.wpm").value(112.50));

        String lowerResultPayload = resultPayload.replace("\"wpm\": 112.50", "\"wpm\": 100.00");
        mockMvc.perform(post("/api/results")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(lowerResultPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.isNewPersonalBest").value(false))
                .andExpect(jsonPath("$.previousBestWpm").value(112.50));

        String fasterResultPayload = resultPayload.replace("\"wpm\": 112.50", "\"wpm\": 130.00");
        mockMvc.perform(post("/api/results")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(fasterResultPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.isNewPersonalBest").value(true))
                .andExpect(jsonPath("$.previousBestWpm").value(112.50));

        mockMvc.perform(get("/api/results/stats").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTests").value(3))
                .andExpect(jsonPath("$.personalBests[0].wpm").value(130.00));

        mockMvc.perform(get("/api/leaderboard")
                        .param("mode", "time")
                        .param("modeConfig", "15")
                        .param("language", "english"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries[0].username").value("speedtyper"))
                .andExpect(jsonPath("$.entries[0].wpm").value(130.00))
                .andExpect(jsonPath("$.entries[0].email").doesNotExist())
                .andExpect(jsonPath("$.entries[0].id").doesNotExist());
    }

    @Test
    void settingsRequestAlsoProvisionsNewSupabaseIdentity() throws Exception {
        String token = createSupabaseToken(
                testUserId(2), "settings@example.com", Map.of("name", "Settings Typer"));

        mockMvc.perform(get("/api/settings").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.theme").value("obsidian_mint"))
                .andExpect(jsonPath("$.fontFamily").value("JetBrains Mono"));
    }

    @Test
    void resolvesUsernameCollisionsWithUniqueSuffixes() throws Exception {
        String metadataName = "Same Username";
        String firstToken = createSupabaseToken(
                testUserId(3), "collision-one@example.com", Map.of("user_name", metadataName));
        String secondToken = createSupabaseToken(
                testUserId(4), "collision-two@example.com", Map.of("user_name", metadataName));

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + firstToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("same_username"));
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("same_username_1"));
    }

    @Test
    void rejectsInvalidSupabaseJwtAndInvalidScore() throws Exception {
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer invalid"))
                .andExpect(status().isUnauthorized());

        String wrongAudienceToken = createSupabaseToken(
                testUserId(5), "wrong-audience@example.com", Map.of(), "anon");
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + wrongAudienceToken))
                .andExpect(status().isUnauthorized());

        String validToken = createSupabaseToken(testUserId(6), "tampered@example.com", Map.of());
        String[] parts = validToken.split("\\.");
        String alteredSignature = (parts[2].startsWith("A") ? "B" : "A") + parts[2].substring(1);
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + parts[0] + "." + parts[1] + "." + alteredSignature))
                .andExpect(status().isUnauthorized());

        String token = createSupabaseToken(testUserId(7), "invalid-score@example.com", Map.of());
        mockMvc.perform(post("/api/results")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "mode": "time", "modeConfig": "15", "language": "english",
                                  "punctuation": false, "numbers": false, "wpm": 20, "rawWpm": 20,
                                  "accuracy": 90, "consistency": 80, "charCorrect": 10,
                                  "charIncorrect": 0, "charExtra": 0, "charMissed": 0,
                                  "durationSeconds": 0, "wpmTimeline": [], "keyStats": []
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    private String createSupabaseToken(UUID userId, String email, Map<String, String> metadata) throws Exception {
        return createSupabaseToken(userId, email, metadata, "authenticated");
    }

    private String createSupabaseToken(
            UUID userId, String email, Map<String, String> metadata, String audience) throws Exception {
        String header = base64Url(objectMapper.writeValueAsBytes(Map.of("alg", "HS256", "typ", "JWT")));
        String claims = base64Url(objectMapper.writeValueAsBytes(Map.of(
                "iss", "https://test-project.supabase.co/auth/v1",
                "aud", audience,
                "sub", userId.toString(),
                "email", email,
                "user_metadata", metadata,
                "iat", 1_700_000_000L,
                "exp", 4_102_444_800L)));
        String signingInput = header + "." + claims;
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return signingInput + "." + base64Url(mac.doFinal(signingInput.getBytes(StandardCharsets.US_ASCII)));
    }

    private String base64Url(byte[] value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value);
    }

    private UUID testUserId(int suffix) {
        return UUID.fromString("00000000-0000-0000-0000-%012d".formatted(suffix));
    }
}
