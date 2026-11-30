package com.javy.backend.user_service.dto.response;

import com.javy.backend.user_service.model.ShippingAddress;

import java.time.Instant;
import java.util.UUID;

public record ShippingAddressResponse(
        UUID id,
        String street,
        String city,
        String province,
        String country,
        String postalCode,
        boolean isDefault
) {

    public static ShippingAddressResponse from(ShippingAddress address) {
        return new ShippingAddressResponse(
                address.getId(),
                address.getStreet(),
                address.getCity(),
                address.getProvince(),
                address.getCountry(),
                address.getPostalCode(),
                address.isDefault()
        );
    }
}