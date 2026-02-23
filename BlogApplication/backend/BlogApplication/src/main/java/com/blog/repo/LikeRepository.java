package com.blog.repo;   // Repository layer package

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.blog.entity.BlogLike;

import jakarta.transaction.Transactional;


// This repository handles database operations for BlogLike entity
public interface LikeRepository extends JpaRepository<BlogLike, Integer> {

    
    /*
     * This query checks whether a like already exists
     * for a specific user and blog.
     * 
     * It returns TRUE if like exists, otherwise FALSE.
     */
    @Query("SELECT COUNT(l)>0 FROM BlogLike l WHERE l.user.id = :userId AND l.blog.id = :blogId")
    public boolean existsByUserIdAndBlogId(Integer userId,Integer blogId);
    
    
    /*
     * This query fetches all likes for a specific blog.
     * Used for pagination.
     */
    @Query("SELECT l FROM BlogLike l WHERE l.blog.id = :blogId")
    public Page<BlogLike> getAllLikeByBlogId(Integer blogId , Pageable pageable);
    
    
    /*
     * This query deletes a like made by a specific user
     * on a specific blog.
     * 
     * @Modifying → Required for DELETE or UPDATE queries
     * @Transactional → Required because it modifies database
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM BlogLike l WHERE l.user.id = :userId AND l.blog.id = :blogId")
    public void deleteLikeByUserIdAndBlogId(Integer userId,Integer blogId);
    
}
