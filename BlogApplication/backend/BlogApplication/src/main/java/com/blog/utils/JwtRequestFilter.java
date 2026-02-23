package com.blog.utils;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.blog.service.CustomUserDetailsService;

import java.io.IOException;
import java.util.Collection;

@Component // ✅ Makes this filter a Spring Bean
public class JwtRequestFilter extends OncePerRequestFilter {

    // 🔐 JwtUtil is used to:
    // - Extract subject (email) from token
    // - Validate token signature
    private final JwtUtil jwtUtil;

    // 👤 Used to load user details from database
    private final CustomUserDetailsService customUserDetailsService;


    // ✅ Constructor Injection (Best Practice)
    public JwtRequestFilter(JwtUtil jwtUtil, CustomUserDetailsService userDetailsService) {
        this.jwtUtil = jwtUtil;
        this.customUserDetailsService = userDetailsService;
    }



    // ==========================================================
    // 🔹 MAIN FILTER METHOD (Runs on Every Request)
    // ==========================================================
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain)
            throws ServletException, IOException {

        // 🔎 Step 1: Get Authorization header
        final String authorizationHeader = request.getHeader("Authorization");

        // If header exists
        if (authorizationHeader != null) {

            String email = null;
            String jwt = null;

            // 🔐 Step 2: Check if header starts with "Bearer "
            if (authorizationHeader.startsWith("Bearer ")) {

                // Remove "Bearer " (first 7 characters)
                jwt = authorizationHeader.substring(7);

                // Extract email (subject) from token
                email = jwtUtil.extractSubject(jwt);
            }

            // 🔎 Step 3: If email extracted AND no authentication already set
            if (email != null &&
                SecurityContextHolder.getContext().getAuthentication() == null) {

                // 👤 Step 4: Load user from database
                UserDetails userDetails =
                        customUserDetailsService.loadUserByUsername(email);

                // 📌 Get user roles/authorities
                Collection<? extends GrantedAuthority> authorities =
                        userDetails.getAuthorities() != null
                                ? userDetails.getAuthorities()
                                : null;

                // 🔑 Step 5: Create Authentication Object
                var authToken =
                        new org.springframework.security.authentication
                                .UsernamePasswordAuthenticationToken(
                                        userDetails,
                                        null,
                                        authorities
                                );

                // Attach request details (IP, session, etc.)
                authToken.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                // 🛡 Step 6: Set Authentication in Security Context
                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authToken);
            }
        }

        // ⏭ Continue request processing
        chain.doFilter(request, response);
    }
}
