package com.blog.utils;

/*
 * ==========================================================
 *  AppProperties Class
 * ==========================================================
 *
 * 👉 Purpose:
 *     Store application-level constant values.
 *     Here it stores Cloudinary configuration credentials.
 *
 * ⚠ IMPORTANT:
 *     This approach (hardcoding secrets) is NOT recommended
 *     for production applications.
 *
 *     Sensitive keys should be stored in:
 *         - application.properties
 *         - application.yml
 *         - Environment Variables
 *         - Secret Manager (AWS, Azure, etc.)
 *
 *     Never commit secret keys to GitHub.
 */

public class AppProperties 
{
    // ☁ Cloudinary Cloud Name
    // Identifies your Cloudinary account
    public static final String CLOUDINARY_CLOUD_NAME = "dkpkuzm0y";

    // 🔑 Cloudinary API Key
    // Used to authenticate requests to Cloudinary
    public static final String CLOUDINARY_API_KEY = "483448758124341";

    // 🔐 Cloudinary Secret Key
    // Used to sign secure upload and API requests
    // Must be kept confidential
    public static final String CLOUDINARY_SECRET_KEY = "7zmyOfvRdIgN0h6zZPPOZ8rwWC4";
}
