package com.minor.alumini_platform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionSuggestionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String userId;
    private String name;
    private String profilePhoto;
    private String branch;
    private Integer graduationYear;
    private Integer mutualConnections;
    private Integer recommendationScore;
}
