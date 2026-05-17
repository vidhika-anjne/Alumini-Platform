package com.minor.alumini_platform.chat.dto;

import java.util.List;

public class CursorPageResponse<T> {
    public List<T> items;
    public String nextCursor;
    public boolean hasMore;

    public static <T> CursorPageResponse<T> of(List<T> items, String nextCursor, boolean hasMore) {
        CursorPageResponse<T> response = new CursorPageResponse<>();
        response.items = items;
        response.nextCursor = nextCursor;
        response.hasMore = hasMore;
        return response;
    }
}
