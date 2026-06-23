package com.minor.alumini_platform.service;

import com.minor.alumini_platform.dto.engagement.LikeResponse;
import com.minor.alumini_platform.model.Post;
import com.minor.alumini_platform.model.PostLike;
import com.minor.alumini_platform.repository.PostLikeRepository;
import com.minor.alumini_platform.repository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PostLikeService {

    private final PostLikeRepository postLikeRepository;
    private final PostRepository postRepository;

    public PostLikeService(PostLikeRepository postLikeRepository, PostRepository postRepository) {
        this.postLikeRepository = postLikeRepository;
        this.postRepository = postRepository;
    }

    @Transactional
    public LikeResponse likePost(Long postId, String userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (postLikeRepository.existsByPostIdAndUserId(postId, userId)) {
            return new LikeResponse(true, post.getLikeCount());
        }

        PostLike like = new PostLike(postId, userId);
        postLikeRepository.save(like);
        
        postRepository.incrementLikeCount(postId);
        
        return new LikeResponse(true, post.getLikeCount() + 1);
    }

    @Transactional
    public LikeResponse unlikePost(Long postId, String userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        postLikeRepository.findByPostIdAndUserId(postId, userId)
                .ifPresent(like -> {
                    postLikeRepository.delete(like);
                    postRepository.decrementLikeCount(postId);
                });

        // Fetch fresh count or calculate
        int currentCount = Math.max(0, post.getLikeCount() - (postLikeRepository.existsByPostIdAndUserId(postId, userId) ? 0 : 1));
        // Note: Simple decrement is fine if we match previous state.
        
        return new LikeResponse(false, post.getLikeCount() > 0 ? post.getLikeCount() - 1 : 0);
    }

    public boolean hasUserLiked(Long postId, String userId) {
        return postLikeRepository.existsByPostIdAndUserId(postId, userId);
    }

    public int getLikeCount(Long postId) {
        return postRepository.findById(postId)
                .map(Post::getLikeCount)
                .orElse(0);
    }
}
