package com.javy.backend.order_service.model;

public enum ShippingStatus {
    ORDER_PLACED,
    LABEL_CREATED,
    PICKED_UP_BY_CARRIER,
    OUT_FOR_DELIVERY,
    DELIVERED,
    DELAYED
}
