package com.blog.rest;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import com.blog.dto.BlogLikeDTO;
import com.blog.entity.Blog;
import com.blog.entity.BlogLike;
import com.blog.entity.User;
import com.blog.exception.BlogException;
import com.blog.request.LikeRequest;
import com.blog.response.ApiResponse;
import com.blog.service.CustomUserDetails;
import com.blog.service.IBlogService;
import com.blog.service.ILikeService;
import com.blog.service.IUserService;

import jakarta.validation.Valid;

/**
 * ==========================================================
 * LikeController
 * ==========================================================
 *
 * Responsibilities:
 * - Like a blog
 * - Dislike a blog
 * - Get all likes of a blog (with pagination)
 *
 * Security:
 * - Like & Dislike require JWT authentication
 * - Uses @AuthenticationPrincipal to get logged-in user
 *
 * Architecture:
 * Controller → Validation & HTTP handling
 * Service → Business logic
 * Repository → Database interaction
 */

@RestController
@RequestMapping("/api/like")
public class LikeController {

    @Autowired
    private IBlogService blogService;   // Handles blog-related operations

    @Autowired
    private ILikeService likeService;   // Handles like-related operations

    @Autowired
    private IUserService userService;   // Handles user-related operations


    /**
     * ==========================================================
     * LIKE A BLOG (JWT Required)
     * ==========================================================
     * Flow:
     * - Validate request
     * - Ensure logged-in user matches request userId
     * - Check if already liked
     * - Validate blog & user existence
     * - Create new BlogLike entry
     */
    @PostMapping("/secure/create")
    public ResponseEntity<ApiResponse<?>> likeBlog(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody LikeRequest request,
            BindingResult bindingResult) {

        // Get authenticated user from SecurityContext
        User authUser = userDetails.getUser();

        // Validate input
        if (bindingResult.hasErrors()) {
            throw new BlogException("Invalid Input", HttpStatus.BAD_REQUEST);
        }

        // Ensure user can only like using their own ID
        if (!authUser.getId().equals(request.getUserId().longValue())) {
            throw new BlogException("Unauthorized", HttpStatus.UNAUTHORIZED);
        }

        // Check if blog is already liked
        boolean alreadyLiked = likeService.isLiked(
                request.getUserId(),
                request.getBlogId());

        if (alreadyLiked) {
            throw new BlogException("Blog Already Liked", HttpStatus.BAD_REQUEST);
        }

        // Validate blog existence
        Blog blog = blogService.findById(request.getBlogId());
        if (blog == null) {
            throw new BlogException("Blog Not Found", HttpStatus.NOT_FOUND);
        }

        // Validate user existence
        User user = userService.findById(request.getUserId());
        if (user == null) {
            throw new BlogException("User Not Found", HttpStatus.NOT_FOUND);
        }

        // Create new BlogLike entity
        BlogLike newLike = new BlogLike();
        newLike.setBlog(blog);
        newLike.setUser(user);
        newLike.setCreatedAt(LocalDateTime.now());

        likeService.create(newLike);

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog Liked successfully", null));
    }


    /**
     * ==========================================================
     * DISLIKE A BLOG (JWT Required)
     * ==========================================================
     * Flow:
     * - Validate request
     * - Ensure logged-in user matches request userId
     * - Check if blog is already liked
     * - Delete like entry
     */
    @PostMapping("/secure/dislike")
    public ResponseEntity<ApiResponse<?>> disLikeBlog(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody LikeRequest request,
            BindingResult bindingResult) {

        User authUser = userDetails.getUser();

        if (bindingResult.hasErrors()) {
            throw new BlogException("Invalid Input", HttpStatus.BAD_REQUEST);
        }

        if (!authUser.getId().equals(request.getUserId().longValue())) {
            throw new BlogException("Unauthorized", HttpStatus.UNAUTHORIZED);
        }

        boolean alreadyLiked = likeService.isLiked(
                request.getUserId(),
                request.getBlogId());

        if (!alreadyLiked) {
            throw new BlogException("Blog is not liked yet", HttpStatus.NOT_FOUND);
        }

        // Validate blog existence
        Blog blog = blogService.findById(request.getBlogId());
        if (blog == null) {
            throw new BlogException("Blog Not Found", HttpStatus.NOT_FOUND);
        }

        // Validate user existence
        User user = userService.findById(request.getUserId());
        if (user == null) {
            throw new BlogException("User Not Found", HttpStatus.NOT_FOUND);
        }

        // Remove like entry
        likeService.deleteByUserIdAndBlogId(
                request.getUserId(),
                request.getBlogId());

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog Disliked successfully", null));
    }


    /**
     * ==========================================================
     * GET ALL LIKES OF A BLOG (Public)
     * ==========================================================
     *
     * - No authentication required
     * - Supports pagination
     * - Returns DTO instead of entity
     *
     * Request Example:
     * /api/like/public?id=1&page=0&limit=10
     */
    @PostMapping("/public/")
    public ResponseEntity<ApiResponse<?>> getAllLikeByBlog(
            @RequestParam Integer id,
            @RequestParam(required = false, defaultValue = "0") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {

        // Create pagination & sorting configuration
        Pageable pageable = PageRequest.of(
                page,
                limit,
                Sort.by("id").descending());

        // Fetch paginated likes from service
        Page<BlogLikeDTO> likes = likeService
                .getAllLikeOfBlog(id, pageable)
                .map(like -> {

                    // Convert entity to DTO
                    BlogLikeDTO dto = new BlogLikeDTO();
                    dto.setId(like.getId());
                    dto.setBlogId(like.getBlog().getId().intValue());
                    dto.setUser(like.getUser().getName());
                    dto.setUserId(like.getUser().getId().intValue());

                    return dto;
                });

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Likes fetched successfully", likes));
    }
}
