package com.vrms.notification.controller;

import com.vrms.notification.entity.Notification;
import com.vrms.notification.event.RentalEvent;
import com.vrms.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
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
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Kafka-driven rental confirmation, payment, cancellation, and return notifications")
public class NotificationController {

    private final NotificationService notificationService;

    @Value("${internal.service-key:local-internal-key}")
    private String internalKey;

    @GetMapping("/my")
    @Operation(summary = "Get notifications for logged-in user")
    @SuppressWarnings("unchecked")
    public ResponseEntity<List<Notification>> myNotifications(Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.ok(notificationService.getForUser(userId));
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Get unread notification count for logged-in user")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Long>> unreadCount(Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.ok(Map.of("count", notificationService.unreadCount(userId)));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "View all system notifications (Admin only)")
    public ResponseEntity<List<Notification>> all() {
        return ResponseEntity.ok(notificationService.getAll());
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Notification> markRead(@PathVariable Long id, Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(notificationService.markRead(id, userId, isAdmin));
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Mark all notifications for current user as read")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, String>> markAllRead(Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        notificationService.markAllRead(userId);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    @PostMapping("/internal/events")
    @Operation(hidden = true)
    public ResponseEntity<Notification> receiveInternalEvent(
            @RequestHeader(value = "X-Internal-Key", required = false) String key,
            @RequestBody RentalEvent event) {
        if (key == null || !key.equals(internalKey)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid internal service key");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(notificationService.saveFromEvent(event));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of("service", "notification-service", "status", "UP", "timestamp", Instant.now().toString()));
    }
}
