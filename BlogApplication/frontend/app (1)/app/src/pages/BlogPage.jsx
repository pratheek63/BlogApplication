// React core hooks
import React, { useEffect, useState } from "react";

// React Router hooks
import { Link, useNavigate, useSearchParams } from "react-router-dom";

// Axios instance + error handler
import { axiosInstance, getErrorMessage } from "../utils";

// React Query hooks
import {
  useInfiniteQuery,  // for paginated fetching
  useMutation,       // for POST/PUT/DELETE
  useQuery,          // for single GET request
  useQueryClient,    // for cache invalidation
} from "@tanstack/react-query";

// Custom components
import PageLoader from "../components/PageLoader";
import Loader from "../components/Loader";
import SocialShare from "../components/SocialShare";

// Icons
import { FaRegCommentDots } from "react-icons/fa";
import { IoMdClose, IoMdHeart, IoMdHeartEmpty } from "react-icons/io";
import { IoSend } from "react-icons/io5";
import { FaShareNodes } from "react-icons/fa6";

// Animation library
import { AnimatePresence, motion } from "motion/react";

// Utility functions
import { getLetterImg } from "../data/MenuItem";
import { formatDateTime } from "./Home";


/**
 * ==========================================================
 * BlogPage Component
 * ==========================================================
 * Handles:
 * - Fetch single blog
 * - Like/Dislike
 * - Comments (pagination)
 * - Add comment
 * - Similar blogs
 * - Share modal
 */

const BlogPage = () => {

  // Get query parameters from URL (?blogId=12)
  const [searchParam] = useSearchParams();

  // For navigation
  const navigate = useNavigate();

  // React Query client (used for cache invalidation)
  const queryClient = useQueryClient();

  // Extract blogId from URL
  const BLOG_ID = searchParam.get("blogId");

  // Get logged-in user from session storage
  const { id: userId } =
    JSON.parse(sessionStorage.getItem("profile")) || {};

  // Like state
  const [like, setLike] = useState(null);

  // Like count state
  const [likesCount, setLikesCount] = useState(null);

  // Show/hide comment drawer
  const [showComment, setShowComment] = useState(false);

  // Show/hide share modal
  const [showShareModal, setShowShareModal] = useState(false);

  // Comment input text
  const [commentText, setCommentText] = useState("");

  // Store blog category (hashtags)
  const [blogCategory, setBlogCategory] = useState(null);

  // Limit per request
  const BLOG_COMMENT_LIMIT = 4;
  const SIMILAR_BLOG_LIMIT = 9;


  /**
   * Disable body scroll when comment drawer is open
   */
  useEffect(() => {
    document.body.style.overflow = showComment ? "hidden" : "auto";
  }, [showComment]);


  /**
   * ==========================================================
   * FETCH SINGLE BLOG
   * ==========================================================
   */

  const fetchBlog = async () => {
    // Call backend to get blog details
    const response = await axiosInstance.get(`/blog/public/${BLOG_ID}`);
    return response.data;
  };

  const {
    data: blogResponse,
    isLoading: blogLoading,
  } = useQuery({
    queryKey: ["blog", BLOG_ID], // unique cache key
    queryFn: fetchBlog,
  });


  /**
   * After blog loads → set like state & category
   */
  useEffect(() => {
    if (blogResponse) {
      const { hashTags, likes, liked } = blogResponse?.data;

      setBlogCategory(hashTags?.trim()); // used for similar blogs
      setLike(liked);                   // whether user liked
      setLikesCount(likes);             // total likes
    }
  }, [blogResponse]);


  /**
   * ==========================================================
   * LIKE BLOG
   * ==========================================================
   */

  const likeBlog = async () => {
    return await axiosInstance.post("/like/secure/create", {
      blogId: BLOG_ID,
      userId,
    });
  };

  const disLikeBlog = async () => {
    return await axiosInstance.post("/like/secure/dislike", {
      blogId: BLOG_ID,
      userId,
    });
  };

  const likeMutation = useMutation({ mutationFn: likeBlog });
  const disLikeMutation = useMutation({ mutationFn: disLikeBlog });


  const handleLikeClick = () => {
    if (!userId) return navigate("/signin");

    likeMutation.mutate(null, {
      onSuccess: () => {
        setLike(true);                     // update UI
        setLikesCount(prev => prev + 1);   // increment
        toast.success("Liked");
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      }
    });
  };


  const handleDislikeClick = () => {
    if (!userId) return navigate("/signin");

    disLikeMutation.mutate(null, {
      onSuccess: () => {
        setLike(false);
        setLikesCount(prev => prev - 1);
        toast.success("Disliked");
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      }
    });
  };


  /**
   * ==========================================================
   * ADD COMMENT
   * ==========================================================
   */

  const makeComment = async () => {
    return await axiosInstance.post(`/comment/secure/create`, {
      userId,
      blogId: BLOG_ID,
      comment: commentText,
    });
  };

  const commentMutation = useMutation({
    mutationFn: makeComment,
    onSuccess: () => {
      setCommentText(""); // clear input

      // Refetch comments after adding
      queryClient.invalidateQueries(["blog-comments", BLOG_ID]);

      toast.success("Comment Added");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    }
  });


  /**
   * ==========================================================
   * FETCH COMMENTS (PAGINATION)
   * ==========================================================
   */

  const fetchBlogComments = async ({ pageParam = 0 }) => {
    const response = await axiosInstance.get(`/comment/public/blog`, {
      params: {
        id: BLOG_ID,
        page: pageParam,
        limit: BLOG_COMMENT_LIMIT,
      }
    });

    return { ...response.data, prevParam: pageParam };
  };

  const {
    data: BLOG_COMMENT_RESPONSE,
    isLoading: BLOG_COMMENTS_LOADING,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["blog-comments", BLOG_ID],
    queryFn: fetchBlogComments,
    getNextPageParam: (lastPage) =>
      lastPage.data.last ? undefined : lastPage.prevParam + 1,
  });


  /**
   * ==========================================================
   * FETCH SIMILAR BLOGS
   * ==========================================================
   */

  const fetchSimilarBlogs = async ({ pageParam = 0 }) => {
    const response = await axiosInstance.get(`/blog/public/`, {
      params: {
        q: blogCategory,
        page: pageParam,
        limit: SIMILAR_BLOG_LIMIT,
      }
    });

    return { ...response.data, prevParam: pageParam };
  };

  const { data: SIMILAR_BLOG_RESPONSE } = useInfiniteQuery({
    queryKey: ["blogs-similar", blogCategory],
    queryFn: fetchSimilarBlogs,
    enabled: !!blogCategory, // run only if category exists
    getNextPageParam: (lastPage) =>
      lastPage.data.totalPages - 1 === lastPage.prevParam
        ? undefined
        : lastPage.prevParam + 1,
  });


  // Show full page loader
  if (blogLoading) return <PageLoader />;


  // Extract blog data
  const { data: BLOG_DATA } = blogResponse;

  const {
    img,
    title,
    content,
    hashTags,
    author,
    comments,
  } = BLOG_DATA;


  // Flatten comments pages
  const BLOG_COMMENTS = BLOG_COMMENT_RESPONSE?.pages
    ?.flatMap(page => page.data.content);


  // Flatten similar blogs & remove current blog
  const SIMILAR_BLOGS = SIMILAR_BLOG_RESPONSE?.pages
    ?.flatMap(page => page.data.content)
    .filter(blog => blog.id != BLOG_ID);


  /**
   * ==========================================================
   * UI
   * ==========================================================
   */

  return (
    <>
      <section className="max-w-[1200px] mx-auto p-2">

        {/* Go Back Button */}
        <Link to={-1}>Go Back</Link>

        {/* Blog Image */}
        <img src={img} className="w-full h-[350px]" />

        {/* Blog Title */}
        <h1>{title}</h1>

        {/* Like Section */}
        <div>
          {!like ? (
            <IoMdHeartEmpty onClick={handleLikeClick} />
          ) : (
            <IoMdHeart onClick={handleDislikeClick} />
          )}
          {likesCount}
        </div>

        {/* Blog Content */}
        <div>{content}</div>

        {/* Tags */}
        <div>
          {hashTags.split(",").map((tag, idx) => (
            <span key={idx}>#{tag}</span>
          ))}
        </div>

      </section>
    </>
  );
};

export default BlogPage;
