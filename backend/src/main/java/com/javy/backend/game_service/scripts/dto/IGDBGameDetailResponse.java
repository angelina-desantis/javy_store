package com.javy.backend.game_service.scripts.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record IGDBGameDetailResponse(
        Integer id,
        List<IGDBImageResponse> screenshots,

        @JsonProperty("similar_games")
        List<IGDBSimilarGameResponse> similarGames
) {
}