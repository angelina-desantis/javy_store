package com.javy.backend.user_service.controller;

import com.javy.backend.shared.dto.ApiResult;

import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import com.javy.backend.user_service.dto.response.ShippingAddressResponse;

import com.javy.backend.user_service.service.ShippingAddressService;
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
@RequestMapping("/api/shipping-addresses")
@Tag(
        name = "Shipping Address Management",
        description = "Endpoints for managing authenticated users' shipping addresses."
)
@SecurityRequirement(name = "bearerAuth")
public class ShippingAddressController {

    private final ShippingAddressService shippingAddressService;
    private final UserService userService;

    public ShippingAddressController(
            ShippingAddressService shippingAddressService,
            UserService userService
    ) {
        this.shippingAddressService = shippingAddressService;
        this.userService = userService;
    }

    /**
     * Retrieves all shipping addresses belonging to the authenticated user.
     */
    @GetMapping
    @Operation(
            summary = "Get shipping addresses",
            description = "Retrieves all saved shipping addresses belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping addresses successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT.")
    })
    public ResponseEntity<ApiResult<List<ShippingAddressResponse>>> getAddresses(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        List<ShippingAddressResponse> response =
                shippingAddressService.getAddresses(userId);

        return ResponseEntity.ok(
                ApiResult.success("Shipping addresses successfully retrieved.", response)
        );
    }

    /**
     * Retrieves a specific shipping address.
     */
    @GetMapping("/{addressId}")
    @Operation(
            summary = "Get a shipping address",
            description = "Retrieves a specific shipping address belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping address successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Shipping address not found.")
    })
    public ResponseEntity<ApiResult<ShippingAddressResponse>> getAddress(
            @PathVariable UUID addressId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        ShippingAddressResponse response =
                shippingAddressService.getAddress(userId, addressId);

        return ResponseEntity.ok(
                ApiResult.success("Shipping address successfully retrieved.", response)
        );
    }

    /**
     * Creates a shipping address for the authenticated user.
     */
    @PostMapping
    @Operation(
            summary = "Add a shipping address",
            description = "Adds a shipping address to the authenticated user's account. A user may save up to three shipping addresses."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Shipping address successfully created."),
            @ApiResponse(responseCode = "400", description = "Invalid address information or maximum address limit reached."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "409", description = "This shipping address is already saved.")
    })
    public ResponseEntity<ApiResult<ShippingAddressResponse>> addAddress(
            @Valid @RequestBody ShippingAddressRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        ShippingAddressResponse response =
                shippingAddressService.addAddress(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success("Shipping address successfully created.", response)
        );
    }

    /**
     * Updates a shipping address belonging to the authenticated user.
     */
    @PutMapping("/{addressId}")
    @Operation(
            summary = "Update a shipping address",
            description = "Updates an existing shipping address belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping address successfully updated."),
            @ApiResponse(responseCode = "400", description = "Invalid address information."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Shipping address not found."),
            @ApiResponse(responseCode = "409", description = "This shipping address is already saved.")
    })
    public ResponseEntity<ApiResult<ShippingAddressResponse>> updateAddress(
            @PathVariable UUID addressId,
            @Valid @RequestBody ShippingAddressRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        ShippingAddressResponse response =
                shippingAddressService.updateAddress(userId, addressId, request);

        return ResponseEntity.ok(
                ApiResult.success("Shipping address successfully updated.", response)
        );
    }

    /**
     * Deletes a shipping address belonging to the authenticated user.
     */
    @DeleteMapping("/{addressId}")
    @Operation(
            summary = "Delete a shipping address",
            description = "Deletes a saved shipping address belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping address successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "404", description = "Shipping address not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteAddress(
            @PathVariable UUID addressId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        UUID userId = userService.getUserId(userDetails.getUsername());

        shippingAddressService.deleteAddress(userId, addressId);

        return ResponseEntity.ok(
                ApiResult.success("Shipping address successfully deleted.", null)
        );
    }
}