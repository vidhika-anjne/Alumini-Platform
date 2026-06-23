package com.minor.alumini_platform.dto.engagement;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

public class UpdateCommentRequest {
    @NotBlank(message = "Comment content cannot be empty")
    @Size(max = 2000, message = "Comment is too long")
    private String content;

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
