package com.javy.backend.user_service.controller;

import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;

import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import com.javy.backend.user_service.dto.request.UpdateProfileRequest;
import com.javy.backend.user_service.dto.response.BillingAddressResponse;
import com.javy.backend.user_service.dto.response.CardResponse;
import com.javy.backend.user_service.dto.response.ShippingAddressResponse;
import com.javy.backend.user_service.dto.response.UserResponse;

import com.javy.backend.user_service.service.BillingAddressService;
import com.javy.backend.user_service.service.CardService;
import com.javy.backend.user_service.service.ShippingAddressService;
import com.javy.backend.user_service.service.UserService;

import jakarta.validation.Valid;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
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

/**
 * Lets admins view users and update a customer's account: their profile, cards and addresses.
 * The customer's purchase history is in the order controller.
 */
@RestController
@RequestMapping("/api/users/admin")
@Tag(
        name = "Admin Customer Management",
        description = "Endpoints for admins to view users and update a customer's profile, cards and addresses."
)
@SecurityRequirement(name = "bearerAuth")
public class AdminCustomerController {

    private final UserService userService;
    private final CardService cardService;
    private final ShippingAddressService shippingAddressService;
    private final BillingAddressService billingAddressService;

    public AdminCustomerController(
            UserService userService,
            CardService cardService,
            ShippingAddressService shippingAddressService,
            BillingAddressService billingAddressService
    ) {
        this.userService = userService;
        this.cardService = cardService;
        this.shippingAddressService = shippingAddressService;
        this.billingAddressService = billingAddressService;
    }

    /**
     * Retrieves all users except the admin making the request, sorted by name. Admin only.
     *
     * @param userDetails the authenticated admin's details
     * @param pageable the page number and size
     * @return a page of users
     */
    @GetMapping
    @Operation(
            summary = "List all users (admin)",
            description = "Retrieves all users except the admin making the request, sorted by last name, then first name."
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
     * Retrieves a user's profile by their id. Admin only.
     *
     * @param userId the user's id
     * @return the user's profile
     */
    @GetMapping("/{userId}")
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

    /**
     * Updates a customer's name.
     */
    @PutMapping("/{userId}")
    @Operation(
            summary = "Update a customer's profile (admin)",
            description = "Updates a customer's first and last name. Only fields that are sent are updated."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Customer profile successfully updated."),
            @ApiResponse(responseCode = "400", description = "Invalid profile update request."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found.")
    })
    public ResponseEntity<ApiResult<UserResponse>> updateProfile(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        UserResponse response = userService.updateCustomerProfile(userId, request);

        return ResponseEntity.ok(
                ApiResult.success("Customer profile successfully updated.", response)
        );
    }

    /**
     * Retrieves a customer's saved cards.
     */
    @GetMapping("/{userId}/cards")
    @Operation(
            summary = "Get a customer's cards (admin)",
            description = "Retrieves all cards saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Cards successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found.")
    })
    public ResponseEntity<ApiResult<List<CardResponse>>> getCards(@PathVariable UUID userId) {
        userService.requireCustomer(userId);

        return ResponseEntity.ok(
                ApiResult.success("Cards successfully retrieved.", cardService.getCards(userId))
        );
    }

    /**
     * Adds a card to a customer's account.
     */
    @PostMapping("/{userId}/cards")
    @Operation(
            summary = "Add a card for a customer (admin)",
            description = "Adds a card to a customer's account. Cards can't be edited, so to change one, add the new card and delete the old one."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Card successfully added."),
            @ApiResponse(responseCode = "400", description = "Invalid card information or maximum card limit reached."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found."),
            @ApiResponse(responseCode = "409", description = "This card is already saved.")
    })
    public ResponseEntity<ApiResult<CardResponse>> addCard(
            @PathVariable UUID userId,
            @Valid @RequestBody CardRequest request
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success("Card successfully added.", cardService.addCard(userId, request))
        );
    }

    /**
     * Deletes a card from a customer's account.
     */
    @DeleteMapping("/{userId}/cards/{cardId}")
    @Operation(
            summary = "Delete a customer's card (admin)",
            description = "Deletes a card saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Card successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer or card not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteCard(
            @PathVariable UUID userId,
            @PathVariable UUID cardId
    ) {
        userService.requireCustomer(userId);
        cardService.deleteCard(userId, cardId);

        return ResponseEntity.ok(
                ApiResult.success("Card successfully deleted.", null)
        );
    }

    /**
     * Retrieves a customer's shipping addresses.
     */
    @GetMapping("/{userId}/shipping-addresses")
    @Operation(
            summary = "Get a customer's shipping addresses (admin)",
            description = "Retrieves all shipping addresses saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping addresses successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found.")
    })
    public ResponseEntity<ApiResult<List<ShippingAddressResponse>>> getShippingAddresses(
            @PathVariable UUID userId
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.ok(
                ApiResult.success("Shipping addresses successfully retrieved.",
                        shippingAddressService.getAddresses(userId))
        );
    }

    /**
     * Adds a shipping address to a customer's account.
     */
    @PostMapping("/{userId}/shipping-addresses")
    @Operation(
            summary = "Add a shipping address for a customer (admin)",
            description = "Adds a shipping address to a customer's account. A customer can have up to three."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Shipping address successfully created."),
            @ApiResponse(responseCode = "400", description = "Invalid address information or maximum address limit reached."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found."),
            @ApiResponse(responseCode = "409", description = "This shipping address is already saved.")
    })
    public ResponseEntity<ApiResult<ShippingAddressResponse>> addShippingAddress(
            @PathVariable UUID userId,
            @Valid @RequestBody ShippingAddressRequest request
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success("Shipping address successfully created.",
                        shippingAddressService.addAddress(userId, request))
        );
    }

    /**
     * Updates one of a customer's shipping addresses.
     */
    @PutMapping("/{userId}/shipping-addresses/{addressId}")
    @Operation(
            summary = "Update a customer's shipping address (admin)",
            description = "Updates a shipping address saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping address successfully updated."),
            @ApiResponse(responseCode = "400", description = "Invalid address information."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer or shipping address not found."),
            @ApiResponse(responseCode = "409", description = "This shipping address is already saved.")
    })
    public ResponseEntity<ApiResult<ShippingAddressResponse>> updateShippingAddress(
            @PathVariable UUID userId,
            @PathVariable UUID addressId,
            @Valid @RequestBody ShippingAddressRequest request
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.ok(
                ApiResult.success("Shipping address successfully updated.",
                        shippingAddressService.updateAddress(userId, addressId, request))
        );
    }

    /**
     * Deletes one of a customer's shipping addresses.
     */
    @DeleteMapping("/{userId}/shipping-addresses/{addressId}")
    @Operation(
            summary = "Delete a customer's shipping address (admin)",
            description = "Deletes a shipping address saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Shipping address successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer or shipping address not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteShippingAddress(
            @PathVariable UUID userId,
            @PathVariable UUID addressId
    ) {
        userService.requireCustomer(userId);
        shippingAddressService.deleteAddress(userId, addressId);

        return ResponseEntity.ok(
                ApiResult.success("Shipping address successfully deleted.", null)
        );
    }

    /**
     * Retrieves a customer's billing addresses.
     */
    @GetMapping("/{userId}/billing-addresses")
    @Operation(
            summary = "Get a customer's billing addresses (admin)",
            description = "Retrieves all billing addresses saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing addresses successfully retrieved."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found.")
    })
    public ResponseEntity<ApiResult<List<BillingAddressResponse>>> getBillingAddresses(
            @PathVariable UUID userId
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.ok(
                ApiResult.success("Billing addresses successfully retrieved.",
                        billingAddressService.getAddresses(userId))
        );
    }

    /**
     * Adds a billing address to a customer's account.
     */
    @PostMapping("/{userId}/billing-addresses")
    @Operation(
            summary = "Add a billing address for a customer (admin)",
            description = "Adds a billing address to a customer's account. A customer can have up to three."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Billing address successfully created."),
            @ApiResponse(responseCode = "400", description = "Invalid address information or maximum address limit reached."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer not found."),
            @ApiResponse(responseCode = "409", description = "This billing address is already saved.")
    })
    public ResponseEntity<ApiResult<BillingAddressResponse>> addBillingAddress(
            @PathVariable UUID userId,
            @Valid @RequestBody BillingAddressRequest request
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success("Billing address successfully created.",
                        billingAddressService.addAddress(userId, request))
        );
    }

    /**
     * Updates one of a customer's billing addresses.
     */
    @PutMapping("/{userId}/billing-addresses/{addressId}")
    @Operation(
            summary = "Update a customer's billing address (admin)",
            description = "Updates a billing address saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing address successfully updated."),
            @ApiResponse(responseCode = "400", description = "Invalid address information."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer or billing address not found."),
            @ApiResponse(responseCode = "409", description = "This billing address is already saved.")
    })
    public ResponseEntity<ApiResult<BillingAddressResponse>> updateBillingAddress(
            @PathVariable UUID userId,
            @PathVariable UUID addressId,
            @Valid @RequestBody BillingAddressRequest request
    ) {
        userService.requireCustomer(userId);

        return ResponseEntity.ok(
                ApiResult.success("Billing address successfully updated.",
                        billingAddressService.updateAddress(userId, addressId, request))
        );
    }

    /**
     * Deletes one of a customer's billing addresses.
     */
    @DeleteMapping("/{userId}/billing-addresses/{addressId}")
    @Operation(
            summary = "Delete a customer's billing address (admin)",
            description = "Deletes a billing address saved on a customer's account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Billing address successfully deleted."),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, expired, or revoked JWT."),
            @ApiResponse(responseCode = "403", description = "Administrative access required."),
            @ApiResponse(responseCode = "404", description = "Customer or billing address not found.")
    })
    public ResponseEntity<ApiResult<Void>> deleteBillingAddress(
            @PathVariable UUID userId,
            @PathVariable UUID addressId
    ) {
        userService.requireCustomer(userId);
        billingAddressService.deleteAddress(userId, addressId);

        return ResponseEntity.ok(
                ApiResult.success("Billing address successfully deleted.", null)
        );
    }
}
