package com.vrms.user.service;

import com.vrms.user.dto.CreateUserRequest;
import com.vrms.user.dto.UpdateUserRequest;
import com.vrms.user.dto.UserResponse;
import com.vrms.user.entity.User;
import com.vrms.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> getAllUsers(String role) {
        List<User> users = (role != null && !role.isBlank())
                ? userRepository.findByRoleOrderByCreatedAtDesc(role.toUpperCase())
                : userRepository.findAllByOrderByCreatedAtDesc();
        return users.stream().map(this::toResponse).toList();
    }

    public UserResponse getById(Long id) {
        return toResponse(findUser(id));
    }

    public UserResponse getByEmail(String email) {
        User u = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toResponse(u);
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.getEmail().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        String role = "ADMIN".equalsIgnoreCase(req.getRole()) ? "ADMIN" : "CUSTOMER";
        User user = User.builder()
                .fullName(req.getFullName().trim())
                .email(req.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .address(req.getAddress())
                .licenseNumber(req.getLicenseNumber())
                .role(role)
                .active(true)
                .build();
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest req, boolean isAdmin) {
        User u = findUser(id);
        if (req.getFullName() != null && !req.getFullName().isBlank()) u.setFullName(req.getFullName().trim());
        if (req.getPhone() != null) u.setPhone(req.getPhone().trim());
        if (req.getAddress() != null) u.setAddress(req.getAddress().trim());
        if (req.getLicenseNumber() != null) u.setLicenseNumber(req.getLicenseNumber().trim());
        if (isAdmin && req.getActive() != null) u.setActive(req.getActive());
        return toResponse(userRepository.save(u));
    }

    @Transactional
    public UserResponse toggleStatus(Long id, boolean active) {
        User u = findUser(id);
        u.setActive(active);
        return toResponse(userRepository.save(u));
    }

    @Transactional
    public void deleteUser(Long id) {
        User u = findUser(id);
        if ("ADMIN".equalsIgnoreCase(u.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Admin accounts cannot be deleted");
        }
        userRepository.delete(u);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found with ID: " + id));
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .userId(u.getUserId())
                .fullName(u.getFullName())
                .email(u.getEmail())
                .phone(u.getPhone())
                .address(u.getAddress())
                .licenseNumber(u.getLicenseNumber())
                .role(u.getRole())
                .active(u.getActive())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
