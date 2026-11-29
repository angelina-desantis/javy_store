package com.javy.backend.wishlist_service.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.wishlist_service.dto.request.AddWishlistItemRequest;
import com.javy.backend.wishlist_service.dto.response.WishlistItemResponse;
import com.javy.backend.wishlist_service.dto.response.WishlistResponse;
import com.javy.backend.wishlist_service.service.WishlistService;

import jakarta.validation.Valid;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

@RestController
@RequestMapping("/api/wishlists")
@Tag(
        name = "Wishlist Management",
        description = "Endpoints for managing authenticated users' wishlists and saved catalog items."
)
@SecurityRequirement(name = "bearerAuth")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    /**
     * Creates a wishlist for the authenticated user.
     */
    @PostMapping
    @Operation(
            summary = "Create wishlist",
            description = "Creates a wishlist for the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Wishlist successfully created."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "User not found."),
            @ApiResponse(responseCode = "409", description = "User already has a wishlist.")
    })
    public ResponseEntity<ApiResult<WishlistResponse>> createWishlist(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        WishlistResponse response = wishlistService.createWishlist(
                userDetails.getUsername()
        );

        return ResponseEntity.status(201).body(
                ApiResult.success("Wishlist successfully created.", response)
        );
    }

    /**
     * Retrieves the authenticated user's wishlist.
     */
    @GetMapping("/me")
    @Operation(
            summary = "Get my wishlist",
            description = "Retrieves the authenticated user's wishlist and all its items."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "User or wishlist not found.")
    })
    public ResponseEntity<ApiResult<WishlistResponse>> getMyWishlist(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        WishlistResponse response = wishlistService.getMyWishlist(
                userDetails.getUsername()
        );

        return ResponseEntity.ok(
                ApiResult.success("Wishlist successfully retrieved.", response)
        );
    }

    /**
     * Retrieves an item from the authenticated user's wishlist by catalog ID.
     */
    @GetMapping("/items/{catalogId}")
    @Operation(
            summary = "Get wishlist item by catalog ID",
            description = "Retrieves a specific catalog item from the authenticated user's wishlist."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist item successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "Wishlist item not found.")
    })
    public ResponseEntity<ApiResult<WishlistItemResponse>> getByCatalogId(
            @PathVariable UUID catalogId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        WishlistItemResponse response = wishlistService.getByCatalogId(
                userDetails.getUsername(),
                catalogId
        );

        return ResponseEntity.ok(
                ApiResult.success("Wishlist item successfully retrieved.", response)
        );
    }

    /**
     * Updates the authenticated user's wishlist.
     */
    @PutMapping
    @Operation(
            summary = "Update wishlist",
            description = "Updates the last modified timestamp of the authenticated user's wishlist."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist successfully updated."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "Wishlist not found.")
    })
    public ResponseEntity<ApiResult<WishlistResponse>> updateWishlist(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        WishlistResponse response = wishlistService.updateWishlist(
                userDetails.getUsername()
        );

        return ResponseEntity.ok(
                ApiResult.success("Wishlist successfully updated.", response)
        );
    }

    /**
     * Adds an item to the authenticated user's wishlist.
     */
    @PostMapping("/items")
    @Operation(
            summary = "Add wishlist item",
            description = "Adds a catalog item to the authenticated user's wishlist."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Wishlist item successfully added."),
            @ApiResponse(responseCode = "400", description = "Invalid request."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "User or wishlist not found."),
            @ApiResponse(responseCode = "409", description = "Item already exists in wishlist.")
    })
    public ResponseEntity<ApiResult<WishlistItemResponse>> addWishlistItem(
            @Valid @RequestBody AddWishlistItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        WishlistItemResponse response = wishlistService.addWishlistItem(
                userDetails.getUsername(),
                request
        );

        return ResponseEntity.status(201).body(
                ApiResult.success("Wishlist item successfully added.", response)
        );
    }

    /**
     * Removes an item from the authenticated user's wishlist.
     */
    @DeleteMapping("/items/{catalogId}")
    @Operation(
            summary = "Remove wishlist item",
            description = "Removes a catalog item from the authenticated user's wishlist."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist item successfully removed."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "Wishlist item not found.")
    })
    public ResponseEntity<ApiResult<Void>> removeWishlistItem(
            @PathVariable UUID catalogId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        wishlistService.removeWishlistItem(
                userDetails.getUsername(),
                catalogId
        );

        return ResponseEntity.ok(
                ApiResult.success("Wishlist item successfully removed.", null)
        );
    }

    /**
     * Deletes the authenticated user's wishlist.
     */
    @DeleteMapping
    @Operation(
            summary = "Delete wishlist",
            description = "Deletes the authenticated user's wishlist and all its items."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT."),
            @ApiResponse(responseCode = "404", description = "Wishlist not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteWishlist(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        wishlistService.deleteWishlist(userDetails.getUsername());

        return ResponseEntity.ok(
                ApiResult.success("Wishlist successfully deleted.", null)
        );
    }
}