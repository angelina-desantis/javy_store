package com.javy.backend.order_service.model;

import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.model.ShippingAddress;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Snapshot of an address at the time an order was placed.
 * Stored on the order itself so that editing or deleting a saved address
 * never changes where a past order says it was shipped or billed.
 */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@Schema(description = "An address as it was when the order was placed")
public class OrderAddress {

    private String street;
    private String city;
    private String province;
    private String country;
    private String postalCode;

    public static OrderAddress from(ShippingAddress address) {
        OrderAddress snapshot = new OrderAddress();
        snapshot.setStreet(address.getStreet());
        snapshot.setCity(address.getCity());
        snapshot.setProvince(address.getProvince());
        snapshot.setCountry(address.getCountry());
        snapshot.setPostalCode(address.getPostalCode());
        return snapshot;
    }

    public static OrderAddress from(BillingAddress address) {
        OrderAddress snapshot = new OrderAddress();
        snapshot.setStreet(address.getStreet());
        snapshot.setCity(address.getCity());
        snapshot.setProvince(address.getProvince());
        snapshot.setCountry(address.getCountry());
        snapshot.setPostalCode(address.getPostalCode());
        return snapshot;
    }
}
