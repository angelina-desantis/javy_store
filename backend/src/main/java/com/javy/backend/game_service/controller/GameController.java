package com.javy.backend.game_service.controller;

import com.javy.backend.game_service.dto.GameSearchResponse;
import com.javy.backend.game_service.service.GameService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * Provides endpoints for browsing the full library of games imported from IGDB.
 */
@RestController
@RequestMapping("/api/games")
@Tag(
        name = "Games Management",
        description = "Endpoints for managing the full library of games in the database."
)
public class GameController {

    private final GameService service;

    /**
     * Creates a GameController with its required service.
     *
     * @param service service responsible for game operations
     */
    public GameController(GameService service) {
        this.service = service;
    }

    /**
     * Filters games using optional search criteria.
     *<p>
     * With no criteria, all games are returned in alphabetical order by name.
     *
     * @param name optional game name search term (partial match)
     * @param genre optional genre name
     * @param platform optional platform name
     * @param theme optional theme name
     * @param releasedAfter optional earliest first release date, inclusive (yyyy-MM-dd)
     * @param releasedBefore optional latest first release date, inclusive (yyyy-MM-dd)
     * @param minPopularity optional minimum popularity score
     * @param pageable pagination and sorting information
     * @return a paginated response of matching games
     */
    @GetMapping("/filter")
    @Operation(
            summary = "Filter games",
            description = "Filters games by name, genre, platform, theme, release date range, and minimum popularity. "
                    + "All filters are optional; results are sorted by name by default."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Game filter completed successfully. Returns an empty page if nothing matches."),
            @ApiResponse(responseCode = "400", description = "Invalid filter parameters.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<GameSearchResponse>>> filter(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String theme,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate releasedAfter,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate releasedBefore,
            @RequestParam(required = false) Double minPopularity,
            @ParameterObject
            @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC)
            Pageable pageable
    ) {
        return ResponseEntity.ok(
                ApiResult.success(
                        "Game filter completed successfully.",
                        service.filter(
                                name,
                                genre,
                                platform,
                                theme,
                                releasedAfter,
                                releasedBefore,
                                minPopularity,
                                pageable
                        )
                )
        );
    }

}
