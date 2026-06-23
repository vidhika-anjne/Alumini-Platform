package com.minor.alumini_platform.service;

import com.minor.alumini_platform.dto.engagement.CommentListResponse;
import com.minor.alumini_platform.dto.engagement.CommentResponse;
import com.minor.alumini_platform.dto.engagement.CreateCommentRequest;
import com.minor.alumini_platform.dto.engagement.UpdateCommentRequest;
import com.minor.alumini_platform.model.Alumni;
import com.minor.alumini_platform.model.PostComment;
import com.minor.alumini_platform.model.Student;
import com.minor.alumini_platform.repository.AlumniRepository;
import com.minor.alumini_platform.repository.PostCommentRepository;
import com.minor.alumini_platform.repository.PostRepository;
import com.minor.alumini_platform.repository.StudentRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PostCommentService {

    private final PostCommentRepository postCommentRepository;
    private final PostRepository postRepository;
    private final AlumniRepository alumniRepository;
    private final StudentRepository studentRepository;

    public PostCommentService(PostCommentRepository postCommentRepository, 
                              PostRepository postRepository, 
                              AlumniRepository alumniRepository, 
                              StudentRepository studentRepository) {
        this.postCommentRepository = postCommentRepository;
        this.postRepository = postRepository;
        this.alumniRepository = alumniRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public CommentResponse addComment(Long postId, String userId, CreateCommentRequest request) {
        if (!postRepository.existsById(postId)) {
            throw new RuntimeException("Post not found");
        }

        PostComment comment = new PostComment();
        comment.setPostId(postId);
        comment.setUserId(userId);
        comment.setContent(request.getContent());
        comment.setParentId(request.getParentId());
        
        PostComment saved = postCommentRepository.save(comment);
        postRepository.incrementCommentCount(postId);

        return mapToResponse(saved);
    }

    @Transactional
    public CommentResponse updateComment(Long commentId, String userId, UpdateCommentRequest request) {
        PostComment comment = postCommentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getUserId().equals(userId)) {
            throw new RuntimeException("You are not authorized to edit this comment");
        }

        if (comment.getDeletedAt() != null) {
            throw new RuntimeException("Cannot edit a deleted comment");
        }

        comment.setContent(request.getContent());
        return mapToResponse(postCommentRepository.save(comment));
    }

    @Transactional
    public void deleteComment(Long commentId, String userId) {
        PostComment comment = postCommentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getUserId().equals(userId)) {
            throw new RuntimeException("You are not authorized to delete this comment");
        }

        if (comment.getDeletedAt() == null) {
            comment.setDeletedAt(LocalDateTime.now());
            postCommentRepository.save(comment);
            postRepository.decrementCommentCount(comment.getPostId());
        }
    }

    public CommentListResponse getComments(Long postId, Long cursor, int limit) {
        List<PostComment> comments = postCommentRepository.findCommentsWithCursor(postId, cursor, PageRequest.of(0, limit + 1));
        
        boolean hasMore = comments.size() > limit;
        if (hasMore) {
            comments = comments.subList(0, limit);
        }

        List<CommentResponse> responses = comments.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        Long nextCursor = null;
        if (!comments.isEmpty() && hasMore) {
            nextCursor = comments.get(comments.size() - 1).getId();
        }

        return new CommentListResponse(responses, nextCursor, hasMore);
    }

    private CommentResponse mapToResponse(PostComment comment) {
        CommentResponse res = new CommentResponse();
        res.setId(comment.getId());
        res.setPostId(comment.getPostId());
        res.setUserId(comment.getUserId());
        res.setContent(comment.getContent());
        res.setCreatedAt(comment.getCreatedAt());
        res.setUpdatedAt(comment.getUpdatedAt());
        res.setParentId(comment.getParentId());

        // Resolve user info
        Optional<Alumni> alumni = alumniRepository.findByEnrollmentNumber(comment.getUserId());
        if (alumni.isPresent()) {
            res.setUserName(alumni.get().getName());
            res.setUserAvatar(alumni.get().getAvatarUrl());
        } else {
            Optional<Student> student = studentRepository.findByEnrollmentNumber(comment.getUserId());
            student.ifPresent(s -> {
                res.setUserName(s.getName());
                res.setUserAvatar(s.getAvatarUrl());
            });
        }

        return res;
    }
}
