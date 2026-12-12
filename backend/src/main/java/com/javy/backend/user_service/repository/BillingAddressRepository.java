package com.javy.backend.user_service.repository;

import com.javy.backend.user_service.model.BillingAddress;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BillingAddressRepository
        extends JpaRepository<BillingAddress, UUID> {

    List<BillingAddress> findAllByUserId(UUID userId);

    Optional<BillingAddress> findByIdAndUserId(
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

    List<BillingAddress> findAllByUserIdAndIsDefaultTrue(UUID userId);

    Optional<BillingAddress> findByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCode(
            UUID userId,
            String street,
            String city,
            String province,
            String country,
            String postalCode
    );
}