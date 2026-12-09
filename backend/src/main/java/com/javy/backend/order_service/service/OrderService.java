package com.javy.backend.order_service.service;

import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class OrderService {


    public CheckoutResponse getCheckout(UUID userId, UUID cartId, CheckoutRequest request) {
        //check if user exist, if not prompt to login or sign up

        return null;
    }


    public OrderResponse getOrderHistory(UUID userId) {

        return null;
    }

    public OrderResponse getOrderById(UUID userId, UUID orderId) {

        return null;
    }


}
