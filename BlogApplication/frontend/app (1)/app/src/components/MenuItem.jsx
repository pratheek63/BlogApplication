// React core
import React, { useState } from "react";

// React Router hooks
import { Link, useLocation, useNavigate } from "react-router-dom";

// Menu configuration data
import { menuData } from "../data/MenuItem";

// React Query cache manager
import { useQueryClient } from "@tanstack/react-query";

// Toast notifications
import toast from "react-hot-toast";


/**
 * ==========================================================
 * MenuItem Component
 * ==========================================================
 * Responsibilities:
 * - Render navigation menu dynamically
 * - Show/hide secure routes based on login
 * - Highlight active route
 * - Handle logout
 * - Show logout confirmation modal
 */

const MenuItem = ({ className = "" }) => {

  // Get current route path
  const location = useLocation();

  // Style for active menu
  const menuActiveBg = "bg-orange-600 text-white";

  // Logout confirmation modal state
  const [openModal, setOpenModal] = useState(false);

  // React Query cache controller
  const queryClient = useQueryClient();

  // Navigation hook
  const navigate = useNavigate();

  // Check if user is logged in (token exists)
  const isLoggedIn = localStorage.getItem("token") ? true : false;


  /**
   * ==========================================================
   * HANDLE LOGOUT
   * ==========================================================
   * - Remove profile from sessionStorage
   * - Remove token from localStorage
   * - Clear React Query cache
   * - Show success toast
   * - Redirect to home
   */
  const handleLogoutClick = () => {

    // Remove stored user data
    sessionStorage.removeItem("profile");

    // Remove JWT token
    localStorage.removeItem("token");

    // Clear all React Query cache
    queryClient.clear();

    // Show success message
    toast.success("Logged Out Successfully");

    // Redirect to home page after 300ms
    setTimeout(() => {
      navigate("/");
    }, 300);

    // Close modal
    setOpenModal(false);
  };


  return (
    <>
      {/* ================= MAIN MENU SECTION ================= */}
      <article
        className={`flex justify-end items-center gap-3 font-outfit ${className}`}
      >

        {/* Loop through menu items dynamically */}
        {menuData.map((menuItem, idx) => {

          // If menu item is NOT secure (public route)
          if (!menuItem.secure) {

            return (
              <div key={idx}>
                <Link
                  className={`px-2 py-1 rounded-xl flex justify-center items-center gap-1 shadow-md duration-300 transition-all ${
                    location.pathname === menuItem.path && menuActiveBg
                  }`}
                  to={menuItem.path}
                >
                  <menuItem.icon size={15} />
                  {menuItem.label}
                </Link>
              </div>
            );
          }

          // If menu item is secure → show only if logged in
          else {

            return isLoggedIn ? (
              <div key={idx}>
                <Link
                  className={`px-2 py-1 rounded-xl flex justify-center items-center gap-1 shadow-md duration-300 transition-all ${
                    location.pathname === menuItem.path && menuActiveBg
                  }`}
                  to={menuItem.path}
                >
                  <menuItem.icon size={15} />
                  {menuItem.label}
                </Link>
              </div>
            ) : <></>;
          }

        })}

        {/* ================= SIGNIN / LOGOUT BUTTON ================= */}

        {!isLoggedIn ? (

          // If NOT logged in → show Signin button
          <div key="signin">
            <Link
              className={`px-2 py-1 rounded-xl flex justify-center items-center gap-1 shadow-md duration-300 transition-all ${
                location.pathname === "/signin" && menuActiveBg
              }`}
              to="/signin"
            >
              Signin
            </Link>
          </div>

        ) : (

          // If logged in → show Logout button
          <div key="logout">
            <button
              onClick={() => setOpenModal(true)}
              className="px-2 py-1 rounded-xl flex justify-center items-center gap-1 shadow-md cursor-pointer"
            >
              Logout
            </button>
          </div>

        )}

      </article>


      {/* ================= LOGOUT CONFIRMATION MODAL ================= */}
      {
        openModal &&

        <section
          className="w-full fixed top-0 left-0 h-screen bg-black/30 z-[99999] flex justify-center items-center font-outfit"
          onClick={() => setOpenModal(false)} // Close modal when clicking outside
        >

          <article
            className="p-5 w-full max-w-[450px] rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
          >

            <h1 className="text-[0.9rem]">
              Are you sure want to Logout ?
            </h1>

            <div className="flex justify-end items-center gap-3 mt-[40px] text-[0.8rem]">

              {/* Cancel Button */}
              <button
                className="border border-orange-600 p-1 text-orange-600 rounded-md cursor-pointer"
                onClick={() => setOpenModal(false)}
              >
                Cancel
              </button>

              {/* Confirm Logout Button */}
              <button
                className="border border-orange-600 cursor-pointer p-1 bg-orange-600 text-white rounded-md"
                onClick={handleLogoutClick}
              >
                Logout
              </button>

            </div>

          </article>

        </section>
      }

    </>
  );
};

export default MenuItem;
