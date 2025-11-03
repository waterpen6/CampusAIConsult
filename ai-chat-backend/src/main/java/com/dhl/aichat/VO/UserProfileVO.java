package com.dhl.aichat.VO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileVO {
    private Long id;
    private String username;
    private String email;
    private String phone;
    private Boolean isActive;
    private LocalDateTime createdTime;
    private LocalDateTime lastLogin;
}
