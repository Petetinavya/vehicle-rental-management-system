package com.vrms.gateway.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.Map;

@RestController
public class GatewayHealthController {
    @GetMapping("/api/gateway/health")
    public Mono<Map<String, Object>> health() {
        return Mono.just(Map.of(
                "service", "api-gateway",
                "status", "UP",
                "timestamp", Instant.now().toString()
        ));
    }
}
