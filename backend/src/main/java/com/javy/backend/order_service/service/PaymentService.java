package com.javy.backend.order_service.service;

import com.javy.backend.shared.exceptions.PaymentDeclinedException;
import com.javy.backend.user_service.model.Card;
import org.springframework.stereotype.Service;

/**
 * Simulates card payment processing at checkout.
 * Any card number ending in 0000 is declined, and every other card is accepted.
 */
@Service
public class PaymentService {

    static final String DECLINED_MESSAGE = "Credit Card Authorization Failed.";

    /**
     * Checks whether the card's payment is accepted.
     *
     * @param card the card used to pay
     * @throws PaymentDeclinedException if the card is declined
     */
    public void authorize(Card card) {
        if (card.getCardNo().endsWith("0000")) {
            throw new PaymentDeclinedException(DECLINED_MESSAGE);
        }
    }
}
