package com.dhl.aichat.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateUserProfileDTO {
    @Email(message = "invalid email format")
    @Size(max = 100, message = "email must not exceed 100 characters")
    private String email;

    @Pattern(regexp = "^(|\\+?\\d{6,20})$", message = "invalid phone number")
    @Size(max = 20, message = "phone must not exceed 20 characters")
    private String phone;
}
