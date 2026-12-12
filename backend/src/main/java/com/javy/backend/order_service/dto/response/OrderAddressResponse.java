package com.javy.backend.order_service.dto.response;

import com.javy.backend.order_service.model.OrderAddress;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema (
        description = "An address as it was when the order was placed"
)
public record OrderAddressResponse(
        @Schema (description = "Street address", example = "123 Main Street")
        String street,

        @Schema (description = "City", example = "Toronto")
        String city,

        @Schema (description = "Province or state", example = "Ontario")
        String province,

        @Schema (description = "Country", example = "Canada")
        String country,

        @Schema (description = "Postal or ZIP code", example = "M5V 2T6")
        String postalCode
) {
    public static OrderAddressResponse from(OrderAddress address) {
        if (address == null) {
            return null;
        }

        return new OrderAddressResponse(
                address.getStreet(),
                address.getCity(),
                address.getProvince(),
                address.getCountry(),
                address.getPostalCode()
        );
    }
}
