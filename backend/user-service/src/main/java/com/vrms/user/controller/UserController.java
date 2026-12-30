package com.vrms.user.controller;

import com.vrms.user.dto.CreateUserRequest;
import com.vrms.user.dto.UpdateUserRequest;
import com.vrms.user.dto.UserResponse;
import com.vrms.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users & Customers", description = "Customer profile and admin user management APIs")
public class UserController {

    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "View all users/customers (Admin only)")
    public ResponseEntity<List<UserResponse>> getAll(@RequestParam(required = false) String role) {
        return ResponseEntity.ok(userService.getAllUsers(role));
    }

    @GetMapping("/me")
    @Operation(summary = "View current logged-in user profile")
    public ResponseEntity<UserResponse> me(Authentication auth) {
        return ResponseEntity.ok(userService.getByEmail(auth.getName()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "View user details by ID")
    public ResponseEntity<UserResponse> getById(@PathVariable Long id, Authentication auth) {
        verifyOwnerOrAdmin(id, auth);
        return ResponseEntity.ok(userService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new customer (Admin only)")
    public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(req));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update customer details")
    public ResponseEntity<UserResponse> update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest req, Authentication auth) {
        boolean isAdmin = isAdmin(auth);
        if (!isAdmin) verifyOwnerOrAdmin(id, auth);
        return ResponseEntity.ok(userService.updateUser(id, req, isAdmin));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activate or deactivate a customer (Admin only)")
    public ResponseEntity<UserResponse> updateStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        boolean active = Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(userService.toggleStatus(id, active));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete customer (Admin only)")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "Customer deleted successfully"));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of("service", "user-service", "status", "UP", "timestamp", Instant.now().toString()));
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    @SuppressWarnings("unchecked")
    private void verifyOwnerOrAdmin(Long id, Authentication auth) {
        if (isAdmin(auth)) return;
        Map<String, Object> details = (Map<String, Object>) auth.getCredentials();
        Long currentUserId = Long.valueOf(String.valueOf(details.get("userId")));
        if (!currentUserId.equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to another user's profile");
        }
    }
}
