package com.javy.backend.user_service.service;

import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;

import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import com.javy.backend.user_service.dto.response.ShippingAddressResponse;

import com.javy.backend.user_service.model.ShippingAddress;
import com.javy.backend.user_service.repository.ShippingAddressRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Handles creation, retrieval, updating, and deletion
 * of user shipping addresses.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class ShippingAddressService {

    private static final int MAX_ADDRESSES_PER_USER = 3;

    private final ShippingAddressRepository shippingAddressRepository;

    /**
     * Retrieves all shipping addresses belonging to a user.
     */
    @Transactional(readOnly = true)
    public List<ShippingAddressResponse> getAddresses(UUID userId) {
        return shippingAddressRepository.findAllByUserId(userId)
                .stream()
                .map(ShippingAddressResponse::from)
                .toList();
    }

    /**
     * Retrieves a specific shipping address belonging to a user.
     */
    @Transactional(readOnly = true)
    public ShippingAddressResponse getAddress(UUID userId, UUID addressId) {
        ShippingAddress address = findAddress(userId, addressId);

        return ShippingAddressResponse.from(address);
    }

    /**
     * Adds a shipping address to a user's account.
     */
    public ShippingAddressResponse addAddress(
            UUID userId,
            ShippingAddressRequest request
    ) {

        // Enforce maximum address limit.
        if (shippingAddressRepository.countByUserId(userId) >= MAX_ADDRESSES_PER_USER) {
            throw new BadRequestException("You may only save up to 3 shipping addresses.");
        }

        // Prevent duplicate addresses.
        if (addressExists(userId, request)) {

            throw new ConflictException(
                    "This shipping address is already saved to your account."
            );
        }

        // Handle default address.
        if (request.isDefault()) {
            clearDefaultAddress(userId);
        }

        ShippingAddress address = new ShippingAddress();

        address.setUserId(userId);
        applyRequest(address, request);

        return ShippingAddressResponse.from(
                shippingAddressRepository.save(address)
        );
    }

    /**
     * Updates a shipping address belonging to a user.
     */
    public ShippingAddressResponse updateAddress(
            UUID userId,
            UUID addressId,
            ShippingAddressRequest request
    ) {

        ShippingAddress address = findAddress(userId, addressId);

        // Prevent duplicates, excluding the current address.
        if (shippingAddressRepository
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
                    "This shipping address is already saved to your account."
            );
        }

        // Handle default address.
        if (request.isDefault()) {
            clearDefaultAddress(userId);
        }

        applyRequest(address, request);

        return ShippingAddressResponse.from(
                shippingAddressRepository.save(address)
        );
    }

    /**
     * Checks whether a user has room to save another shipping address.
     */
    @Transactional(readOnly = true)
    public boolean canSaveAddress(UUID userId) {
        return shippingAddressRepository.countByUserId(userId) < MAX_ADDRESSES_PER_USER;
    }

    /**
     * Deletes a shipping address belonging to a user.
     *<p>
     * Orders placed with this address keep their own copy of it,
     * so deleting it does not change any purchase history.
     */
    public void deleteAddress(UUID userId, UUID addressId) {
        ShippingAddress address = findAddress(userId, addressId);

        shippingAddressRepository.delete(address);
    }

    /**
     * Finds an address while verifying ownership.
     */
    private ShippingAddress findAddress(UUID userId, UUID addressId) {

        return shippingAddressRepository
                .findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new NotFoundException(
                        "Shipping address not found."
                ));
    }

    /**
     * Checks whether an identical address already exists.
     */
    private boolean addressExists(UUID userId, ShippingAddressRequest request) {
        return shippingAddressRepository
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
     * Removes the default status from existing shipping addresses.
     */
    private void clearDefaultAddress(UUID userId) {
        List<ShippingAddress> addresses = shippingAddressRepository.findAllByUserIdAndIsDefaultTrue(userId);

        addresses.forEach(address -> address.setDefault(false));

        shippingAddressRepository.saveAll(addresses);
    }

    /**
     * Applies request information to an address entity.
     */
    private void applyRequest(ShippingAddress address, ShippingAddressRequest request) {
        address.setStreet(request.street().trim());
        address.setCity(request.city().trim());
        address.setProvince(request.province().trim());
        address.setCountry(request.country().trim());
        address.setPostalCode(request.postalCode().trim());
        address.setDefault(request.isDefault());
    }
}