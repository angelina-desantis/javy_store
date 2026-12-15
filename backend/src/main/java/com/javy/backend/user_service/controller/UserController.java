package com.javy.backend.user_service.controller;

import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;
import com.javy.backend.user_service.dto.request.UpdateProfileRequest;
import com.javy.backend.user_service.dto.response.UserResponse;

import com.javy.backend.user_service.service.UserService;
import jakarta.validation.Valid;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@Tag(
        name = "User Management",
        description = "Endpoints for managing authenticated user profiles."
)
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Retrieves the authenticated user's profile information.
     *
     * @param userDetails the authenticated user's details
     * @return a standardized response containing the user's profile
     */
    @GetMapping("/me")
    @Operation(
            summary = "Get user profile",
            description = "Retrieves the profile information of the currently authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "User profile successfully retrieved."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "User not found."
            )
    })
    public ResponseEntity<ApiResult<UserResponse>> getProfile(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UserResponse response = userService.getProfile(userDetails.getUsername());

        return ResponseEntity.ok(
                ApiResult.success("User profile successfully retrieved.", response)
        );
    }

    /**
     * Updates the authenticated user's profile information.
     *
     * @param request the profile fields to update
     * @param userDetails the authenticated user's details
     * @return a standardized response containing the updated user profile
     */
    @PutMapping("/me")
    @Operation(
            summary = "Update user profile",
            description = "Updates the authenticated user's profile information. Only non-null fields are updated."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "User profile successfully updated."
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid profile update request."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "User not found."
            )
    })
    public ResponseEntity<ApiResult<UserResponse>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UserResponse response = userService.updateProfile(
                userDetails.getUsername(),
                request
        );

        return ResponseEntity.ok(
                ApiResult.success("User profile successfully updated.", response)
        );
    }

    /**
     * Retrieves a paginated list of all users other than the requesting admin,
     * sorted by last name, then first name. Restricted to administrators.
     *
     * @param userDetails the authenticated admin's details
     * @param pageable the requested page number and size
     * @return a standardized response containing a page of users
     */
    @GetMapping("/admin")
    @Operation(
            summary = "List all users (admin)",
            description = "Retrieves a paginated list of all users except the requesting admin, sorted by last name, then first name. Only page and size are used; any sort parameter is ignored."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Users successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required.")
    })
    public ResponseEntity<ApiResult<PaginatedResponse<UserResponse>>> getAllUsers(
            @AuthenticationPrincipal UserDetails userDetails,
            @ParameterObject
            @PageableDefault(size = 20)
            Pageable pageable
    ) {
        Page<UserResponse> response = userService.getAllUsers(
                userDetails.getUsername(),
                pageable
        );

        return ResponseEntity.ok(
                ApiResult.success(
                        "Users successfully retrieved.",
                        PaginatedResponse.from(response)
                )
        );
    }

    /**
     * Retrieves a specific user's profile by their id. Restricted to administrators.
     *
     * @param userId the user's unique identifier
     * @return a standardized response containing the user's profile
     */
    @GetMapping("/admin/{userId}")
    @Operation(
            summary = "Get user by id (admin)",
            description = "Retrieves the profile information of the user with the given id."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "User not found.")
    })
    public ResponseEntity<ApiResult<UserResponse>> getUserById(
            @PathVariable UUID userId
    ) {
        UserResponse response = userService.getUserById(userId);

        return ResponseEntity.ok(
                ApiResult.success("User successfully retrieved.", response)
        );
    }

}