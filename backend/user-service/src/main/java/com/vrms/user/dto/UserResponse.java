package com.vrms.user.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserResponse {
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private String licenseNumber;
    private String role;
    private Boolean active;
    private LocalDateTime createdAt;
}
