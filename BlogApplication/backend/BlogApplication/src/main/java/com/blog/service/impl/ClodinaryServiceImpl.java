package com.blog.service.impl;

import java.io.IOException;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.blog.exception.BlogException;
import com.blog.service.ICloudinaryService;
import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

/*
 * ==========================================================
 * CloudinaryServiceImpl
 * ==========================================================
 *
 * Purpose:
 *  - Handles file upload and delete operations using Cloudinary
 *  - Used for uploading blog images or profile images
 *  - Wraps Cloudinary SDK inside service layer
 *
 * Why Service Layer?
 *  - Keeps controller clean
 *  - Handles exception properly
 *  - Separates external API logic from business logic
 */

@Service  // Marks this class as a Spring Service component
public class ClodinaryServiceImpl implements ICloudinaryService {

    // Injecting Cloudinary bean (configured separately)
    @Autowired
    private Cloudinary cloudinary;


    /*
     * Uploads file to Cloudinary
     *
     * @param file - Multipart file received from client
     * @return Map containing upload result (URL, public_id, etc.)
     *
     * If upload fails:
     *  → Throws custom BlogException
     */
    @Override
    public Map uploadFile(MultipartFile file) {
        try {
            // Upload file to Cloudinary
            return cloudinary.uploader()
                    .upload(file.getBytes(), ObjectUtils.emptyMap());

        } catch (IOException e) {

            // Print stack trace for debugging
            e.printStackTrace();

            // Throw custom exception if upload fails
            throw new BlogException(
                    "Failed to Upload file",
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }


    /*
     * Deletes file from Cloudinary
     *
     * @param publicId - Unique identifier of file in Cloudinary
     * @return true if deletion successful, false otherwise
     *
     * If deletion fails:
     *  → Throws custom BlogException
     */
    @Override
    public boolean deleteFile(String publicId) {
        try {

            // Call Cloudinary API to delete file
            Map result = cloudinary.uploader()
                    .destroy(publicId, ObjectUtils.emptyMap());

            // Check if deletion result is "ok"
            return "ok".equals(result.get("result"));

        } catch (IOException e) {

            // Print stack trace for debugging
            e.printStackTrace();

            // Throw custom exception if delete fails
            throw new BlogException(
                    "Failed to delete file",
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}
