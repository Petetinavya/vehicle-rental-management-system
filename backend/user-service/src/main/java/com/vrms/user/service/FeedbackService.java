package com.vrms.user.service;

import com.vrms.user.dto.FeedbackDto;
import com.vrms.user.entity.Feedback;
import com.vrms.user.entity.User;
import com.vrms.user.repository.FeedbackRepository;
import com.vrms.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    public List<FeedbackDto> getAll() {
        return enrich(feedbackRepository.findAllByOrderByCreatedAtDesc());
    }

    public List<FeedbackDto> getByVehicle(Long vehicleId) {
        return enrich(feedbackRepository.findByVehicleIdOrderByCreatedAtDesc(vehicleId));
    }

    @Transactional
    public FeedbackDto create(Long userId, FeedbackDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        Feedback saved = feedbackRepository.save(Feedback.builder()
                .userId(userId)
                .vehicleId(dto.getVehicleId())
                .bookingId(dto.getBookingId())
                .rating(dto.getRating())
                .comment(dto.getComment().trim())
                .build());
        return FeedbackDto.builder()
                .feedbackId(saved.getFeedbackId())
                .userId(saved.getUserId())
                .userName(user.getFullName())
                .vehicleId(saved.getVehicleId())
                .bookingId(saved.getBookingId())
                .rating(saved.getRating())
                .comment(saved.getComment())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Transactional
    public void delete(Long feedbackId, Long requesterId, boolean isAdmin) {
        Feedback fb = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found"));
        if (!isAdmin && !fb.getUserId().equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own review");
        }
        feedbackRepository.delete(fb);
    }

    private List<FeedbackDto> enrich(List<Feedback> list) {
        Map<Long, String> names = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getUserId, User::getFullName, (a, b) -> a));
        return list.stream().map(f -> FeedbackDto.builder()
                .feedbackId(f.getFeedbackId())
                .userId(f.getUserId())
                .userName(names.getOrDefault(f.getUserId(), "Customer"))
                .vehicleId(f.getVehicleId())
                .bookingId(f.getBookingId())
                .rating(f.getRating())
                .comment(f.getComment())
                .createdAt(f.getCreatedAt())
                .build()).toList();
    }
}
