package com.fitness.gateway.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    @NotBlank(message = "email is required")
    @Email(message = "invalid email format")
    private String email;

    @Size(min = 6, message = "Password must have at lest 6  characters")
    private String keycloakId;
    private String password;
    private String firstName;
    private String lastName;
}


