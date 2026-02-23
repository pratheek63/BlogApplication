// Import React and hooks
import React, { useEffect, useState } from 'react'

// Navbar component
import Navbar from './Navbar'

// Outlet is used to render child routes
// useLocation detects route changes
import { Outlet, useLocation } from 'react-router-dom'

// React Query hook
import { useQuery } from '@tanstack/react-query'

// Axios instance (auto-attaches JWT)
import { axiosInstance } from '../utils'


/**
 * ==========================================================
 * AppWrapper Component
 * ==========================================================
 * Responsibilities:
 * 1. Wrap entire app layout
 * 2. Show/hide navbar on scroll
 * 3. Scroll to top on route change
 * 4. Fetch logged-in user profile
 * 5. Store profile in sessionStorage
 */

const AppWrapper = () => {

  /**
   * ==========================================================
   * Navbar Visibility Logic
   * ==========================================================
   */

  // Controls navbar visibility
  const [visible, setVisible] = useState(true);

  // Stores last scroll position
  const [lastScrollY, setLastScrollY] = useState(0);

  // Detect route change
  const location = useLocation();


  /**
   * Detect Scroll Direction
   * If scrolling down → hide navbar
   * If scrolling up → show navbar
   */
  const handleScroll = () => {

    const currentScrollY = window.scrollY;

    if (currentScrollY > lastScrollY) {
      setVisible(false); // Hide navbar
    } else {
      setVisible(true);  // Show navbar
    }

    setLastScrollY(currentScrollY);
  };


  /**
   * Scroll to top whenever route changes
   */
  useEffect(() => {

    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 0);

  }, [location.pathname]);


  /**
   * Add scroll event listener
   */
  useEffect(() => {

    window.addEventListener('scroll', handleScroll);

    // Cleanup function
    return () => window.removeEventListener('scroll', handleScroll);

  }, [lastScrollY]);


  /**
   * ==========================================================
   * Fetch Logged-in User Profile
   * ==========================================================
   * This runs when app loads.
   * It checks if user profile exists.
   * If not → fetch from backend.
   */

  const fetchUserData = async () => {

    const response = await axiosInstance.get("/user/secure/profile");

    // If response exists → store in sessionStorage
    if (response.data) {
      const { user } = response.data;

      sessionStorage.setItem("profile", JSON.stringify(user));
    }

    return response.data;
  };


  /**
   * useQuery to fetch profile
   * 
   * enabled condition:
   * Only fetch if sessionStorage does NOT already have profile.
   */
  const { data } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchUserData,
    enabled: !sessionStorage.getItem("profile") ? true : false
  });


  // For debugging
  console.log(data);


  /**
   * ==========================================================
   * UI Layout
   * ==========================================================
   */

  return (

    <section className='w-full max-w-[1800px] mx-auto'>

      {/* Navbar Section */}
      <header
        className={`
          fixed top-0 left-0 w-full z-[9999] bg-white 
          transition-transform duration-300
          ${visible ? 'translate-y-0' : '-translate-y-full'}
        `}
      >
        <Navbar />
      </header>

      {/* Main Content Section */}
      <section className='mt-[100px] w-full'>
        <Outlet />
      </section>

    </section>

  );
};

export default AppWrapper;
