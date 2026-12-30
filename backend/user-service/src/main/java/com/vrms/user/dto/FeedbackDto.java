package com.vrms.user.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FeedbackDto {
    private Long feedbackId;
    private Long userId;
    private String userName;
    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;
    private Long bookingId;
    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer rating;
    @NotBlank(message = "Comment is required")
    @Size(min = 5, max = 1000, message = "Comment must be 5 to 1000 characters")
    private String comment;
    private LocalDateTime createdAt;
}
