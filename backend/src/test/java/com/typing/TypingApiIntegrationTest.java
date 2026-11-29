package com.typing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class TypingApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullAuthSettingsResultsAndLeaderboardFlow() throws Exception {
        String registerPayload = """
                {
                  "username": "speedtyper",
                  "email": "speed@example.com",
                  "password": "password123"
                }
                """;

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andExpect(jsonPath("$.user.username").value("speedtyper"))
                .andExpect(jsonPath("$.settings.theme").value("obsidian_mint"))
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String token = regJson.get("token").asText();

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

        mockMvc.perform(get("/api/results/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTests").value(1))
                .andExpect(jsonPath("$.personalBests[0].wpm").value(112.50));

        mockMvc.perform(get("/api/leaderboard")
                        .param("mode", "time")
                        .param("modeConfig", "15")
                        .param("language", "english"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries[0].username").value("speedtyper"))
                .andExpect(jsonPath("$.entries[0].wpm").value(112.50));
    }
}
