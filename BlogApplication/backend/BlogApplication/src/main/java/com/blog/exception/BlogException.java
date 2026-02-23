package com.blog.exception;

import org.springframework.http.HttpStatus;

/**
 * ==========================================================
 * BlogException
 * ==========================================================
 *
 * Custom Runtime Exception used for:
 * - Blog related errors
 * - Validation failures
 * - Authorization failures
 * - Business logic violations
 *
 * Why create a custom exception?
 * ----------------------------------------------------------
 * ✔ Allows attaching HTTP status code with exception
 * ✔ Enables centralized handling using @RestControllerAdvice
 * ✔ Keeps controllers clean (no try-catch everywhere)
 * ✔ Improves API error structure
 *
 * This exception is handled inside GlobalExceptionHandler.
 */

public class BlogException extends RuntimeException {

    // Recommended for Serializable classes
    private static final long serialVersionUID = 1L;

    // Stores HTTP status associated with the exception
    private HttpStatus httpStatus;

    /**
     * Constructor
     *
     * @param message    → Custom error message
     * @param httpStatus → HTTP status to return in response
     */
    public BlogException(String message, HttpStatus httpStatus) {

        // Pass error message to parent RuntimeException
        super(message);

        /*
         * If provided httpStatus is null,
         * default to INTERNAL_SERVER_ERROR (500)
         */
        this.httpStatus = (httpStatus != null)
                ? httpStatus
                : HttpStatus.INTERNAL_SERVER_ERROR;
    }

    /**
     * Getter method
     * Used by GlobalExceptionHandler
     * to return proper HTTP status
     */
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
