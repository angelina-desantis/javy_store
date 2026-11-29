package com.javy.backend.user_service.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Schema(
        name = "ShippingAddressRequest",
        description = "Payload for creating or updating a shipping address."
)
public record ShippingAddressRequest(

        @Schema(description = "Street address.", example = "123 Main Street",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Street address is required.")
        @Size(max = 50, message = "Street address cannot exceed 50 characters.")
        String street,

        @Schema(description = "City.", example = "Toronto",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "City is required.")
        @Size(max = 50, message = "City cannot exceed 50 characters.")
        String city,

        @Schema(description = "Province or state.", example = "Ontario",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Province or state is required.")
        @Size(max = 50, message = "Province cannot exceed 50 characters.")
        String province,

        @Schema(description = "Country.", example = "Canada",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Country is required.")
        @Size(max = 50, message = "Country cannot exceed 50 characters.")
        String country,

        @Schema(description = "Postal or ZIP code.", example = "M5V 2T6",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Postal code is required.")
        @Size(max = 10, message = "Postal code cannot exceed 10 characters.")
        String postalCode,

        @Schema(description = "Whether this is the default shipping address.", example = "true")
        boolean isDefault

) {}