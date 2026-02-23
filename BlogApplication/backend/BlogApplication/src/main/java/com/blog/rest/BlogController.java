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

import com.blog.dto.BlogDTO;
import com.blog.entity.Blog;
import com.blog.entity.User;
import com.blog.exception.BlogException;
import com.blog.request.CreateBlogRequest;
import com.blog.response.ApiResponse;
import com.blog.service.CustomUserDetails;
import com.blog.service.IBlogService;
import com.blog.service.ILikeService;

import jakarta.validation.Valid;

/**
 * ==========================================================
 * BlogController
 * ==========================================================
 *
 * Handles:
 * - Create Blog
 * - Update Blog
 * - Delete Blog
 * - Get Blog by ID
 * - Get All Blogs
 * - Get Blogs by User
 *
 * Follows layered architecture:
 * Controller → Service → Repository → Database
 */

@RestController // Marks this class as REST API controller
@RequestMapping("/api/blog") // Base URL for all blog APIs
public class BlogController {

    @Autowired
    private IBlogService blogService; // Service layer for blog operations

    @Autowired
    private ILikeService likeService; // Used to check like status


    /**
     * ==========================================================
     * CREATE BLOG (JWT Required)
     * ==========================================================
     *
     * - Validates request
     * - Gets logged-in user
     * - Creates blog entity
     * - Saves blog to database
     */
    @PostMapping("/secure/create")
    public ResponseEntity<ApiResponse<?>> createBlog(
            @AuthenticationPrincipal CustomUserDetails customUserDetails, // Logged-in user from JWT
            @Valid @RequestBody CreateBlogRequest request, // Request body with validation
            BindingResult bindingResult) { // Holds validation errors

        // Check validation errors
        if (bindingResult.hasErrors()) {
            throw new BlogException("Invalid Input data", HttpStatus.BAD_REQUEST);
        }

        // Get authenticated user
        User user = customUserDetails.getUser();

        // Create new Blog entity
        Blog blog = new Blog();
        blog.setAuthor(user); // Set blog author
        blog.setTitle(request.getTitle());
        blog.setContent(request.getContent());
        blog.setHashTags(request.getHashTags());
        blog.setImg(request.getImg());
        blog.setCreatedAt(LocalDateTime.now()); // Set creation time

        // Save blog via service layer
        blogService.create(blog);

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog created Successfully", null));
    }


    /**
     * ==========================================================
     * UPDATE BLOG (JWT Required)
     * ==========================================================
     *
     * - Validates request
     * - Finds blog by ID
     * - Updates fields
     */
    @PutMapping("/secure/update/{id}")
    public ResponseEntity<ApiResponse<?>> updateBlog(
            @PathVariable Integer id, // Blog ID from URL
            @Valid @RequestBody CreateBlogRequest request,
            BindingResult bindingResult) {

        // Validate input
        if (bindingResult.hasErrors()) {
            throw new BlogException("Invalid Input data", HttpStatus.BAD_REQUEST);
        }

        // Fetch blog from database
        Blog blog = blogService.findById(id);

        if (blog == null) {
            throw new BlogException("Blog Not Found", HttpStatus.NOT_FOUND);
        }

        // Update blog fields
        blog.setTitle(request.getTitle());
        blog.setContent(request.getContent());
        blog.setHashTags(request.getHashTags());
        blog.setImg(request.getImg());

        // Save updated blog
        blogService.update(blog);

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog updated Successfully", null));
    }


    /**
     * ==========================================================
     * DELETE BLOG (JWT Required)
     * ==========================================================
     */
    @DeleteMapping("/secure/delete/{id}")
    public ResponseEntity<ApiResponse<?>> deleteBlog(@PathVariable Integer id) {

        // Fetch blog
        Blog blog = blogService.findById(id);

        if (blog == null) {
            throw new BlogException("Blog Not Found", HttpStatus.NOT_FOUND);
        }

        // Delete blog
        blogService.deleteById(id);

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog deleted Successfully", null));
    }


    /**
     * ==========================================================
     * GET BLOG BY ID (Public)
     * ==========================================================
     *
     * - Converts Entity → DTO
     * - Includes like & comment count
     * - Checks if current user liked it
     */
    @GetMapping("/public/{id}")
    public ResponseEntity<ApiResponse<?>> getBlogById(
            @AuthenticationPrincipal CustomUserDetails customUserDetails,
            @PathVariable Integer id) {

        // Fetch blog
        Blog blog = blogService.findById(id);

        if (blog == null) {
            throw new BlogException("Blog Not Found", HttpStatus.NOT_FOUND);
        }

        // Convert entity to DTO
        BlogDTO blogDTO = new BlogDTO();

        User author = blog.getAuthor();
        author.setPassword(null); // Hide password

        blogDTO.setId(blog.getId());
        blogDTO.setTitle(blog.getTitle());
        blogDTO.setContent(blog.getContent());
        blogDTO.setAuthor(author);
        blogDTO.setImg(blog.getImg());
        blogDTO.setHashTags(blog.getHashTags());
        blogDTO.setCreatedAt(blog.getCreatedAt());

        // Set like and comment counts
        blogDTO.setLikes((long) blog.getLikes().size());
        blogDTO.setComments((long) blog.getComments().size());

        // Check if logged-in user liked this blog
        blogDTO.setLiked(customUserDetails == null ? false
                : likeService.isLiked(
                        customUserDetails.getUser().getId().intValue(),
                        blog.getId().intValue()));

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog Result", blogDTO));
    }


    /**
     * ==========================================================
     * GET ALL BLOGS (Public with Pagination & Search)
     * ==========================================================
     */
    @GetMapping("/public/")
    public ResponseEntity<ApiResponse<?>> getBlogs(
            @AuthenticationPrincipal CustomUserDetails customUserDetails,
            @RequestParam(required = false, defaultValue = "") String q, // Search query
            @RequestParam(required = false, defaultValue = "0") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {

        // Create pagination configuration
        Pageable pageable = PageRequest.of(page, limit, Sort.by("id").descending());

        // Fetch paginated blogs
        Page<Blog> blogs = blogService.findAll(q, pageable);

        // Convert each blog to DTO
        Page<BlogDTO> blogsResponse = blogs.map(blog -> {

            BlogDTO dto = new BlogDTO();

            User author = blog.getAuthor();
            author.setPassword(null);

            dto.setId(blog.getId());
            dto.setTitle(blog.getTitle());
            dto.setContent(blog.getContent());
            dto.setAuthor(author);
            dto.setImg(blog.getImg());
            dto.setHashTags(blog.getHashTags());
            dto.setCreatedAt(blog.getCreatedAt());

            dto.setLikes((long) blog.getLikes().size());
            dto.setComments((long) blog.getComments().size());

            dto.setLiked(customUserDetails == null ? false
                    : likeService.isLiked(
                            customUserDetails.getUser().getId().intValue(),
                            blog.getId().intValue()));

            return dto;
        });

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog Result", blogsResponse));
    }


    /**
     * ==========================================================
     * GET BLOGS BY USER ID (Public)
     * ==========================================================
     */
    @GetMapping("/public/user/{id}")
    public ResponseEntity<ApiResponse<?>> getBlogsUserId(
            @PathVariable Integer id,
            @RequestParam(required = false, defaultValue = "0") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {

        Pageable pageable = PageRequest.of(page, limit, Sort.by("id").descending());

        Page<Blog> blogs = blogService.findByUserId(id, pageable);

        Page<BlogDTO> blogsResponse = blogs.map(blog -> {

            BlogDTO dto = new BlogDTO();

            User author = blog.getAuthor();
            author.setPassword(null);

            dto.setId(blog.getId());
            dto.setTitle(blog.getTitle());
            dto.setContent(blog.getContent());
            dto.setAuthor(author);
            dto.setImg(blog.getImg());
            dto.setHashTags(blog.getHashTags());

            dto.setLikes((long) blog.getLikes().size());
            dto.setComments((long) blog.getComments().size());

            return dto;
        });

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Blog Result", blogsResponse));
    }
}
