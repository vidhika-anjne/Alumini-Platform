package com.minor.alumini_platform.dto.engagement;

import java.util.List;

public class CommentListResponse {
    private List<CommentResponse> comments;
    private Long nextCursor;
    private boolean hasMore;

    public CommentListResponse(List<CommentResponse> comments, Long nextCursor, boolean hasMore) {
        this.comments = comments;
        this.nextCursor = nextCursor;
        this.hasMore = hasMore;
    }

    public List<CommentResponse> getComments() { return comments; }
    public void setComments(List<CommentResponse> comments) { this.comments = comments; }

    public Long getNextCursor() { return nextCursor; }
    public void setNextCursor(Long nextCursor) { this.nextCursor = nextCursor; }

    public boolean isHasMore() { return hasMore; }
    public void setHasMore(boolean hasMore) { this.hasMore = hasMore; }
}
