package com.minor.alumini_platform.dto;

import com.minor.alumini_platform.enums.ConnectionStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PendingConnectionDTO {
    private Long id;
    private String requesterId;
    private String requesterName;
    private String requesterAvatarUrl;
    private ConnectionStatus status;
    private LocalDateTime createdAt;
}
