// React core + useState hook
import React, { useState } from "react";

// React Router utilities
import { Link, useLocation, useNavigate } from "react-router-dom";

// Close icon
import { X } from "lucide-react";

// Menu configuration array
import { menuData } from "../data/MenuItem";

// React Query cache manager
import { useQueryClient } from "@tanstack/react-query";

// Toast notifications
import toast from "react-hot-toast";


/**
 * ==========================================================
 * MobileMenuItem Component
 * ==========================================================
 * Purpose:
 * - Mobile sidebar navigation
 * - Slide in/out animation
 * - Logout handling
 * - Secure route handling
 */

const MobileMenuItem = ({ open, onClose = () => {} }) => {

  // Current route location
  const location = useLocation();

  // Navigation function
  const navigate = useNavigate();

  // Active route styling
  const menuActiveBg = "bg-orange-600 text-white";

  // React Query cache controller
  const queryClient = useQueryClient();

  // Check login state (token existence)
  const isLoggedIn = localStorage.getItem("token") ? true : false;

  // Logout confirmation modal state
  const [openModal, setOpenModal] = useState(false);


  /**
   * ==========================================================
   * HANDLE LOGOUT
   * ==========================================================
   * - Remove user session
   * - Remove token
   * - Clear React Query cache
   * - Redirect to home
   */
  const handleLogoutClick = () => {

    // Remove stored user profile
    sessionStorage.removeItem("profile");

    // Remove JWT token
    localStorage.removeItem("token");

    // Clear cached API data
    queryClient.clear();

    // Show success toast
    toast.success("Logged Out Successfully");

    // Redirect to home
    setTimeout(() => {
      navigate("/");
    }, 300);

    // Close logout modal
    setOpenModal(false);
  };


  return (

    /**
     * ==========================================================
     * OUTER OVERLAY SECTION
     * ==========================================================
     * - Covers full screen
     * - Slides from left
     * - Click outside closes menu
     */
    <section
      className={`fixed top-0 w-full h-screen duration-700 bg-slate-50/45 z-[999] font-outfit ${
        open ? "left-0" : "left-[-100%]"
      }`}
      onClick={onClose}
    >

      {/* ================= SIDEBAR PANEL ================= */}
      <article
        className="bg-white w-full max-w-[400px] h-full p-5 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >

        {/* Close Button */}
        <div className="flex justify-end w-full cursor-pointer">
          <X size={24} onClick={onClose} />
        </div>


        {/* ================= MENU ITEMS ================= */}
        {menuData.map((menuItem) => {

          return (
            <div
              key={menuItem.key}
              className={`px-2 py-1 cursor-pointer rounded-xl flex justify-center items-center gap-1 duration-300 transition-all w-[80%] ${
                location.pathname === menuItem.path && menuActiveBg
              }`}
              onClick={() => {
                onClose(); // Close mobile menu
                setTimeout(() => {
                  navigate(menuItem.path);
                }, 0);
              }}
            >
              <menuItem.icon size={15} />
              {menuItem.label}
            </div>
          );

        })}


        {/* ================= SIGNIN / LOGOUT ================= */}

        {!isLoggedIn ? (

          // Show Signin button if not logged in
          <div
            key="signin"
            className="px-2 py-1 cursor-pointer rounded-xl flex justify-center items-center gap-1 duration-300 w-[80%]"
          >
            <Link
              className={`${location.pathname === "/signin" && menuActiveBg}`}
              to="/signin"
            >
              Signin
            </Link>
          </div>

        ) : (

          // Show Logout button if logged in
          <div
            key="logout"
            className="px-2 py-1 cursor-pointer rounded-xl flex justify-center items-center gap-1 duration-300 w-[80%]"
          >
            <button
              onClick={() => setOpenModal(true)}
              className="px-2 w-full py-1 cursor-pointer rounded-xl flex justify-center items-center gap-1"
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
          onClick={() => setOpenModal(false)}
        >

          <article
            className="p-5 w-full max-w-[450px] rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >

            <h1 className="text-[0.9rem]">
              Are you sure want to Logout ?
            </h1>

            <div className="flex justify-end gap-3 mt-[40px] text-[0.8rem]">

              {/* Cancel Button */}
              <button
                className="border border-orange-600 p-1 text-orange-600 rounded-md cursor-pointer"
                onClick={() => setOpenModal(false)}
              >
                Cancel
              </button>

              {/* Confirm Logout */}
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

    </section>
  );
};

export default MobileMenuItem;
