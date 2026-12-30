package com.vrms.user.service;

import com.vrms.user.entity.User;
import com.vrms.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @InjectMocks private UserService userService;

    @Test
    void deleteUser_adminAccount_throwsBadRequest() {
        User admin = User.builder().userId(1L).role("ADMIN").email("admin@driveease.com").build();
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> userService.deleteUser(1L));
        assertEquals(400, ex.getStatusCode().value());
        verify(userRepository, never()).delete(any());
    }

    @Test
    void toggleStatus_updatesActiveFlag() {
        User u = User.builder().userId(2L).role("CUSTOMER").active(true).build();
        when(userRepository.findById(2L)).thenReturn(Optional.of(u));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        assertFalse(userService.toggleStatus(2L, false).getActive());
    }
}
