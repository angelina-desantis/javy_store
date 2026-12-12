package com.javy.backend.order_service.model;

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
public class OrderItemId implements Serializable {
    @Column(name = "order_id")
    private UUID orderId;

    @Column(name = "catalog_id")
    private UUID catalogId;
}
