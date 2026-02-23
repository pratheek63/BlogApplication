package com.blog.repo;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.blog.entity.BlogComment;
//This repository handles database operations for BlogComment entity
public interface CommentRepository extends JpaRepository<BlogComment, Integer> {
	 /* Custom JPQL Query:
	     * This query fetches all comments that belong to a specific blog.
	     * 
	     * c → alias for BlogComment entity
	     *///c.blog.id → refers to the blog's id inside BlogComment entity
	@Query("SELECT c FROM BlogComment c WHERE blog.id= :blogId")
	Page<BlogComment> findAllCommentsByBlogId(Integer blogId,Pageable pageable);
}
