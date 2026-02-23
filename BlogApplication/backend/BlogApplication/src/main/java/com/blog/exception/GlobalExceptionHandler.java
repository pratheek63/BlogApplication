package com.blog.exception;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * ==========================================================
 * GlobalExceptionHandler
 * ==========================================================
 *
 * Purpose:
 * - Handles all custom exceptions globally
 * - Returns structured JSON error responses
 * - Avoids writing try-catch in every controller
 *
 * Annotation:
 * @RestControllerAdvice
 * → Applies to all controllers in the application
 * → Automatically catches exceptions
 *
 * Flow:
 * Controller throws Custom Exception
 *        ↓
 * GlobalExceptionHandler catches it
 *        ↓
 * Returns formatted error response
 */

@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * ==========================================================
     * Handle UserException
     * ==========================================================
     *
     * This method will automatically execute
     * whenever UserException is thrown anywhere
     * in the application.
     */
    @ExceptionHandler(UserException.class)
    public ResponseEntity<Map<String, Object>> handleUserException(UserException userException) {

        // Create response body
        Map<String, Object> errorResponse = new HashMap<>();

        errorResponse.put("result", "failure"); // Indicates request failed
        errorResponse.put("type", "User Exception"); // Exception type
        errorResponse.put("message", userException.getMessage()); // Error message
        errorResponse.put("timestamp", LocalDateTime.now()); // Error time
        errorResponse.put("httpStatus", userException.getHttpStatus().toString()); // HTTP status

        // Return structured response with proper HTTP status
        return new ResponseEntity<>(errorResponse, userException.getHttpStatus());
    }


    /**
     * ==========================================================
     * Handle BlogException
     * ==========================================================
     *
     * This method handles Blog-related errors.
     */
    @ExceptionHandler(BlogException.class)
    public ResponseEntity<Map<String, Object>> handleBlogException(BlogException blogException) {

        Map<String, Object> errorResponse = new HashMap<>();

        errorResponse.put("result", "failure");
        errorResponse.put("type", "Blog Exception");
        errorResponse.put("message", blogException.getMessage());
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("httpStatus", blogException.getHttpStatus().toString());

        return new ResponseEntity<>(errorResponse, blogException.getHttpStatus());
    }
}
