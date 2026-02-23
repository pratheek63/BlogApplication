package com.blog.response;

import lombok.AllArgsConstructor;
import lombok.Data;

/*
 * ==========================================================
 * ApiResponse<T> (Generic Response Wrapper)
 * ==========================================================
 *
 * Purpose:
 * - Used to standardize all API responses
 * - Ensures every response has same structure
 * - Improves consistency between backend and frontend
 *
 * Why use ApiResponse?
 * ----------------------------------------------------------
 * ✔ Keeps response format consistent
 * ✔ Makes frontend integration easier
 * ✔ Supports both success and error responses
 * ✔ Uses Generics (<T>) to handle any type of data
 *
 * Structure of Response:
 * {
 *   "status": "success/failure",
 *   "message": "Response message",
 *   "data": Actual response object
 * }
 */

@Data  // Lombok → Generates getters, setters, toString, equals, hashCode
@AllArgsConstructor  // Lombok → Generates constructor with all fields
public class ApiResponse<T> {

    /*
     * Status of the API call
     * Example: "success" or "failure"
     */
    private String status;

    /*
     * Message describing the result
     * Example: "Blog created successfully"
     */
    private String message;

    /*
     * Generic data field
     * Can hold any type (BlogDTO, List<BlogDTO>, String, etc.)
     */
    private T data;
}
