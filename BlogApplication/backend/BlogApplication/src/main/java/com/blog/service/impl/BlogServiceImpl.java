package com.blog.service.impl;

import java.util.Arrays;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.blog.entity.Blog;
import com.blog.repo.BlogRepository;
import com.blog.service.IBlogService;

/*
 * ==========================================================
 * BlogServiceImpl
 * ==========================================================
 *
 * Purpose:
 * - Contains business logic related to Blog
 * - Acts as middle layer between Controller and Repository
 * - Handles search, pagination, and CRUD operations
 */

@Service  // Marks this class as Service component
public class BlogServiceImpl implements IBlogService {

    @Autowired
    private BlogRepository blogRepository;  // Injecting repository


    /*
     * Create a new blog
     */
    @Override
    public Blog create(Blog blog) {
        return blogRepository.save(blog);
    }


    /*
     * Fetch all blogs with optional hashtag search
     */
    @Override
    public Page<Blog> findAll(String searchtags, Pageable pageable) {

        System.out.println(searchtags);

        // If no search tags → return all blogs
        return (searchtags == null || searchtags == "")
                ? blogRepository.findAll(pageable)

                // If search tags exist → search using REGEX
                : blogRepository.findByHashTagsContaining(
                        Arrays.stream(searchtags.split(","))  // Split by comma
                                .map(tag -> tag)
                                .map(Pattern::quote)           // Escape special regex characters
                                .collect(Collectors.joining("|")), // Join using OR operator
                        pageable);
    }


    /*
     * Update existing blog
     */
    @Override
    public Blog update(Blog blog) {
        return blogRepository.save(blog);
    }


    /*
     * Find blogs written by a specific user
     */
    @Override
    public Page<Blog> findByUserId(Integer userId, Pageable pageable) {
        return blogRepository.findByUser(userId, pageable);
    }


    /*
     * Find blog by ID
     */
    @Override
    public Blog findById(Integer blogId) {
        return blogRepository.findById(blogId).orElse(null);
    }


    /*
     * Delete blog by ID
     */
    @Override
    public void deleteById(Integer id) {
        blogRepository.deleteById(id);
    }
}
