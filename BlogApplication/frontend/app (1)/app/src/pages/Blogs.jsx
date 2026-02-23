import { ImagePlus, Loader2 } from "lucide-react"; 
// ImagePlus → Icon for "Post Blog"
// Loader2 → Loading spinner icon

import React from "react";

import { useInfiniteQuery } from "@tanstack/react-query"; 
// Used for pagination (Load More functionality)

import { useNavigate } from "react-router-dom"; 
// Used to navigate between routes

import { axiosInstance } from "../utils"; 
// Axios instance that includes JWT token

import PageLoader from "../components/PageLoader"; 
// Full screen loading component

import { IoMdHeart } from "react-icons/io"; 
// Heart icon for likes count


/**
 * ==========================================================
 * Blogs Component (Shows Logged-in User Blogs)
 * ==========================================================
 *
 * Responsibilities:
 * - Fetch current user's blogs
 * - Display them in grid format
 * - Handle pagination (Load More)
 * - Navigate to create/update page
 */

const Blogs = () => {

  const PAGE_LIMIT = 12; // Number of blogs per page

  /**
   * ==========================================================
   * Fetch Blogs API
   * ==========================================================
   * Fetches blogs created by logged-in user
   */
  const fetchBlogs = async ({ pageParam = 0 }) => {

    // Get logged-in user ID from sessionStorage
    const { id } = JSON.parse(sessionStorage.getItem("profile"));

    const response = await axiosInstance.get(
      `/blog/public/user/${id}`, 
      {
        params: {
          page: pageParam,
          limit: PAGE_LIMIT,
        },
      }
    );

    return {
      ...response.data,
      prevParam: pageParam, // Store current page
    };
  };

  /**
   * ==========================================================
   * useInfiniteQuery
   * ==========================================================
   * Handles:
   * - Fetching paginated data
   * - Load More logic
   */
  const {
    data: blogsData,
    isLoading: blogsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["blogs"], // Cache key
    queryFn: fetchBlogs,

    // Determines if next page exists
    getNextPageParam: (lastPage) => {
      const prevPage = lastPage.prevParam;

      if (lastPage.data.totalPages === 0) {
        return undefined;
      } 
      else if (prevPage === lastPage.data.totalPages - 1) {
        return undefined;
      }

      return prevPage + 1;
    },
  });

  const navigate = useNavigate();

  /**
   * Navigate to Create Blog page
   */
  const handlePostBlogClick = () => {
    navigate("/blog/add");
  };

  /**
   * Flatten paginated data
   */
  const BLOGS_LIST = blogsData?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  // Show loader while fetching
  if (blogsLoading) {
    return <PageLoader />;
  }

  return (
    <section className="w-full min-h-screen p-2 font-outfit max-w-[1200px] mx-auto">

      <h1 className="text-3xl">Your Blogs</h1>

      {/* Post Blog Button */}
      <article className="flex w-full justify-end items-center">
        <button
          className="px-2 py-1 rounded-md bg-orange-600 text-white text-[0.8rem] flex items-center gap-2 cursor-pointer"
          onClick={handlePostBlogClick}
        >
          Post Blog <ImagePlus size={14} />
        </button>
      </article>

      {/* If user has no blogs */}
      {BLOGS_LIST?.length === 0 && (
        <article className="w-full h-[70vh] flex justify-center items-center flex-col">
          <img
            src="https://img.freepik.com/premium-vector/cute-dog-cartoon-vector-white-background_1026278-4582.jpg"
            className="w-[200px] h-[200px]"
            alt=""
          />
          <span className="text-[0.8rem]">
            📭 No blogs available. Start writing your first post! ✍️
          </span>
        </article>
      )}

      {/* Blogs Grid */}
      <article className="w-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
        {BLOGS_LIST?.map((blog, idx) => (
          <BlogCard data={blog} key={idx} />
        ))}
      </article>

      {/* Loading Spinner for next page */}
      {isFetchingNextPage && (
        <div className="w-full mt-2 flex justify-center items-center py-3">
          <Loader2
            className="text-orange-600 animate-spin"
            size={20}
          />
        </div>
      )}

      {/* Load More Button */}
      {hasNextPage && (
        <div className="w-full mt-2 flex justify-center items-center py-3">
          <span
            onClick={fetchNextPage}
            className="bg-orange-600 text-white cursor-pointer p-1 rounded-3xl text-[0.6rem]"
          >
            Load More
          </span>
        </div>
      )}

    </section>
  );
};

export default Blogs;


/**
 * ==========================================================
 * BlogCard Component
 * ==========================================================
 *
 * Displays:
 * - Blog Image
 * - Likes Count
 * - Title
 * - Content Preview
 * - HashTags
 * 
 * On Click → Navigates to Update Page
 */

const BlogCard = ({ data }) => {

  const { img, title, content, hashTags, likes } = data;

  const navigate = useNavigate();

  /**
   * Navigate to Update Blog Page
   * Pass blog data using route state
   */
  const handleBlogClick = () => {
    navigate("/blog/update", {
      state: { data },
    });
  };

  return (
    <article
      onClick={handleBlogClick}
      className="p-2 rounded-2xl shadow-sm hover:shadow-md hover:scale-95 duration-700 cursor-pointer"
    >

      {/* Blog Image */}
      <img
        src={img}
        className="w-full h-[200px] rounded-md"
        alt=""
      />

      {/* Like Count */}
      <div className="flex w-full justify-end mt-2">
        <span className="flex items-center text-[0.8rem]">
          <IoMdHeart className="text-red-600" /> {likes}
        </span>
      </div>

      {/* Blog Title */}
      <h1 className="text-2xl whitespace-nowrap overflow-hidden text-ellipsis mt-4">
        {title}
      </h1>

      {/* Blog Content Preview */}
      <p className="text-[0.8rem] text-gray-600 line-clamp-3 overflow-hidden">
        {content}
      </p>

      {/* HashTags */}
      <div className="flex flex-wrap gap-2 mt-4">
        {hashTags.split(",").map((tag, idx) => (
          <span
            key={idx}
            className="rounded-3xl text-[0.7rem] bg-orange-600 text-white py-[2px] px-2"
          >
            {"#" + tag}
          </span>
        ))}
      </div>

    </article>
  );
};
