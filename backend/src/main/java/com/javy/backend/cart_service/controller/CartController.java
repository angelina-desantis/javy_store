package com.javy.backend.cart_service.controller;

import com.javy.backend.cart_service.dto.request.CatalogRequest;
import com.javy.backend.cart_service.dto.request.UpdateCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.service.CartService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.exceptions.UnauthorizedException;
import com.javy.backend.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * Endpoints for guests and signed-in users to manage their shopping cart.
 *<p>
 * A signed-in user (request carries a JWT) always works on their own cart and
 * any cartId is ignored. A guest passes the cartId returned by the first add;
 * the frontend should keep it (for example in localStorage) until it is claimed.
 */
@RestController
@Tag(
        name = "Cart",
        description = "Public endpoints for a user or guest to manage their shopping cart. "
                + "Signed-in users are identified by their JWT; guests pass the cartId returned by their first add."
)
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/cart")
public class CartController {

    private static final String CART_ID_DESCRIPTION =
            "Guest cart id returned by the first add. Ignored when the request is signed in.";

    private final CartService service;
    private final UserService userService;

    public CartController(CartService cartService, UserService userService) {
        this.service = cartService;
        this.userService = userService;
    }

    @Operation(
            summary = "Retrieve the current cart",
            description = "Returns the signed-in user's cart, or the guest cart with the given id. "
                    + "If there is no cart yet, an empty cart with a null cartId is returned; nothing is created."
    )
    @GetMapping
    public ResponseEntity<ApiResult<CartResponse>> getCart(
            @Parameter(description = CART_ID_DESCRIPTION) @RequestParam(required = false) UUID cartId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Cart successfully retrieved",
                service.getCartDTO(currentUserId(userDetails), cartId)));
    }

    @Operation(
            summary = "Add a catalog item to the current cart",
            description = "Creates the cart on the first add. Guests should store the returned cartId and send it on later requests."
    )
    @PostMapping("/add")
    public ResponseEntity<ApiResult<CartResponse>> addCatalogToCart(
            @Parameter(description = CART_ID_DESCRIPTION) @RequestParam(required = false) UUID cartId,
            @Valid @RequestBody CatalogRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Game successfully added to cart",
                service.addCatalogToCart(currentUserId(userDetails), cartId, request)));
    }

    @Operation(
            summary = "Remove item from cart",
            description = "Remove all instances of a catalog item from the current cart."
    )
    @DeleteMapping("/remove/{catalogId}")
    public ResponseEntity<ApiResult<CartResponse>> removeCatalogItemFromCart(
            @Parameter(description = CART_ID_DESCRIPTION) @RequestParam(required = false) UUID cartId,
            @PathVariable UUID catalogId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Catalog successfully removed from cart",
                service.removeFromCart(currentUserId(userDetails), cartId, catalogId)));
    }

    @Operation(
            summary = "Update item quantities in cart",
            description = "Adds to or subtracts from the quantity of an item in the current cart. "
                    + "Subtracting requires the item to already be in the cart."
    )
    @PostMapping("/update")
    public ResponseEntity<ApiResult<CartResponse>> updateCatalogItemInCart(
            @Parameter(description = CART_ID_DESCRIPTION) @RequestParam(required = false) UUID cartId,
            @Valid @RequestBody UpdateCartRequest updateCartRequest,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Catalog item successfully updated",
                service.updateItemInCart(currentUserId(userDetails), cartId, updateCartRequest)));
    }

    @Operation(
            summary = "Clear the entire cart"
    )
    @DeleteMapping("/remove")
    public ResponseEntity<ApiResult<CartResponse>> clearCart(
            @Parameter(description = CART_ID_DESCRIPTION) @RequestParam(required = false) UUID cartId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Cart cleared successfully",
                service.clearCart(currentUserId(userDetails), cartId)));
    }

    @Operation(
            summary = "Claim a guest cart",
            description = "Call once after signing up or logging in, with the guest cartId the frontend stored. "
                    + "If the user has no cart, the guest cart becomes theirs; otherwise its items are merged into "
                    + "the user's cart. An unknown or already-owned cartId is ignored. Requires a JWT."
    )
    @PostMapping("/claim")
    public ResponseEntity<ApiResult<CartResponse>> claimCart(
            @Parameter(description = "Guest cart id stored by the frontend.") @RequestParam UUID cartId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = currentUserId(userDetails);

        if (userId == null) {
            throw new UnauthorizedException("You must be signed in to claim a cart.");
        }

        return ResponseEntity.ok(ApiResult.success(
                "Cart successfully claimed",
                service.claimCart(userId, cartId)));
    }

    /**
     * Returns the signed-in user's id, or null for a guest request.
     */
    private UUID currentUserId(UserDetails userDetails) {
        return userDetails == null ? null : userService.getUserId(userDetails.getUsername());
    }

}
