// React core
import React from "react";

// Toast notification library
import toast from "react-hot-toast";

// Social icons
import { CiFacebook, CiTwitter, CiLink } from "react-icons/ci";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";


/**
 * ==========================================================
 * SocialShare Component
 * ==========================================================
 * Props:
 *  - url → Blog URL to share
 *  - onSelect → Callback function (usually to close modal)
 * 
 * Responsibilities:
 *  - Generate share links dynamically
 *  - Open social share in new tab
 *  - Copy URL to clipboard
 *  - Show success message
 */

const SocialShare = ({ url, onSelect }) => {

  // Encode URL to make it safe for sharing in query parameters
  const encodedUrl = encodeURIComponent(url);

  // Default share text
  const text = encodeURIComponent("Check this out!");

  /**
   * Social media share links
   * 
   * WhatsApp → Uses wa.me API
   * Facebook → Uses sharer endpoint
   * Instagram → No direct web share API (redirect to profile)
   * Twitter → Uses intent/tweet endpoint
   */
  const shareLinks = {
    whatsapp: `https://wa.me/?text=${text}%20${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    instagram: `https://www.instagram.com/yourusername/`, 
    twitter: `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`,
  };


  /**
   * ==========================================================
   * Handle Share Click
   * ==========================================================
   * - Opens selected platform in new tab
   * - Calls onSelect() to close modal
   */
  const handleShare = (platform) => {
    window.open(shareLinks[platform], "_blank");
    onSelect();
  };


  /**
   * ==========================================================
   * Handle Copy Link
   * ==========================================================
   * - Copies blog URL to clipboard
   * - Shows success toast
   */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Copied Successfully!");
    } catch (err) {
      alert("Failed to copy link.");
    }

    // Close modal after action
    onSelect();
  };


  return (

    /**
     * Icons Container
     * - Flex layout
     * - Hover effect
     * - Cursor pointer
     */
    <div className="mt-2 flex justify-start items-center gap-2 text-[0.9rem] cursor-pointer">

      {/* WhatsApp */}
      <FaWhatsapp
        onClick={() => handleShare("whatsapp")}
        title="Share on WhatsApp"
        className="hover:text-orange-600 duration-500"
      />

      {/* Facebook */}
      <CiFacebook
        onClick={() => handleShare("facebook")}
        title="Share on Facebook"
        className="hover:text-orange-600 duration-500"
      />

      {/* Instagram (redirect only) */}
      <FaInstagram
        onClick={() => handleShare("instagram")}
        title="Open Instagram"
        className="hover:text-orange-600 duration-500"
      />

      {/* Twitter */}
      <CiTwitter
        onClick={() => handleShare("twitter")}
        title="Share on Twitter"
        className="hover:text-orange-600 duration-500"
      />

      {/* Copy Link */}
      <CiLink
        onClick={handleCopy}
        title="Copy link"
        className="hover:text-orange-600 duration-500"
      />

    </div>
  );
};

export default SocialShare;
 