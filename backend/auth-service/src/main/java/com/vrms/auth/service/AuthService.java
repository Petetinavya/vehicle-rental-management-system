package com.vrms.auth.service;

import com.vrms.auth.dto.AuthResponse;
import com.vrms.auth.dto.LoginRequest;
import com.vrms.auth.dto.RegisterRequest;
import com.vrms.auth.entity.RevokedToken;
import com.vrms.auth.entity.Role;
import com.vrms.auth.entity.User;
import com.vrms.auth.repository.RevokedTokenRepository;
import com.vrms.auth.repository.UserRepository;
import com.vrms.auth.security.JwtService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(request.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .address(request.getAddress())
                .licenseNumber(request.getLicenseNumber())
                .role(Role.CUSTOMER)
                .active(true)
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return buildAuthResponse(saved, token);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Your account has been deactivated. Contact support.");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtService.generateToken(user);
        return buildAuthResponse(user, token);
    }

    @Transactional
    public void logout(String token) {
        if (token == null || token.isBlank()) {
            return;
        }
        if (jwtService.isTokenValid(token)) {
            String hash = jwtService.hashToken(token);
            if (!revokedTokenRepository.existsByTokenHash(hash)) {
                revokedTokenRepository.save(RevokedToken.builder()
                        .tokenHash(hash)
                        .expiresAt(jwtService.getExpiration(token))
                        .revokedAt(LocalDateTime.now())
                        .build());
            }
        }
        revokedTokenRepository.deleteByExpiresAtBefore(LocalDateTime.now());
    }

    public Map<String, Object> validateToken(String token) {
        if (!jwtService.isTokenValid(token)) {
            return Map.of("valid", false, "reason", "Token expired or invalid");
        }
        String hash = jwtService.hashToken(token);
        if (revokedTokenRepository.existsByTokenHash(hash)) {
            return Map.of("valid", false, "reason", "Token has been revoked (logged out)");
        }
        Claims claims = jwtService.parseClaims(token);
        return Map.of(
                "valid", true,
                "userId", claims.get("userId"),
                "email", claims.getSubject(),
                "role", claims.get("role")
        );
    }

    public AuthResponse.UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toUserDto(user);
    }

    private AuthResponse buildAuthResponse(User user, String token) {
        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .expiresIn(jwtService.getExpirationMs())
                .user(toUserDto(user))
                .build();
    }

    private AuthResponse.UserDto toUserDto(User user) {
        return AuthResponse.UserDto.builder()
                .userId(user.getUserId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .address(user.getAddress())
                .licenseNumber(user.getLicenseNumber())
                .role(user.getRole())
                .active(user.getActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
