package com.javy.backend.user_service.service;

import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;

import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.response.BillingAddressResponse;

import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.repository.BillingAddressRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Handles creation, retrieval, updating, and deletion
 * of user billing addresses.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class BillingAddressService {

    private static final int MAX_ADDRESSES_PER_USER = 3;

    private final BillingAddressRepository billingAddressRepository;

    /**
     * Retrieves all billing addresses belonging to a user.
     */
    @Transactional(readOnly = true)
    public List<BillingAddressResponse> getAddresses(UUID userId) {

        return billingAddressRepository.findAllByUserId(userId)
                .stream()
                .map(BillingAddressResponse::from)
                .toList();
    }

    /**
     * Retrieves a specific billing address belonging to a user.
     */
    @Transactional(readOnly = true)
    public BillingAddressResponse getAddress(UUID userId, UUID addressId) {

        BillingAddress address = findAddress(userId, addressId);

        return BillingAddressResponse.from(address);
    }

    /**
     * Adds a billing address to a user's account.
     */
    public BillingAddressResponse addAddress(UUID userId, BillingAddressRequest request) {

        // Enforce maximum address limit.
        if (billingAddressRepository.countByUserId(userId)
                >= MAX_ADDRESSES_PER_USER) {

            throw new BadRequestException(
                    "You may only save up to 3 billing addresses."
            );
        }

        // Prevent duplicate addresses.
        if (addressExists(userId, request)) {

            throw new ConflictException(
                    "This billing address is already saved to your account."
            );
        }

        // Handle default address.
        if (request.isDefault()) {
            clearDefaultAddress(userId);
        }

        BillingAddress address = new BillingAddress();

        address.setUserId(userId);
        applyRequest(address, request);

        return BillingAddressResponse.from(
                billingAddressRepository.save(address)
        );
    }

    /**
     * Updates a billing address belonging to a user.
     */
    public BillingAddressResponse updateAddress(
            UUID userId,
            UUID addressId,
            BillingAddressRequest request
    ) {

        BillingAddress address = findAddress(userId, addressId);

        // Prevent duplicates, excluding the current address.
        if (billingAddressRepository
                .existsByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCodeAndIdNot(
                        userId,
                        request.street(),
                        request.city(),
                        request.province(),
                        request.country(),
                        request.postalCode(),
                        addressId
                )) {

            throw new ConflictException(
                    "This billing address is already saved to your account."
            );
        }

        // Handle default address.
        if (request.isDefault()) {
            clearDefaultAddress(userId);
        }

        applyRequest(address, request);

        return BillingAddressResponse.from(
                billingAddressRepository.save(address)
        );
    }

    /**
     * Checks whether a user has room to save another billing address.
     */
    @Transactional(readOnly = true)
    public boolean canSaveAddress(UUID userId) {
        return billingAddressRepository.countByUserId(userId) < MAX_ADDRESSES_PER_USER;
    }

    /**
     * Deletes a billing address belonging to a user.
     *<p>
     * Orders placed with this address keep their own copy of it,
     * so deleting it does not change any purchase history.
     */
    public void deleteAddress(UUID userId, UUID addressId) {

        BillingAddress address = findAddress(userId, addressId);

        billingAddressRepository.delete(address);
    }

    /**
     * Finds an address while verifying ownership.
     */
    private BillingAddress findAddress(UUID userId, UUID addressId) {

        return billingAddressRepository
                .findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new NotFoundException(
                        "Billing address not found."
                ));
    }

    /**
     * Checks whether an identical address already exists.
     */
    private boolean addressExists(
            UUID userId,
            BillingAddressRequest request
    ) {

        return billingAddressRepository
                .existsByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCode(
                        userId,
                        request.street(),
                        request.city(),
                        request.province(),
                        request.country(),
                        request.postalCode()
                );
    }

    /**
     * Removes the default status from existing billing addresses.
     */
    private void clearDefaultAddress(UUID userId) {

        List<BillingAddress> addresses =
                billingAddressRepository.findAllByUserIdAndIsDefaultTrue(userId);

        addresses.forEach(address -> address.setDefault(false));

        billingAddressRepository.saveAll(addresses);
    }

    /**
     * Applies request information to an address entity.
     */
    private void applyRequest(
            BillingAddress address,
            BillingAddressRequest request
    ) {

        address.setStreet(request.street().trim());
        address.setCity(request.city().trim());
        address.setProvince(request.province().trim());
        address.setCountry(request.country().trim());
        address.setPostalCode(request.postalCode().trim());
        address.setDefault(request.isDefault());
    }
}