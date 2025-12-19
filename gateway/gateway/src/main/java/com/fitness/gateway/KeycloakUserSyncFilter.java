package com.fitness.gateway;

import com.fitness.gateway.user.RegisterRequest;
import com.fitness.gateway.user.UserService;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.text.ParseException;

@Component
@Slf4j
@RequiredArgsConstructor
public class KeycloakUserSyncFilter implements WebFilter {

    private final UserService userService;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        String token = exchange.getRequest().getHeaders().getFirst("Authorization");
        String userIdHeader = exchange.getRequest().getHeaders().getFirst("X-User-ID");

        // If no token, we can't sync. Just pass the request along.
        if (token == null) {
            return chain.filter(exchange);
        }

        // 1. Parse Token safely
        RegisterRequest registerRequest;
        try {
            registerRequest = getUserDetails(token);
        } catch (ParseException e) {
            log.error("Invalid JWT Token: {}", e.getMessage());
            // If token is invalid, you might want to block or just pass.
            // Passing here to let SecurityConfig handle 401s usually.
            return chain.filter(exchange);
        }

        // 2. Determine User ID (Use header if exists, otherwise from token)
        String userId = (userIdHeader != null) ? userIdHeader : registerRequest.getKeycloakId();

        // 3. Sync Logic
        return userService.validateUser(userId)
                .flatMap(exists -> {
                    if (!exists) {
                        log.info("User {} does not exist locally. Registering...", userId);
                        return userService.registerUser(registerRequest)
                                .then(Mono.empty());
                    } else {
                        log.debug("User {} already exists. Skipping sync.", userId);
                        return Mono.empty();
                    }
                })
                .then(Mono.defer(() -> {
                    // 4. Mutate request to ensure X-User-ID is present for downstream services
                    ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                            .header("X-User-ID", userId)
                            .build();
                    return chain.filter(exchange.mutate().request(mutatedRequest).build());
                }));
    }

    /**
     * Helper to parse JWT and extract user details.
     */
    private RegisterRequest getUserDetails(String token) throws ParseException {
        // Remove "Bearer " prefix if present
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        SignedJWT signedJWT = SignedJWT.parse(token);
        JWTClaimsSet claims = signedJWT.getJWTClaimsSet();

        // Map JWT claims to RegisterRequest
        // Note: Check your Keycloak settings for exact claim names ("sub", "email", etc.)
        return RegisterRequest.builder()
                .keycloakId(claims.getSubject()) // 'sub' is usually the ID
                .email((String) claims.getClaim("email"))
                .firstName((String) claims.getClaim("given_name"))
                .lastName((String) claims.getClaim("family_name"))
                .build();
    }
}