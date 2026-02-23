// Import axios library for making HTTP requests
import axios from "axios";

/**
 * ==========================================================
 * BASE API URL
 * ==========================================================
 * This is the main backend URL.
 * All API calls in this project will use this as base.
 * 
 * Example:
 * axiosInstance.get("/user/profile")
 * 
 * Final URL becomes:
 * http://localhost:8085/api/user/profile
 */
export const API_URL = "http://localhost:8085/api";


/**
 * ==========================================================
 * GLOBAL ERROR MESSAGE HANDLER
 * ==========================================================
 * This function extracts meaningful error message from backend.
 * 
 * Backend usually returns:
 * {
 *   error: "Invalid Password"
 * }
 * 
 * If backend error exists → return it
 * Else → return default fallback message
 */
export const getErrorMessage = (error) => {

  return error?.response?.data?.error
    ? error?.response?.data?.error
    : "Something went Wrong";
};


/**
 * ==========================================================
 * CREATE CUSTOM AXIOS INSTANCE
 * ==========================================================
 * Instead of using axios directly everywhere,
 * we create a reusable instance.
 * 
 * Why?
 * - Define baseURL once
 * - Attach interceptors (JWT token)
 * - Maintain clean architecture
 */
const apiClient = axios.create({
  baseURL: API_URL  // Attach base URL to all requests
});


/**
 * ==========================================================
 * REQUEST INTERCEPTOR
 * ==========================================================
 * Interceptors allow modification of request before sending.
 * 
 * This runs BEFORE every API request.
 * 
 * Purpose:
 * Automatically attach JWT token to Authorization header.
 */
apiClient.interceptors.request.use(

  // This function runs before request is sent
  (config) => {

    // Get JWT token from localStorage
    const token = localStorage.getItem('token');

    // If token exists → attach it to request header
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Return modified request configuration
    return config;
  },

  // If request setup fails → reject promise
  (error) => {
    return Promise.reject(error);
  }
);


/**
 * ==========================================================
 * EXPORT AXIOS INSTANCE
 * ==========================================================
 * Now we export this configured axios instance.
 * 
 * Anywhere in the project we use:
 * 
 * axiosInstance.get(...)
 * axiosInstance.post(...)
 * 
 * Token will automatically be included.
 */
export const axiosInstance = apiClient;
