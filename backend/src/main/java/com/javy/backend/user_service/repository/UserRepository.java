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
     * Finds all users except the one with the given email.
     *
     * @param email the email of the user to leave out
     * @param pageable the page number, size and sort
     * @return a page of users
     */
    Page<User> findByEmailNot(String email, Pageable pageable);

}
