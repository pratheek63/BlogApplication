package com.blog.exception;

import org.springframework.http.HttpStatus;

/**
 * ==========================================================
 * UserException
 * ==========================================================
 *
 * Custom Runtime Exception used for:
 * - User related errors
 * - Authentication failures
 * - Validation errors
 *
 * Why Custom Exception?
 * - Allows us to attach HTTP status with error
 * - Makes error handling clean and centralized
 * - Avoids using generic exceptions everywhere
 *
 * This exception will typically be handled
 * inside a Global Exception Handler (@ControllerAdvice)
 */

public class UserException extends RuntimeException {

    // Recommended for Serializable classes->//If both versions have same ID → Deserialization allowed
	//If different → Exception thrown
    private static final long serialVersionUID = 1L;

    // Stores HTTP status associated with this exception
    private HttpStatus httpStatus;

    /**
     * Constructor
     *
     * @param message    → Error message
     * @param httpStatus → HTTP status to return
     */
    public UserException(String message, HttpStatus httpStatus) {

        // Pass message to parent RuntimeException
        super(message);

        /*
         * If httpStatus is null,
         * default to INTERNAL_SERVER_ERROR (500)
         */
        this.httpStatus = (httpStatus != null)
                ? httpStatus
                : HttpStatus.INTERNAL_SERVER_ERROR;
    }

    /**
     * Getter method
     * Used by Global Exception Handler
     * to return correct HTTP status
     */
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
