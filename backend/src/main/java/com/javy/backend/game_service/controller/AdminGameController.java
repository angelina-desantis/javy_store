package com.javy.backend.game_service.controller;

import com.javy.backend.game_service.dto.GameSearchResponse;
import com.javy.backend.game_service.service.GameService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin-only endpoints for browsing the game library when managing the catalog.
 */
@RestController
@RequestMapping("/api/admin/games")
@Tag(
        name = "Admin Game Library",
        description = "Endpoints that help admins choose games from the library to add to the catalog."
)
@SecurityRequirement(name = "bearerAuth")
public class AdminGameController {

    private final GameService service;

    /**
     * Creates an AdminGameController with its required service.
     *
     * @param service service responsible for game operations
     */
    public AdminGameController(GameService service) {
        this.service = service;
    }

    /**
     * Lists games that are not in the catalog yet, so an admin can pick one to add.
     *
     * @param name optional game name search term (partial match)
     * @param pageable page number and size; results are always sorted by name
     * @return a paginated response of games not in the catalog
     */
    @GetMapping("/not-in-catalog")
    @Operation(
            summary = "List games not in the catalog",
            description = "Lists games from the library that do not have a catalog entry yet, sorted by name. "
                    + "Optionally filters by a partial name match."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Games successfully retrieved. Returns an empty page if nothing matches."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<GameSearchResponse>>> getGamesNotInCatalog(
            @RequestParam(required = false) String name,
            @ParameterObject
            @PageableDefault(size = 20)
            Pageable pageable
    ) {
        return ResponseEntity.ok(
                ApiResult.success(
                        "Games not in the catalog successfully retrieved.",
                        service.findNotInCatalog(name, pageable)
                )
        );
    }
}
