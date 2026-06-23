package com.minor.alumini_platform.dto.engagement;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

public class CreateCommentRequest {
    @NotBlank(message = "Comment content cannot be empty")
    @Size(max = 2000, message = "Comment is too long")
    private String content;

    private Long parentId;

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }
}
