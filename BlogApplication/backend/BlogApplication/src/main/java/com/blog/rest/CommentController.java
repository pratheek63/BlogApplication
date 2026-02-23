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

import com.blog.dto.BlogCommentDTO;
import com.blog.entity.Blog;
import com.blog.entity.BlogComment;
import com.blog.entity.User;
import com.blog.exception.BlogException;
import com.blog.request.CommentRequest;
import com.blog.response.ApiResponse;
import com.blog.service.CustomUserDetails;
import com.blog.service.IBlogService;
import com.blog.service.ICommentService;
import com.blog.service.IUserService;

import jakarta.validation.Valid;

/**
 * ==========================================================
 * CommentController
 * ==========================================================
 *
 * Responsibilities:
 * - Add comment to blog (JWT Required)
 * - Get all comments of a blog (Public API)
 *
 * Architecture:
 * Controller → Validation & HTTP handling
 * Service → Business logic
 * Repository → Database interaction
 *
 * Security:
 * - Secure endpoints use JWT
 * - Logged-in user retrieved using @AuthenticationPrincipal
 */

@RestController
@RequestMapping("/api/comment")
public class CommentController {

    @Autowired
    private IUserService userService;   // Handles user operations

    @Autowired
    private IBlogService blogService;   // Handles blog operations

    @Autowired
    private ICommentService commentService; // Handles comment operations


    /**
     * ==========================================================
     * ADD COMMENT (JWT Required)
     * ==========================================================
     *
     * Flow:
     * - Validate request data
     * - Ensure logged-in user matches request userId
     * - Validate blog & user existence
     * - Create comment entity
     * - Save comment to database
     */
    @PostMapping("/secure/create")
    public ResponseEntity<ApiResponse<?>> postComment(
            @AuthenticationPrincipal CustomUserDetails customUserDetails,
            @Valid @RequestBody CommentRequest request,
            BindingResult bindingResult) {

        // Validate input fields using @Valid
        if (bindingResult.hasErrors()) {
            throw new BlogException("Invalid Input Data", HttpStatus.BAD_REQUEST);
        }

        // Get authenticated user from SecurityContext
        User authUser = customUserDetails.getUser();

        // Ensure user can only comment using their own userId
        if (!authUser.getId().equals(request.getUserId().longValue())) {
            throw new BlogException("Unauthorized", HttpStatus.UNAUTHORIZED);
        }

        // Validate user existence in database
        User findUser = userService.findById(request.getUserId());
        if (findUser == null) {
            throw new BlogException("User Not Found", HttpStatus.NOT_FOUND);
        }

        // Validate blog existence
        Blog findBlog = blogService.findById(request.getBlogId());
        if (findBlog == null) {
            throw new BlogException("Blog Not Found", HttpStatus.NOT_FOUND);
        }

        // Create new BlogComment entity
        BlogComment comment = new BlogComment();
        comment.setBlog(findBlog);
        comment.setComment(request.getComment());
        comment.setCreatedAt(LocalDateTime.now());
        comment.setUser(findUser);

        // Save comment via service layer
        commentService.create(comment);

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Comment Added successfully", null));
    }


    /**
     * ==========================================================
     * GET ALL COMMENTS OF A BLOG (Public)
     * ==========================================================
     *
     * - No authentication required
     * - Supports pagination
     * - Returns DTO instead of entity
     *
     * Example:
     * /api/comment/public/blog?id=1&page=0&limit=10
     */
    @GetMapping("/public/blog")
    public ResponseEntity<ApiResponse<?>> getAllCommentOfBlog(
            @RequestParam Integer id, // Blog Id
            @RequestParam(required = false, defaultValue = "0") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {

        // Create pagination configuration
        Pageable pageable = PageRequest.of(
                page,
                limit,
                Sort.by("id").descending());

        // Fetch paginated comments from service
        Page<BlogCommentDTO> comments = commentService
                .getAllCommentByBlog(id, pageable)
                .map(comment -> {

                    // Convert entity to DTO
                    BlogCommentDTO commentDTO = new BlogCommentDTO();
                    commentDTO.setId(comment.getId());
                    commentDTO.setBlogId(id);
                    commentDTO.setComment(comment.getComment());
                    commentDTO.setCreatedAt(comment.getCreatedAt());
                    commentDTO.setUserId(comment.getUser().getId().intValue());
                    commentDTO.setUserName(comment.getUser().getName());

                    return commentDTO;
                });

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Comments for Blog", comments));
    }
}
