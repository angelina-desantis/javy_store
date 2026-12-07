package com.javy.backend.cart_service.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class CartItemId implements Serializable {
    @Column(name = "cart_id")
    private UUID cartId;

    @Column(name = "catalog_id")
    private UUID catalogId;
}

