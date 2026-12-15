package com.javy.backend.user_service.repository;

import com.javy.backend.user_service.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    /**
     * Finds a user by their email address.
     *
     * @param email the user's email address
     * @return an Optional containing the user if found, or empty otherwise
     */
    Optional<User> findByEmail(String email);

    /**
     * Finds a page of users, excluding the user with the given email address.
     *
     * @param email the email address of the user to exclude
     * @param pageable pagination and sorting information
     * @return a page of users other than the excluded one
     */
    Page<User> findByEmailNot(String email, Pageable pageable);

}
