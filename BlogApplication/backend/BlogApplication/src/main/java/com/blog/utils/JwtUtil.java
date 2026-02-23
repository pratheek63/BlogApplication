package com.blog.utils;

import java.util.Date;
import java.util.Map;

import javax.crypto.SecretKey;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.blog.exception.UserException;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Component // ✅ Makes this class a Spring Bean (Managed by Spring Container)
public class JwtUtil {

    // 🔐 SECRET KEY used to sign and verify JWT
    // Uses HMAC SHA-256 algorithm
    // Must be kept confidential
    // ⚠ In production, store in:
    //    - application.properties
    //    - environment variables
    //    - Never hardcode like this
    private final SecretKey SECRET_KEY =
            Keys.hmacShaKeyFor("cgsdhjcvdfbvmbfgyuguyuydvbkfdbkjvbdkjfbvkjfdbvkjfd".getBytes());



    // ==========================================================
    // 🔹 METHOD 1: GENERATE TOKEN
    // ==========================================================
    // 👉 Purpose:
    //    - Create JWT Token
    //    - Add claims (extra data)
    //    - Return token as String
    public String generateToken(String email, Map<String, Object> tokenClaims) {

        // Claims = Extra data stored inside JWT payload
        // Example:
        // claims.put("role", "USER");
        // claims.put("userId", 10);
        Map<String, Object> claims = tokenClaims;

        return Jwts.builder()                 // Start building JWT
                .setClaims(claims)            // Add custom claims
                .setSubject(email)            // Main identity (usually email or username)
                .setIssuedAt(new Date())      // Token creation time
                // .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60))
                // 👆 (Optional but recommended) Set expiry time (1 hour)

                .signWith(SECRET_KEY, SignatureAlgorithm.HS256)
                // Sign token using:
                // ✔ SECRET_KEY
                // ✔ HS256 Algorithm
                // Ensures:
                //    - Integrity (no modification)
                //    - Authenticity (issued by server)

                .compact();                  // Generate final JWT string
    }



    // ==========================================================
    // 🔹 METHOD 2: EXTRACT SUBJECT (EMAIL)
    // ==========================================================
    // 👉 Purpose:
    //    - Validate token
    //    - Extract email (subject)
    public String extractSubject(String token) {

        String details = null;

        try {
            details = Jwts.parserBuilder()        // Start parsing token
                    .setSigningKey(SECRET_KEY)    // Verify using same secret key
                    .build()
                    .parseClaimsJws(token)        // Parse & validate:
                                                  // ✔ Signature
                                                  // ✔ Structure
                                                  // ✔ Expiry (if set)
                    .getBody()
                    .getSubject();                // Extract subject (email)

        } catch (Exception e) {

            // If token is:
            // ❌ Tampered
            // ❌ Expired
            // ❌ Wrong signature
            // ❌ Malformed
            // Then throw 401 Unauthorized
            throw new UserException("Invalid Token", HttpStatus.UNAUTHORIZED);
        }

        return details;
    }



    // ==========================================================
    // 🔹 METHOD 3: EXTRACT ALL CLAIMS
    // ==========================================================
    // 👉 Purpose:
    //    - Validate token
    //    - Return full payload data
    public Map<String, Object> extractClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(SECRET_KEY)   // Verify signature
                .build()
                .parseClaimsJws(token)       // Parse token
                .getBody();                  // Return all claims
    }
}

//During Signup:
//User signs up
//↓
//generateToken()
//↓
//Token returned to frontend
//↓
//Stored in localStorage


//During Secure API Call:

//Frontend sends token in header
//↓
//Security Filter extracts token
//↓
//extractSubject()
//↓
//If valid → allow request
//If invalid → 401 error