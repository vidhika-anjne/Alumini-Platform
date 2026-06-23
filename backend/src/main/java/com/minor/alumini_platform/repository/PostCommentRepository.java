package com.minor.alumini_platform.repository;

import com.minor.alumini_platform.model.PostComment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostCommentRepository extends JpaRepository<PostComment, Long> {

    // Cursor-based: fetch comments for a post where id < cursor (assuming descending order)
    @Query("SELECT c FROM PostComment c WHERE c.postId = :postId AND c.deletedAt IS NULL AND (:cursor IS NULL OR c.id < :cursor) ORDER BY c.id DESC")
    List<PostComment> findCommentsWithCursor(@Param("postId") Long postId, @Param("cursor") Long cursor, Pageable pageable);

    long countByPostIdAndDeletedAtIsNull(Long postId);
}
