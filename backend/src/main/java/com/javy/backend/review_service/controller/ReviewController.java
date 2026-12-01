package com.javy.backend.review_service.controller;

import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;

import com.javy.backend.review_service.dto.request.ReviewRequest;
import com.javy.backend.review_service.dto.request.ReviewUpdateRequest;
import com.javy.backend.review_service.dto.response.ReviewResponse;
import com.javy.backend.review_service.service.ReviewService;
import com.javy.backend.user_service.service.UserService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.util.UUID;

@RestController
@RequestMapping("/api/reviews")
@Tag(
        name = "Review Management",
        description = "Endpoints for creating, retrieving, updating, and deleting catalog reviews."
)
@SecurityRequirement(name = "bearerAuth")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    public ReviewController(
            ReviewService reviewService,
            UserService userService
    ) {
        this.reviewService = reviewService;
        this.userService = userService;
    }

    /**
     * Retrieves all reviews submitted by the authenticated user.
     */
    @GetMapping("/me")
    @Operation(
            summary = "Get my reviews",
            description = "Retrieves all reviews submitted by the authenticated user, with pagination."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Reviews successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<ReviewResponse>>> getMyReviews(
            @AuthenticationPrincipal UserDetails userDetails,
            @Parameter(description = "Pagination and sorting parameters.")
            @PageableDefault(size = 10, sort = "createdAt", direction = org.springframework.data.domain.Sort.Direction.DESC)
            Pageable pageable
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        Page<ReviewResponse> response = reviewService.getMyReviews(userId, pageable);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Reviews successfully retrieved.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Retrieves reviews associated with a catalog item.
     */
    @GetMapping("/catalog/{catalogId}")
    @Operation(
            summary = "Get catalog reviews",
            description = "Retrieves paginated reviews associated with a specific catalog item."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Catalog reviews successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Catalog item not found.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<ReviewResponse>>> getCatalogReviews(
            @PathVariable UUID catalogId,
            @Parameter(description = "Pagination and sorting parameters.")
            @PageableDefault(size = 10, sort = "createdAt", direction = org.springframework.data.domain.Sort.Direction.DESC)
            Pageable pageable
    ) {

        Page<ReviewResponse> response = reviewService.getCatalogReviews(catalogId, pageable);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Catalog reviews successfully retrieved.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Creates a review for a catalog item.
     */
    @PostMapping
    @Operation(
            summary = "Create a review",
            description = "Creates a review for a catalog item on behalf of the authenticated user. Each user may submit only one review per catalog item."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Review successfully created."),
            @ApiResponse(responseCode = "400", description = "Invalid review information."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Catalog item or user not found."),
            @ApiResponse(responseCode = "409", description = "The user has already reviewed this catalog item.")
    })
    public ResponseEntity<ApiResult<ReviewResponse>> postReview(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        ReviewResponse response = reviewService.postReview(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success(
                        "Review successfully created.",
                        response
                )
        );
    }

    /**
     * Updates a review belonging to the authenticated user.
     */
    @PutMapping("/{reviewId}")
    @Operation(
            summary = "Update a review",
            description = "Updates an existing review belonging to the authenticated user. Only non-null fields are modified."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Review successfully updated."),
            @ApiResponse(responseCode = "400", description = "Invalid review information."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Review not found or does not belong to the authenticated user.")
    })
    public ResponseEntity<ApiResult<ReviewResponse>> editReview(
            @PathVariable UUID reviewId,
            @Valid @RequestBody ReviewUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        ReviewResponse response = reviewService.editReview(reviewId, userId, request);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Review successfully updated.",
                        response
                )
        );
    }

    /**
     * Deletes a review belonging to the authenticated user.
     */
    @DeleteMapping("/{reviewId}")
    @Operation(
            summary = "Delete a review",
            description = "Deletes an existing review belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Review successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Review not found or does not belong to the authenticated user.")
    })
    public ResponseEntity<ApiResult<Void>> deleteReview(
            @PathVariable UUID reviewId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        reviewService.deleteReview(reviewId, userId);

        return ResponseEntity.ok(
                ApiResult.success(
                        "Review successfully deleted.",
                        null
                )
        );
    }
}