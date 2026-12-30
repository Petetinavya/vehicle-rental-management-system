package com.vrms.user.controller;

import com.vrms.user.dto.FeedbackDto;
import com.vrms.user.service.FeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
@Tag(name = "Feedback & Reviews", description = "Customer ratings and vehicle reviews")
public class FeedbackController {

    private final FeedbackService feedbackService;

    @GetMapping
    @Operation(summary = "List all customer reviews")
    public ResponseEntity<List<FeedbackDto>> getAll() {
        return ResponseEntity.ok(feedbackService.getAll());
    }

    @GetMapping("/vehicle/{vehicleId}")
    @Operation(summary = "List reviews for a specific vehicle")
    public ResponseEntity<List<FeedbackDto>> getByVehicle(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(feedbackService.getByVehicle(vehicleId));
    }

    @PostMapping
    @Operation(summary = "Submit a new review (authenticated)")
    @SuppressWarnings("unchecked")
    public ResponseEntity<FeedbackDto> create(@Valid @RequestBody FeedbackDto dto, Authentication auth) {
        Map<String, Object> details = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(details.get("userId")));
        return ResponseEntity.status(HttpStatus.CREATED).body(feedbackService.create(userId, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a review (owner or Admin)")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id, Authentication auth) {
        Map<String, Object> details = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(details.get("userId")));
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        feedbackService.delete(id, userId, isAdmin);
        return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of("service", "feedback-api", "status", "UP", "timestamp", Instant.now().toString()));
    }
}
