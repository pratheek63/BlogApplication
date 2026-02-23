package com.blog.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * ==========================================================
 * CommentRequest (DTO)
 * ==========================================================
 *
 * Purpose:
 * - Used to receive comment data from client (JSON request)
 * - Validated using Jakarta Validation annotations
 * - Prevents invalid data from reaching service layer
 *
 * Why use Request DTO?
 * ----------------------------------------------------------
 * ✔ Separates API input from Entity
 * ✔ Improves security
 * ✔ Avoids exposing internal structure
 * ✔ Allows validation at Controller level
 *
 * Validation:
 * - @NotNull  → Field cannot be null
 * - @NotBlank → String cannot be null or empty
 */

@Data // Lombok annotation → Generates getters, setters, toString, etc.
public class CommentRequest {

    /**
     * ID of the user posting the comment
     * Must not be null
     */
    @NotNull(message = "User ID is required")
    private Integer userId;

    /**
     * ID of the blog on which comment is posted
     * Must not be null
     */
    @NotNull(message = "Blog ID is required")
    private Integer blogId;

    /**
     * Comment content
     * Must not be null or empty
     */
    @NotBlank(message = "Comment cannot be empty")
    private String comment;
}
