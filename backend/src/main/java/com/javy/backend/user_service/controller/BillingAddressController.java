package com.javy.backend.user_service.controller;

import com.javy.backend.shared.dto.ApiResult;

import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.response.BillingAddressResponse;

import com.javy.backend.user_service.service.BillingAddressService;
import com.javy.backend.user_service.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/billing-addresses")
@Tag(
        name = "Billing Address Management",
        description = "Endpoints for managing authenticated users' billing addresses."
)
@SecurityRequirement(name = "bearerAuth")
public class BillingAddressController {

    private final BillingAddressService billingAddressService;
    private final UserService userService;

    public BillingAddressController(
            BillingAddressService billingAddressService,
            UserService userService
    ) {
        this.billingAddressService = billingAddressService;
        this.userService = userService;
    }

    /**
     * Retrieves all billing addresses belonging to the authenticated user.
     */
    @GetMapping
    @Operation(
            summary = "Get billing addresses",
            description = "Retrieves all saved billing addresses belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing addresses successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT.")
    })
    public ResponseEntity<ApiResult<List<BillingAddressResponse>>> getAddresses(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        List<BillingAddressResponse> response =
                billingAddressService.getAddresses(userId);

        return ResponseEntity.ok(
                ApiResult.success("Billing addresses successfully retrieved.", response)
        );
    }

    /**
     * Retrieves a specific billing address.
     */
    @GetMapping("/{addressId}")
    @Operation(
            summary = "Get a billing address",
            description = "Retrieves a specific billing address belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing address successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Billing address not found.")
    })
    public ResponseEntity<ApiResult<BillingAddressResponse>> getAddress(
            @PathVariable UUID addressId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        BillingAddressResponse response =
                billingAddressService.getAddress(userId, addressId);

        return ResponseEntity.ok(
                ApiResult.success("Billing address successfully retrieved.", response)
        );
    }

    /**
     * Creates a billing address for the authenticated user.
     */
    @PostMapping
    @Operation(
            summary = "Add a billing address",
            description = "Adds a billing address to the authenticated user's account. A user may save up to three billing addresses."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Billing address successfully created."),
            @ApiResponse(responseCode = "400", description = "Invalid address information or maximum address limit reached."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "409", description = "This billing address is already saved.")
    })
    public ResponseEntity<ApiResult<BillingAddressResponse>> addAddress(
            @Valid @RequestBody BillingAddressRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        BillingAddressResponse response =
                billingAddressService.addAddress(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success("Billing address successfully created.", response)
        );
    }

    /**
     * Updates a billing address belonging to the authenticated user.
     */
    @PutMapping("/{addressId}")
    @Operation(
            summary = "Update a billing address",
            description = "Updates an existing billing address belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing address successfully updated."),
            @ApiResponse(responseCode = "400", description = "Invalid address information."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Billing address not found."),
            @ApiResponse(responseCode = "409", description = "This billing address is already saved.")
    })
    public ResponseEntity<ApiResult<BillingAddressResponse>> updateAddress(
            @PathVariable UUID addressId,
            @Valid @RequestBody BillingAddressRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        BillingAddressResponse response =
                billingAddressService.updateAddress(userId, addressId, request);

        return ResponseEntity.ok(
                ApiResult.success("Billing address successfully updated.", response)
        );
    }

    /**
     * Deletes a billing address belonging to the authenticated user.
     */
    @DeleteMapping("/{addressId}")
    @Operation(
            summary = "Delete a billing address",
            description = "Deletes a saved billing address belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing address successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Billing address not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteAddress(
            @PathVariable UUID addressId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        billingAddressService.deleteAddress(userId, addressId);

        return ResponseEntity.ok(
                ApiResult.success("Billing address successfully deleted.", null)
        );
    }
}