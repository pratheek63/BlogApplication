package com.blog.rest;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.blog.entity.User;
import com.blog.exception.BlogException;
import com.blog.exception.UserException;
import com.blog.request.UserSignInRequest;
import com.blog.request.UserSignupRequest;
import com.blog.response.ApiResponse;
import com.blog.response.UserProfileResponse;
import com.blog.service.CustomUserDetails;
import com.blog.service.ICloudinaryService;
import com.blog.service.IUserService;
import com.blog.utils.JwtUtil;

import jakarta.validation.Valid;

/**
 * ==========================================================
 * UserController
 * ==========================================================
 * 
 * Responsibilities:
 * - Handle user authentication (Signup & Login)
 * - Provide secure and public profile APIs
 * - Handle profile update including image upload
 * 
 * Architecture:
 * - Controller → Handles HTTP requests & validation
 * - Service → Business logic & DB interaction
 * - Security → JWT-based authentication
 */
@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private JwtUtil jwtUtil;  // Generates JWT tokens

    @Autowired
    private IUserService userService;  // Handles user-related business logic

    @Autowired
    private PasswordEncoder passwordEncoder;  // Used to hash passwords securely

    @Autowired
    private ICloudinaryService cloudinaryService;  // Handles image upload/delete


    /**
     * ==========================================================
     * USER SIGNUP (Public API)
     * ==========================================================
     * - Validates request input
     * - Checks if email already exists
     * - Encodes password
     * - Saves user to database
     * - Generates JWT token
     */
    @PostMapping("/public/signup")
    public ResponseEntity<?> userSignUp(
            @Valid @RequestBody UserSignupRequest request,
            BindingResult bindingResult) {

        // Validate request input before proceeding to service layer
        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        // Check if email already exists
        User existingUser = userService.findByEmail(request.getEmail());
        if (existingUser != null) {
            throw new UserException("Email Already Exists", HttpStatus.CONFLICT);
        }

        // Create and populate new user entity
        User user = new User();
        user.setEmail(request.getEmail());
        user.setName(request.getName());

        // Encode password before saving (never store plain text password)
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Save user to database
        user = userService.create(user);

        // Generate JWT token with basic claims
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", user.getEmail());
        claims.put("role", "user");
        claims.put("userId", user.getId());

        String token = jwtUtil.generateToken(user.getEmail(), claims);

        // Prepare response
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Account created successfully");
        response.put("token", token);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }


    /**
     * ==========================================================
     * USER SIGNIN (Public API)
     * ==========================================================
     * - Validates input
     * - Verifies email and password
     * - Generates JWT token
     */
    @PostMapping("/public/signin")
    public ResponseEntity<?> userSignIn(
            @Valid @RequestBody UserSignInRequest request,
            BindingResult bindingResult) {

        // Validate input
        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        // Fetch user by email
        User user = userService.findByEmail(request.getEmail());
        if (user == null) {
            throw new UserException("Email Not Found", HttpStatus.NOT_FOUND);
        }

        // Validate password using PasswordEncoder
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UserException("Invalid Password", HttpStatus.UNAUTHORIZED);
        }

        // Generate JWT token
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", user.getEmail());
        claims.put("role", "user");
        claims.put("userId", user.getId());

        String token = jwtUtil.generateToken(user.getEmail(), claims);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Logged in successfully");
        response.put("token", token);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }


    /**
     * ==========================================================
     * GET SECURE PROFILE (JWT Required)
     * ==========================================================
     * - Requires valid JWT
     * - JwtRequestFilter validates token
     * - Authenticated user injected using @AuthenticationPrincipal
     */
    @GetMapping("/secure/profile")
    public ResponseEntity<?> getUserProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        User user = userDetails.getUser();

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("user", user);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }


    /**
     * ==========================================================
     * GET PUBLIC PROFILE BY ID
     * ==========================================================
     * - Accessible without authentication
     * - Returns limited user information using DTO
     */
    @GetMapping("/public/profile/{id}")
    public ResponseEntity<ApiResponse<?>> getUserProfile(@PathVariable Integer id) {

        User user = userService.findById(id);
        if (user == null) {
            throw new BlogException("User not found", HttpStatus.NOT_FOUND);
        }

        // Convert entity to DTO (hide sensitive fields)
        UserProfileResponse userDTO = new UserProfileResponse();
        userDTO.setId(user.getId());
        userDTO.setName(user.getName());
        userDTO.setEmail(user.getEmail());
        userDTO.setPassword(null);
        userDTO.setBlogsCount(user.getBlogs().size());
        userDTO.setImg(user.getProfileImgUrl());

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Profile Data", userDTO));
    }


    /**
     * ==========================================================
     * UPDATE PROFILE (JWT Required)
     * ==========================================================
     * - Only authenticated user can update their profile
     * - Optional image upload
     * - Deletes old image if replaced
     * - Updates name and image
     */
    @PutMapping(value = "/secure/update",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<?>> updateUserProfile(

            @AuthenticationPrincipal CustomUserDetails userDetails,

            @RequestParam(name = "img", required = false)
            MultipartFile imageFile,

            @RequestParam String name,
            @RequestParam String isChanged,
            @RequestParam Integer userId) {

        // Ensure logged-in user matches requested user ID
        if (!userDetails.getUser().getId().equals(userId.longValue())) {
            throw new BlogException("Unauthorized", HttpStatus.UNAUTHORIZED);
        }

        User user = userService.findById(userId);
        if (user == null) {
            throw new BlogException("User not found", HttpStatus.NOT_FOUND);
        }

        // Restrict image size (Max 2MB)
        if (imageFile != null && imageFile.getSize() > 2 * 1024 * 1024) {
            throw new BlogException("Image size must be less than 2MB",
                    HttpStatus.BAD_REQUEST);
        }

        // Handle image replacement
        if ("true".equalsIgnoreCase(isChanged)) {

            // Delete old image if exists
            if (user.getProfileImgUrlPublicId() != null) {
                cloudinaryService.deleteFile(user.getProfileImgUrlPublicId());
                user.setProfileImgUrl(null);
                user.setProfileImgUrlPublicId(null);
            }

            // Upload new image
            if (imageFile != null) {
                Map<?, ?> uploadResult = cloudinaryService.uploadFile(imageFile);
                user.setProfileImgUrl((String) uploadResult.get("secure_url"));
                user.setProfileImgUrlPublicId((String) uploadResult.get("public_id"));
            }
        }

        // Update name
        user.setName(name);

        userService.update(user);

        return ResponseEntity.ok(
                new ApiResponse<>("success",
                        "Profile Updated Successfully", null));
    }
}
