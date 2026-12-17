package com.javy.backend.user_service.controller;

import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.request.UpdateCardRequest;
import com.javy.backend.user_service.dto.response.CardResponse;
import com.javy.backend.user_service.service.CardService;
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
@RequestMapping("/api/cards")
@Tag(
        name = "Card Management",
        description = "Endpoints for managing authenticated users' saved payment cards."
)
@SecurityRequirement(name = "bearerAuth")
public class CardController {

    private final CardService cardService;
    private final UserService userService;

    public CardController(CardService cardService, UserService userService) {
        this.cardService = cardService;
        this.userService = userService;
    }

    /**
     * Retrieves all cards belonging to the authenticated user.
     *
     * @param userDetails the authenticated user's details
     * @return a standardized response containing the user's saved cards
     */
    @GetMapping
    @Operation(
            summary = "Get saved cards",
            description = "Retrieves all payment cards saved to the currently authenticated user's wallet."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Cards successfully retrieved."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            )
    })
    public ResponseEntity<ApiResult<List<CardResponse>>> getCards(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());

        List<CardResponse> response = cardService.getCards(userId);

        return ResponseEntity.ok(
                ApiResult.success("Cards successfully retrieved.", response)
        );
    }

    /**
     * Retrieves a specific card belonging to the authenticated user.
     *
     * @param cardId the ID of the card to retrieve
     * @param userDetails the authenticated user's details
     * @return a standardized response containing the requested card
     */
    @GetMapping("/{cardId}")
    @Operation(
            summary = "Get a saved card",
            description = "Retrieves a specific payment card belonging to the currently authenticated user's wallet."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Card successfully retrieved."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Card not found."
            )
    })
    public ResponseEntity<ApiResult<CardResponse>> getCard(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());

        CardResponse response = cardService.getCard(userId, cardId);

        return ResponseEntity.ok(
                ApiResult.success("Card successfully retrieved.", response)
        );
    }

    /**
     * Adds a new card to the authenticated user's wallet.
     *
     * @param request the card information to save
     * @param userDetails the authenticated user's details
     * @return a standardized response containing the saved card
     */
    @PostMapping
    @Operation(
            summary = "Add a payment card",
            description = "Adds a new payment card to the currently authenticated user's wallet. A user may save up to three cards."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Card successfully added."
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid card information or maximum card limit reached."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "User not found."
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "This card is already saved to the user's wallet."
            )
    })
    public ResponseEntity<ApiResult<CardResponse>> addCard(
            @Valid @RequestBody CardRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());

        CardResponse response = cardService.addCard(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResult.success("Card successfully added.", response)
        );
    }

    /**
     * Updates a card belonging to the authenticated user.
     * Only whether it's the default card can be changed.
     *
     * @param cardId the ID of the card to update
     * @param request the new default status
     * @param userDetails the authenticated user's details
     * @return a standardized response containing the updated card
     */
    @PatchMapping("/{cardId}")
    @Operation(
            summary = "Update a payment card",
            description = "Sets a saved payment card as the default card. The card details themselves can't be changed. "
                    + "The default card can't be unset directly; set another card as the default instead."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Card successfully updated."
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid request, or trying to unset the default card."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Card not found."
            )
    })
    public ResponseEntity<ApiResult<CardResponse>> updateCard(
            @PathVariable UUID cardId,
            @Valid @RequestBody UpdateCardRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());

        return ResponseEntity.ok(
                ApiResult.success(
                        "Card successfully updated.",
                        cardService.updateCard(userId, cardId, request)
                )
        );
    }

    /**
     * Removes a card belonging to the authenticated user.
     *
     * @param cardId the ID of the card to remove
     * @param userDetails the authenticated user's details
     * @return a standardized response confirming deletion
     */
    @DeleteMapping("/{cardId}")
    @Operation(
            summary = "Delete a payment card",
            description = "Removes a saved payment card from the currently authenticated user's wallet."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Card successfully deleted."
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Missing, invalid, expired, or revoked JWT."
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Card not found."
            )
    })
    public ResponseEntity<ApiResult<Void>> deleteCard(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());

        cardService.deleteCard(userId, cardId);

        return ResponseEntity.ok(
                ApiResult.success("Card successfully deleted.", null)
        );
    }
}