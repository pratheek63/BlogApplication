// React + useState hook
import React, { useState } from "react";

// Desktop menu component
import MenuItem from "./MenuItem";

// Hamburger icon
import { Menu } from "lucide-react";

// Mobile sidebar menu component
import MobileMenuItem from "./MobileMenuItem";


/**
 * ==========================================================
 * Navbar Component
 * ==========================================================
 * Responsibilities:
 * - Display brand/logo
 * - Show desktop navigation (large screens)
 * - Show hamburger icon (mobile screens)
 * - Control mobile sidebar open/close state
 */

const Navbar = () => {

  // Brand logo image URL
  const brandImage =
    "https://cdn.pixabay.com/photo/2022/01/16/16/44/blogger-logo-6942640_1280.png";

  // State to control mobile sidebar visibility
  const [openMenuSideBar, setMenuSideBarOpen] = useState(false);


  return (

    /**
     * ==========================================================
     * NAVBAR CONTAINER
     * ==========================================================
     * - Full width
     * - Flex layout
     * - Fixed height
     * - Responsive padding
     */
    <section className="w-full flex justify-between items-center p-2 lg:p-4 overflow-hidden h-[80px] bg-white">

      {/* ================= BRAND SECTION ================= */}
      <article
        className="flex justify-center items-center gap-2 cursor-pointer"
      >
        {/* Logo Image */}
        <img
          src={brandImage}
          alt="BlogSphere Logo"
          className="w-8 h-8 md:h-10 md:w-10 rounded-2xl"
        />

        {/* Brand Name */}
        <span className="font-outfit text-2xl">
          <span className="text-3xl font-semibold text-orange-600">
            BlogSphere
          </span>
        </span>
      </article>


      {/* ================= MOBILE HAMBURGER ICON ================= */}
      {/* 
        - Visible only on small screens
        - Hidden on large screens (lg:hidden)
        - Opens mobile sidebar
      */}
      <Menu
        size={26}
        className="block lg:hidden cursor-pointer"
        onClick={() => setMenuSideBarOpen(true)}
      />


      {/* ================= DESKTOP NAVIGATION ================= */}
      {/* 
        - Hidden on small screens
        - Visible on large screens (lg:flex)
      */}
      <MenuItem className="hidden lg:flex" />


      {/* ================= MOBILE SIDEBAR ================= */}
      {/* 
        Controlled by openMenuSideBar state
        open → true  → visible
        open → false → hidden
      */}
      <MobileMenuItem
        key="mobile-menu"
        open={openMenuSideBar}
        onClose={() => setMenuSideBarOpen(false)}
      />

    </section>
  );
};

export default Navbar;
