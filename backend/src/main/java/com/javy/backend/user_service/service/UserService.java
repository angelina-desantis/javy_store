package com.javy.backend.user_service.service;

import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.dto.request.UpdateProfileRequest;
import com.javy.backend.user_service.dto.response.PublicUserResponse;
import com.javy.backend.user_service.dto.response.UserResponse;
import com.javy.backend.user_service.model.User;
import com.javy.backend.user_service.model.enums.Role;
import com.javy.backend.user_service.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Retrieves the profile information of the specified user.
     *
     * @param email the email of the authenticated user
     * @return the user's profile
     * @throws NotFoundException if the user does not exist
     */
    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found."));

        return UserResponse.from(user);
    }

    public PublicUserResponse getPublicProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found."));

        return PublicUserResponse.from(user);
    }

    /**
     * Updates the non-null profile fields of the specified user.
     *
     * @param email the email of the authenticated user
     * @param request the profile update request
     * @return the updated user's profile
     * @throws NotFoundException if the user does not exist
     */
    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found."));

        return applyProfileUpdate(user, request);
    }

    /**
     * Updates the non-null profile fields of a customer. Used by admins.
     *
     * @param userId the customer's id
     * @param request the profile update request
     * @return the updated customer's profile
     * @throws NotFoundException if the customer does not exist
     */
    public UserResponse updateCustomerProfile(UUID userId, UpdateProfileRequest request) {
        return applyProfileUpdate(findCustomer(userId), request);
    }

    /**
     * Checks that a customer with the given id exists. Used by admins before
     * they view or change a customer's account.
     *
     * @param userId the customer's id
     * @throws NotFoundException if there is no customer with this id
     */
    @Transactional(readOnly = true)
    public void requireCustomer(UUID userId) {
        findCustomer(userId);
    }

    private User findCustomer(UUID userId) {
        return userRepository.findById(userId)
                .filter(user -> user.getRole() == Role.CUSTOMER)
                .orElseThrow(() -> new NotFoundException("Customer not found."));
    }

    private UserResponse applyProfileUpdate(User user, UpdateProfileRequest request) {
        if (request.firstName() != null) {
            user.setFirstName(request.firstName().trim());
        }

        if (request.lastName() != null) {
            user.setLastName(request.lastName().trim());
        }

        userRepository.save(user);

        return UserResponse.from(user);
    }

    /**
     * Retrieves all users except the admin making the request, sorted by last name, then first name.
     *
     * @param requesterEmail the email of the admin making the request
     * @param pageable the page number and size
     * @return a page of users
     */
    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(String requesterEmail, Pageable pageable) {
        Pageable sortedByName = PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                Sort.by("lastName", "firstName", "id").ascending()
        );

        return userRepository.findByEmailNot(requesterEmail, sortedByName)
                .map(UserResponse::from);
    }

    /**
     * Retrieves a user's profile by their id.
     *
     * @param userId the user's id
     * @return the user's profile
     * @throws NotFoundException if the user does not exist
     */
    @Transactional(readOnly = true)
    public UserResponse getUserById(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found."));

        return UserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public UUID getUserId(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found."))
                .getId();
    }
}
