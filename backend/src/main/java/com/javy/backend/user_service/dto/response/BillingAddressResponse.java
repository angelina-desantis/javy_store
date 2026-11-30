package com.javy.backend.user_service.dto.response;

import com.javy.backend.user_service.model.BillingAddress;

import java.time.Instant;
import java.util.UUID;

public record BillingAddressResponse(
        UUID id,
        String street,
        String city,
        String province,
        String country,
        String postalCode,
        boolean isDefault
) {

    public static BillingAddressResponse from(BillingAddress address) {
        return new BillingAddressResponse(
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