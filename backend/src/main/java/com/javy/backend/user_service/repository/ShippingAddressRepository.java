package com.javy.backend.user_service.repository;

import com.javy.backend.user_service.model.ShippingAddress;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShippingAddressRepository
        extends JpaRepository<ShippingAddress, UUID> {

    List<ShippingAddress> findAllByUserId(UUID userId);

    Optional<ShippingAddress> findByIdAndUserId(
            UUID id,
            UUID userId
    );

    long countByUserId(UUID userId);

    boolean existsByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCode(
            UUID userId,
            String street,
            String city,
            String province,
            String country,
            String postalCode
    );

    boolean existsByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCodeAndIdNot(
            UUID userId,
            String street,
            String city,
            String province,
            String country,
            String postalCode,
            UUID id
    );

    List<ShippingAddress> findAllByUserIdAndIsDefaultTrue(UUID userId);

    Optional<ShippingAddress> findByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCode(
            UUID userId,
            String street,
            String city,
            String province,
            String country,
            String postalCode
    );
}