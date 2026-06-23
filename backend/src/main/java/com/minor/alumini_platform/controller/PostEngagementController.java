package com.minor.alumini_platform.controller;

import com.minor.alumini_platform.dto.engagement.*;
import com.minor.alumini_platform.service.PostCommentService;
import com.minor.alumini_platform.service.PostLikeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class PostEngagementController {

    private final PostLikeService postLikeService;
    private final PostCommentService postCommentService;

    public PostEngagementController(PostLikeService postLikeService, PostCommentService postCommentService) {
        this.postLikeService = postLikeService;
        this.postCommentService = postCommentService;
    }

    // --- LIKE APIs ---

    @PostMapping("/posts/{postId}/like")
    public ResponseEntity<LikeResponse> likePost(@PathVariable Long postId, Authentication auth) {
        String userId = auth.getName();
        return ResponseEntity.ok(postLikeService.likePost(postId, userId));
    }

    @DeleteMapping("/posts/{postId}/like")
    public ResponseEntity<LikeResponse> unlikePost(@PathVariable Long postId, Authentication auth) {
        String userId = auth.getName();
        return ResponseEntity.ok(postLikeService.unlikePost(postId, userId));
    }

    @GetMapping("/posts/{postId}/likes/count")
    public ResponseEntity<Integer> getLikeCount(@PathVariable Long postId) {
        return ResponseEntity.ok(postLikeService.getLikeCount(postId));
    }

    @GetMapping("/posts/{postId}/liked")
    public ResponseEntity<LikeResponse> getLikedStatus(@PathVariable Long postId, Authentication auth) {
        String userId = auth.getName();
        boolean liked = postLikeService.hasUserLiked(postId, userId);
        int count = postLikeService.getLikeCount(postId);
        return ResponseEntity.ok(new LikeResponse(liked, count));
    }

    // --- COMMENT APIs ---

    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long postId,
            @Valid @RequestBody CreateCommentRequest request,
            Authentication auth) {
        String userId = auth.getName();
        return ResponseEntity.ok(postCommentService.addComment(postId, userId, request));
    }

    @GetMapping("/posts/{postId}/comments")
    public ResponseEntity<CommentListResponse> getComments(
            @PathVariable Long postId,
            @RequestParam(required = false) Long cursor,
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(postCommentService.getComments(postId, cursor, limit));
    }

    @PatchMapping("/comments/{commentId}")
    public ResponseEntity<CommentResponse> updateComment(
            @PathVariable Long commentId,
            @Valid @RequestBody UpdateCommentRequest request,
            Authentication auth) {
        String userId = auth.getName();
        return ResponseEntity.ok(postCommentService.updateComment(commentId, userId, request));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable Long commentId, Authentication auth) {
        String userId = auth.getName();
        postCommentService.deleteComment(commentId, userId);
        return ResponseEntity.noContent().build();
    }
}
