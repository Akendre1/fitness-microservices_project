package com.fitness.aiservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.repository.RecommendationRepository;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@Slf4j
@AllArgsConstructor
public class ActivityAIService {
    private final GeminiService geminiService;
    private final RecommendationRepository recommendationRepository;

    public void generateRecommendation(Activity activity) {
        try {
            String prompt = createPromptForActivity(activity);
            String aiResponse = geminiService.getRecommendations(prompt);
            log.info("RESPONSE FROM AI: {}", aiResponse);

            Recommendation recommendation = processAIResponse(activity, aiResponse);

            // Repository मध्ये सेव्ह करणे
            recommendationRepository.save(recommendation);
            log.info(">>> SUCCESS: Recommendation saved for Activity ID: {}", activity.getId());
        } catch (Exception e) {
            log.error("Error generating recommendation for activity {}: {}", activity.getId(), e.getMessage());
        }
    }

    private Recommendation processAIResponse(Activity activity, String aiResponse) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(aiResponse);

            // Gemini response structure navigation
            JsonNode textNode = rootNode.path("candidates").get(0)
                    .path("content").path("parts").get(0).path("text");

            String jsonContent = textNode.asText().replaceAll("```json", "").replaceAll("```", "").trim();
            JsonNode analysisJson = mapper.readTree(jsonContent);
            JsonNode analysisNode = analysisJson.path("analysis");

            StringBuilder fullAnalysis = new StringBuilder();
            addAnalysisSection(fullAnalysis, analysisNode, "overall", "Overall: ");
            addAnalysisSection(fullAnalysis, analysisNode, "pace", "Pace: ");
            addAnalysisSection(fullAnalysis, analysisNode, "heartRate", "Heart Rate: ");
            addAnalysisSection(fullAnalysis, analysisNode, "caloriesBurned", "Calories: ");

            return Recommendation.builder()
                    .id(activity.getId())         // महत्त्वाचे: MongoDB _id ला Activity ID सेट केले
                    .activityId(activity.getId()) // ॲक्टिव्हिटी ID मॅपिंग
                    .userId(activity.getUserId())
                    .type(activity.getType().toString())
                    .recommendation(fullAnalysis.toString().trim())
                    .improvements(extractList(analysisJson.path("improvements"), "recommendation"))
                    .suggestions(extractList(analysisJson.path("suggestions"), "description"))
                    .safety(extractSimpleList(analysisJson.path("Safety")))
                    .createdAt(LocalDateTime.now())
                    .build();

        } catch (Exception e) {
            log.error("Parsing error: {}", e.getMessage());
            return createDefaultRecommendation(activity);
        }
    }

    private List<String> extractList(JsonNode node, String field) {
        List<String> list = new ArrayList<>();
        if (node.isArray()) {
            node.forEach(i -> {
                String prefix = i.path("area").asText("").isEmpty() ? i.path("workout").asText("") : i.path("area").asText("");
                list.add(prefix + ": " + i.path(field).asText());
            });
        }
        return list;
    }

    private List<String> extractSimpleList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node.isArray()) {
            node.forEach(i -> list.add(i.asText()));
        }
        return list;
    }

    private void addAnalysisSection(StringBuilder sb, JsonNode node, String key, String prefix) {
        if (!node.path(key).isMissingNode()) {
            sb.append(prefix).append(node.path(key).asText()).append("\n\n");
        }
    }

    private Recommendation createDefaultRecommendation(Activity activity) {
        return Recommendation.builder()
                .id(activity.getId())         // इकडे पण ID सेट केला
                .activityId(activity.getId())
                .userId(activity.getUserId())
                .type(activity.getType().toString())
                .recommendation("Analysis currently unavailable. Please try again in a few moments.")
                .createdAt(LocalDateTime.now())
                .build();
    }

    private String createPromptForActivity(Activity activity) {
        return String.format(
                "Provide a fitness analysis in JSON format for the following activity: " +
                        "Type: %s, Duration: %d mins, Calories: %s. " +
                        "Include 'analysis' (overall, pace, heartRate, caloriesBurned), 'improvements', 'suggestions', and 'Safety' list.",
                activity.getType(), activity.getDuration(), activity.getCaloriesBurned()
        );
    }
}