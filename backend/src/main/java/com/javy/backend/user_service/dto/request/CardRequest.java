package com.javy.backend.user_service.dto.request;

import com.javy.backend.user_service.model.enums.CardType;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

/**
 * Request DTO used when adding a payment card.
 */
@Schema(
        name = "CardRequest",
        description = "Payload for adding a payment card to a user's wallet."
)
public record CardRequest(

        @Schema(
                description = "The card number. Must contain only digits.",
                example = "4111111111111111",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotBlank(message = "Card number is required.")
        @Pattern(
                regexp = "^\\d+$",
                message = "Card number must contain digits only."
        )
        String cardNo,

        @Schema(
                description = "The name printed on the card.",
                example = "Jane Doe",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotBlank(message = "Name on card is required.")
        String nameOnCard,

        @Schema(
                description = "The card type.",
                example = "VISA",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotNull(message = "Card type is required.")
        CardType cardType,

        @Schema(
                description = "The card expiry date in MM/yyyy format.",
                example = "05/2028",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotBlank(message = "Expiry date is required.")
        @Pattern(
                regexp = "^(0[1-9]|1[0-2])/\\d{4}$",
                message = "Expiry date must use MM/yyyy format."
        )
        String expiryDate,

        @Schema(
                description = "The card security code.",
                example = "123",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotBlank(message = "Security code is required.")
        @Pattern(
                regexp = "^\\d{3,4}$",
                message = "Security code must contain 3 or 4 digits."
        )
        String securityCode,

        @Schema(
                description = "Whether this card should become the default. "
                        + "Setting this to true unsets the user's current default card. "
                        + "A user's first card always becomes the default.",
                example = "true"
        )
        Boolean isDefault
) {}