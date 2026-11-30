package com.javy.backend.catalog_service.controller;

import com.javy.backend.catalog_service.dto.response.CatalogSearchResponse;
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
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Provides public endpoints for browsing and filtering catalog products.
 * <p>
 * All catalog entries are exposed, including inactive and out-of-stock
 * products, so customers can see their availability status.
 */
@RestController
@RequestMapping("/api/catalog")
@Tag(
        name = "Catalog",
        description = "Public endpoints for browsing and filtering catalog products."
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
     * Retrieves all catalog products.
     * <p>
     * Includes inactive and out-of-stock products.
     *
     * @param pageable pagination and sorting information
     * @return a paginated response of catalog products
     */
    @GetMapping
    @Operation(
            summary = "Browse catalog products",
            description = "Retrieves all catalog products, including inactive and out-of-stock products."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog products retrieved successfully.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<CatalogSearchResponse>>> browseCatalog(
            @ParameterObject Pageable pageable
    ) {
        Page<CatalogSearchResponse> response =
                catalogService.filterCatalog(
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        pageable
                );

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog products retrieved successfully.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Filters catalog products using optional search criteria.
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
     * @return a paginated response of matching catalog products
     */
    @GetMapping("/filter")
    @Operation(
            summary = "Filter catalog products",
            description = "Filters catalog products by game name, price, quantity, genre, platform, and theme."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog filter completed successfully."),
            @ApiResponse(responseCode = "400", description = "Invalid filter parameters.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<CatalogSearchResponse>>> filterCatalog(
            @RequestParam(required = false) String gameName,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minQuantity,
            @RequestParam(required = false) Integer maxQuantity,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String theme,
            @ParameterObject Pageable pageable
    ) {
        Page<CatalogSearchResponse> response =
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
     * Retrieves a catalog product by its identifier.
     * <p>
     * Includes inactive and out-of-stock products.
     *
     * @param catalogId identifier of the catalog entry
     * @return the requested catalog product
     */
    @GetMapping("/{catalogId}")
    @Operation(
            summary = "Get a catalog product",
            description = "Retrieves a catalog product by its identifier, regardless of active status or available quantity."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Product retrieved successfully."),
            @ApiResponse(responseCode = "404", description = "Catalog product not found.")
    })
    public ResponseEntity<ApiResult<CatalogSearchResponse>> getProduct(
            @PathVariable UUID catalogId
    ) {
        CatalogSearchResponse response = catalogService.getCatalogProduct(catalogId);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog product retrieved successfully.",
                        response
                )
        );
    }
}