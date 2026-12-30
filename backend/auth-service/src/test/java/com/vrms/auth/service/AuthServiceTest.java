package com.vrms.auth.service;

import com.vrms.auth.dto.AuthResponse;
import com.vrms.auth.dto.LoginRequest;
import com.vrms.auth.dto.RegisterRequest;
import com.vrms.auth.entity.Role;
import com.vrms.auth.entity.User;
import com.vrms.auth.repository.RevokedTokenRepository;
import com.vrms.auth.repository.UserRepository;
import com.vrms.auth.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RevokedTokenRepository revokedTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @InjectMocks private AuthService authService;

    @Test
    void register_success_returnsTokenAndCustomerRole() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Test Driver");
        req.setEmail("driver@example.com");
        req.setPassword("Secret@123");

        when(userRepository.existsByEmailIgnoreCase("driver@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Secret@123")).thenReturn("$2a$10$hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(10L);
            return u;
        });
        when(jwtService.generateToken(any(User.class))).thenReturn("mock-jwt-token");
        when(jwtService.getExpirationMs()).thenReturn(86400000L);

        AuthResponse res = authService.register(req);

        assertEquals("mock-jwt-token", res.getToken());
        assertEquals(Role.CUSTOMER, res.getUser().getRole());
        assertEquals(10L, res.getUser().getUserId());
        verify(passwordEncoder).encode("Secret@123");
    }

    @Test
    void register_duplicateEmail_throwsConflict() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Dup");
        req.setEmail("dup@example.com");
        req.setPassword("Secret@123");
        when(userRepository.existsByEmailIgnoreCase("dup@example.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> authService.register(req));
        assertEquals(409, ex.getStatusCode().value());
    }

    @Test
    void login_wrongPassword_throwsUnauthorized() {
        LoginRequest req = new LoginRequest();
        req.setEmail("user@example.com");
        req.setPassword("wrong");

        User existing = User.builder().userId(1L).email("user@example.com").password("$2a$10$hash").active(true).role(Role.CUSTOMER).build();
        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(existing));
        when(passwordEncoder.matches("wrong", "$2a$10$hash")).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> authService.login(req));
        assertEquals(401, ex.getStatusCode().value());
    }
}
