package com.javy.backend.shared.exceptions;

/**
 * Exception thrown when a card payment is declined at checkout.
 */
public class PaymentDeclinedException extends ApiException {

    /**
     * Creates a payment declined exception.
     *
     * @param message explanation of why the payment was declined
     */
    public PaymentDeclinedException(String message) {
        super(message, "PAYMENT_DECLINED");
    }
}
