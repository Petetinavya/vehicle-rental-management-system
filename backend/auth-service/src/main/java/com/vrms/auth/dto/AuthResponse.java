package com.vrms.auth.dto;

import com.vrms.auth.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private String tokenType;
    private Long expiresIn;
    private UserDto user;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserDto {
        private Long userId;
        private String fullName;
        private String email;
        private String phone;
        private String address;
        private String licenseNumber;
        private Role role;
        private Boolean active;
        private LocalDateTime createdAt;
    }
}
