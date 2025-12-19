package com.fitness.gateway.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final WebClient userServiceWebClient;

    /**
     * Checks if the user exists in the backend.
     * Returns true if exists, false if 404 Not Found.
     */
    public Mono<Boolean> validateUser(String userId) {
        log.info("Calling User Service to validate user: {}", userId);

        return userServiceWebClient.get()
                .uri("api/users/{userId}/validate", userId)
                .retrieve()
                .bodyToMono(Boolean.class)
                .onErrorResume(WebClientResponseException.class, e -> {
                    // If 404, it means user needs to be created -> Return false
                    if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                        return Mono.just(false);
                    }
                    // For other errors, log and propagate
                    log.error("Error validating user: {}", e.getMessage());
                    return Mono.error(e);
                })
                // Fallback for any other unexpected error
                .onErrorResume(e -> Mono.error(new RuntimeException("Unexpected error in validation: " + e.getMessage())));
    }

    /**
     * Registers the user in the backend.
     */
    public Mono<UserResponse> registerUser(RegisterRequest registerRequest) {
        log.info("Calling User Service to register user: {}", registerRequest.getEmail());

        return userServiceWebClient.post()
                .uri("api/users/register")
                .bodyValue(registerRequest)
                .retrieve()
                .bodyToMono(UserResponse.class)
                .onErrorResume(e -> {
                    log.error("Failed to register user: {}", e.getMessage());
                    return Mono.error(new RuntimeException("Registration failed"));
                });
    }
}