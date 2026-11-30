package com.javy.backend.catalog_service.controller;

import com.javy.backend.catalog_service.dto.request.CreateCatalogRequest;
import com.javy.backend.catalog_service.dto.request.UpdateCatalogRequest;
import com.javy.backend.catalog_service.dto.response.CatalogResponse;
import com.javy.backend.catalog_service.service.CatalogService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Provides administrative endpoints for managing catalog inventory.
 * <p>
 * All endpoints in this controller require administrative authorization.
 */
@RestController
@RequestMapping("/api/admin/catalog")
@Validated
@Tag(
        name = "Admin Catalog Management",
        description = "Endpoints for managing catalog products and inventory."
)
@SecurityRequirement(name = "bearerAuth")
public class AdminCatalogController {

    private final CatalogService catalogService;

    /**
     * Creates an AdminCatalogController with its required service.
     *
     * @param catalogService service responsible for catalog operations
     */
    public AdminCatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    /**
     * Creates a catalog entry for an existing game.
     *
     * @param request information required to create the catalog entry
     * @return the newly created catalog entry
     */
    @PostMapping
    @Operation(
            summary = "Create a catalog product",
            description = "Creates a catalog entry for an existing game."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Catalog product created successfully."),
            @ApiResponse(responseCode = "400", description = "Invalid request."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Game not found."),
            @ApiResponse(responseCode = "409", description = "Game already exists in the catalog.")
    })
    public ResponseEntity<ApiResult<CatalogResponse>> createProduct(
            @Valid @RequestBody CreateCatalogRequest request
    ) {
        CatalogResponse response = catalogService.createProduct(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResult.success(
                        "Catalog product created successfully.",
                        response
                ));
    }

    /**
     * Retrieves all catalog inventory entries.
     *
     * @param pageable pagination and sorting information
     * @return a paginated response of catalog inventory entries
     */
    @GetMapping
    @Operation(
            summary = "Get all catalog inventory",
            description = "Retrieves all catalog products, including inactive and out-of-stock products."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Inventory retrieved successfully."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<CatalogResponse>>> getAllInventory(
            @ParameterObject Pageable pageable
    ) {
        Page<CatalogResponse> response =
                catalogService.getAllInventory(pageable);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog inventory retrieved successfully.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Filters catalog inventory using optional search criteria.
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
     * @return a paginated response of matching catalog inventory entries
     */
    @GetMapping("/filter")
    @Operation(
            summary = "Filter catalog inventory",
            description = "Filters catalog products by game name, price, quantity, genre, platform, and theme."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Inventory filter completed successfully."),
            @ApiResponse(responseCode = "400", description = "Invalid filter parameters."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<CatalogResponse>>> filterInventory(
            @RequestParam(required = false) String gameName,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) @Min(0) Integer minQuantity,
            @RequestParam(required = false) @Min(0) Integer maxQuantity,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String theme,
            @ParameterObject Pageable pageable
    ) {
        Page<CatalogResponse> response = catalogService.filterInventory(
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
                        "Catalog inventory filter completed successfully.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Retrieves a catalog entry by its identifier.
     *
     * @param catalogId identifier of the catalog entry
     * @return the requested catalog entry
     */
    @GetMapping("/{catalogId}")
    @Operation(
            summary = "Get a catalog product",
            description = "Retrieves a catalog entry by its unique identifier."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog product retrieved successfully."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Catalog product not found.")
    })
    public ResponseEntity<ApiResult<CatalogResponse>> getProduct(
            @PathVariable UUID catalogId
    ) {
        CatalogResponse response = catalogService.getProduct(catalogId);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog product retrieved successfully.",
                        response
                )
        );
    }

    /**
     * Updates an existing catalog entry.
     * <p>
     * Only fields supplied in the request are updated.
     *
     * @param catalogId identifier of the catalog entry to update
     * @param request fields to update
     * @return the updated catalog entry
     */
    @PatchMapping("/{catalogId}")
    @Operation(
            summary = "Update a catalog product",
            description = "Updates the price, quantity, and/or active status of a catalog entry."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog product updated successfully."),
            @ApiResponse(responseCode = "400", description = "Invalid request."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Catalog product not found.")
    })
    public ResponseEntity<ApiResult<CatalogResponse>> updateProduct(
            @PathVariable UUID catalogId,
            @Valid @RequestBody UpdateCatalogRequest request
    ) {
        CatalogResponse response =
                catalogService.updateProduct(catalogId, request);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog product updated successfully.",
                        response
                )
        );
    }

    /**
     * Deletes a catalog entry.
     * <p>
     * The associated game is not deleted.
     *
     * @param catalogId identifier of the catalog entry to delete
     * @return confirmation of successful deletion
     */
    @DeleteMapping("/{catalogId}")
    @Operation(
            summary = "Delete a catalog product",
            description = "Deletes a catalog entry without deleting its associated game."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog product deleted successfully."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Catalog product not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteProduct(
            @PathVariable UUID catalogId
    ) {
        catalogService.deleteProduct(catalogId);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog product deleted successfully.",
                        null
                )
        );
    }

    /**
     * Retrieves inventory entries whose quantity is at or below a threshold.
     *
     * @param threshold maximum quantity to include; defaults to 5
     * @param pageable pagination and sorting information
     * @return a paginated response of low-stock catalog entries
     */
    @GetMapping("/low-stock")
    @Operation(
            summary = "Get low-stock products",
            description = "Retrieves catalog entries with a quantity at or below the specified threshold."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Low-stock inventory retrieved successfully."),
            @ApiResponse(responseCode = "400", description = "Invalid threshold."),
            @ApiResponse(responseCode = "401", description = "Authentication required."),
            @ApiResponse(responseCode = "403", description = "Administrative access required.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<CatalogResponse>>> getLowStock(
            @RequestParam(defaultValue = "5")
            @Min(value = 0, message = "Threshold must be zero or greater.")
            Integer threshold,
            @ParameterObject Pageable pageable
    ) {
        Page<CatalogResponse> response = catalogService.getLowStock(threshold, pageable);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Low-stock inventory retrieved successfully.",
                        PaginatedResponse.from(response)
                )
        );
    }
}