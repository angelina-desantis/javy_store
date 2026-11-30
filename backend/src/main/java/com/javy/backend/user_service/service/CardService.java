
package com.javy.backend.user_service.service;

import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.response.CardResponse;
import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.enums.CardType;
import com.javy.backend.user_service.repository.CardRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

/**
 * Handles creation, retrieval, and deletion of user payment cards.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class CardService {

    private static final int MAX_CARDS_PER_USER = 3;

    private static final DateTimeFormatter EXPIRY_FORMAT =
            DateTimeFormatter.ofPattern("MM/uuuu");

    private final CardRepository cardRepository;

    /**
     * Retrieves all cards belonging to a user.
     */
    @Transactional(readOnly = true)
    public List<CardResponse> getCards(UUID userId) {

        return cardRepository.findAllByUserId(userId)
                .orElse(List.of())
                .stream()
                .map(CardResponse::from)
                .toList();
    }


    /**
     * Retrieves a specific card belonging to a user.
     */
    @Transactional(readOnly = true)
    public CardResponse getCard(UUID userId, UUID cardId) {

        Card card = cardRepository.findByCardIdAndUserId(cardId, userId)
                .orElseThrow(() -> new NotFoundException(
                        "Card not found."
                ));

        return CardResponse.from(card);
    }

    /**
     * Adds a new card to a user's wallet.
     */
    public CardResponse addCard(UUID userId, CardRequest request) {

        // Check maximum number of saved cards.
        if (cardRepository.countByUserId(userId) >= MAX_CARDS_PER_USER) {
            throw new BadRequestException(
                    "You may only save up to 3 cards."
            );
        }

        // Validate business rules.
        validateCardNumber(request.cardNo(), request.cardType());
        validateSecurityCode(request.securityCode(), request.cardType());
        validateExpiryDate(request.expiryDate());

        // Prevent duplicate cards for the same user.
        if (cardRepository.existsByUserIdAndCardNo(
                userId, request.cardNo())) {

            throw new ConflictException(
                    "This card is already saved to your wallet."
            );
        }

        Card card = new Card();

        card.setUserId(userId);
        card.setCardNo(request.cardNo());
        card.setNameOnCard(request.nameOnCard());
        card.setCardType(request.cardType());
        card.setExpiryDate(request.expiryDate());
        card.setSecurityCode(request.securityCode());

        return CardResponse.from(cardRepository.save(card));
    }

    /**
     * Removes a card belonging to a user.
     */
    public void deleteCard(UUID userId, UUID cardId) {

        Card card = cardRepository.findByCardIdAndUserId(cardId, userId)
                .orElseThrow(() -> new NotFoundException(
                        "Card not found."
                ));

        cardRepository.delete(card);
    }

    /**
     * Validates card number length and starting digits.
     */
    private void validateCardNumber(String cardNo, CardType cardType) {

        switch (cardType) {

            case VISA -> {
                if (cardNo.length() != 16 || !cardNo.startsWith("4")) {
                    throw new BadRequestException("VISA cards must have 16 digits and start with 4.");
                }
            }

            case MASTERCARD -> {
                if (cardNo.length() != 16 || !isMastercardPrefix(cardNo)) {
                    throw new BadRequestException(
                            "Mastercard numbers must have 16 digits and start with 51-55 or 2221-2720."
                    );
                }
            }

            case AMERICAN_EXPRESS -> {
                if (cardNo.length() != 15 ||
                        !(cardNo.startsWith("34") ||
                                cardNo.startsWith("37"))) {

                    throw new BadRequestException(
                            "American Express cards must have 15 digits and start with 34 or 37."
                    );
                }
            }
        }
    }

    /**
     * Checks the valid Mastercard BIN ranges.
     */
    private boolean isMastercardPrefix(String cardNo) {

        int firstTwo = Integer.parseInt(cardNo.substring(0, 2));
        int firstFour = Integer.parseInt(cardNo.substring(0, 4));

        return (firstTwo >= 51 && firstTwo <= 55) ||
                (firstFour >= 2221 && firstFour <= 2720);
    }

    /**
     * Validates security code length based on card type.
     */
    private void validateSecurityCode(String securityCode, CardType cardType) {

        int expectedLength = cardType == CardType.AMERICAN_EXPRESS ? 4 : 3;

        if (securityCode.length() != expectedLength) {
            throw new BadRequestException(
                    cardType == CardType.AMERICAN_EXPRESS
                            ? "American Express security codes must contain 4 digits."
                            : "VISA and Mastercard security codes must contain 3 digits."
            );
        }
    }

    /**
     * Validates expiry date range and expiration.
     *<p>
     * Expected format: MM/yyyy
     */
    private void validateExpiryDate(String expiryDate) {
        YearMonth expiry = YearMonth.parse(
                expiryDate,
                EXPIRY_FORMAT
        );

        if (expiry.getYear() < 2000 || expiry.getYear() > 2035) {
            throw new BadRequestException("Expiry year must be between 2000 and 2035.");
        }

        if (expiry.isBefore(YearMonth.now())) {
            throw new BadRequestException("This card has expired.");
        }
    }
}