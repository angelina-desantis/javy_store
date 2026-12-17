
package com.javy.backend.catalog_service.controller;

import com.javy.backend.catalog_service.dto.response.CatalogDetailResponse;
import com.javy.backend.catalog_service.dto.response.CatalogFilterOptionsResponse;
import com.javy.backend.catalog_service.dto.response.CatalogResponse;
import com.javy.backend.catalog_service.service.CatalogService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Provides public endpoints for browsing and retrieving catalog products.
 */
@RestController
@RequestMapping("/api/catalog")
@Tag(
        name = "Catalog",
        description = "Public endpoints for browsing and retrieving catalog products."
)
public class CatalogController {

    private final CatalogService catalogService;

    /**
     * Creates a CatalogController with its required service.
     *
     * @param catalogService service responsible for catalog operations
     */
    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    /**
     * Filters active catalog products using optional search criteria.
     *<p>
     * Inactive products are excluded from customer-facing results.
     *
     * @param gameName optional game name search term
     * @param minPrice optional minimum product price
     * @param maxPrice optional maximum product price
     * @param minQuantity optional minimum inventory quantity
     * @param maxQuantity optional maximum inventory quantity
     * @param genre optional genre name
     * @param platform optional platform name
     * @param theme optional theme name
     * @param pageable pagination and sorting information
     * @return a paginated response of matching active catalog products
     */
    @GetMapping("/filter")
    @Operation(
            summary = "Filter catalog products",
            description = "Filters active catalog products by game name, price, quantity, genre, platform, and theme. Inactive products are excluded."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog filter completed successfully."),
            @ApiResponse(responseCode = "400", description = "Invalid filter parameters.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<CatalogResponse>>> filterCatalog(
            @RequestParam(required = false) String gameName,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minQuantity,
            @RequestParam(required = false) Integer maxQuantity,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String theme,
            @ParameterObject
            @PageableDefault(size = 20, sort = "game.name", direction = Sort.Direction.ASC)
            Pageable pageable
    ) {
        Page<CatalogResponse> response =
                catalogService.filterCatalog(
                        gameName,
                        minPrice,
                        maxPrice,
                        minQuantity,
                        maxQuantity,
                        genre,
                        platform,
                        theme,
                        pageable
                );

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog filter completed successfully.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Lists the values the catalog can be filtered by: the genres, platforms and themes
     * of active products, and the lowest and highest active price.
     *
     * @return the catalog's filter options
     */
    @GetMapping("/filter-options")
    @Operation(
            summary = "Get catalog filter options",
            description = "Lists the genres, platforms and themes used by active catalog products, and their price range. "
                    + "Use these names for the genre, platform and theme filters, which must match exactly."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog filter options retrieved successfully.")
    })
    public ResponseEntity<ApiResult<CatalogFilterOptionsResponse>> getFilterOptions() {
        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog filter options retrieved successfully.",
                        catalogService.getFilterOptions()
                )
        );
    }

    /**
     * Retrieves a detailed catalog product by its identifier.
     * Includes supplementary screenshots and similar-game metadata.
     *
     * @param catalogId identifier of the catalog entry
     * @return the detailed catalog product
     */
    @GetMapping("/{catalogId}")
    @Operation(
            summary = "Get catalog product details",
            description = "Retrieves detailed product information, including screenshots and similar games from IGDB."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Product details retrieved successfully."),
            @ApiResponse(responseCode = "404", description = "Catalog product not found.")
    })
    public ResponseEntity<ApiResult<CatalogDetailResponse>> getProduct(
            @PathVariable UUID catalogId
    ) {
        CatalogDetailResponse response =
                catalogService.getCatalogProduct(catalogId);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog product details retrieved successfully.",
                        response
                )
        );
    }
}