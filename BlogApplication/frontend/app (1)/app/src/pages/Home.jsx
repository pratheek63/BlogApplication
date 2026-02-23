import React, { useEffect, useState } from "react";
import { axiosInstance, getErrorMessage } from "../utils"; // Axios instance with JWT
import { useInfiniteQuery, useMutation } from "@tanstack/react-query"; // Data fetching + mutation
import { Loader2, Search } from "lucide-react"; // Icons
import { useNavigate, useSearchParams } from "react-router-dom"; // Routing utilities
import { getLetterImg } from "../data/MenuItem"; // Generates default profile image
import PageLoader from "../components/PageLoader"; // Full page loader
import { IoMdHeart, IoMdHeartEmpty } from "react-icons/io"; // Like icons
import { FaRegComment } from "react-icons/fa"; // Comment icon
import toast from "react-hot-toast"; // Toast notifications
import { topSearchBlogs } from "../data/data"; // Predefined search tags

/**
 * ==========================================================
 * Home Component
 * ==========================================================
 *
 * Responsibilities:
 * - Fetch blogs (with infinite pagination)
 * - Handle search & hashtags
 * - Display blog cards
 * - Handle "Load More"
 */

const Home = () => {

  const navigate = useNavigate();

  // Get URL query parameters (?q=tech)
  const [searchParam] = useSearchParams();

  const PAGE_LIMIT = 12; // Number of blogs per page

  // Extract search query from URL
  const searchQuery = searchParam.get("q") ? searchParam.get("q") : "";

  const [searchText, setSearchText] = useState("");

  /**
   * ==========================================================
   * Fetch Blogs API (Infinite Pagination)
   * ==========================================================
   */
  const fetchBlogs = async ({ pageParam = 0 }) => {
    const response = await axiosInstance.get(`/blog/public/`, {
      params: {
        q: searchQuery,
        page: pageParam,
        limit: PAGE_LIMIT,
      },
    });

    return {
      ...response.data,
      prevParam: pageParam,
    };
  };

  /**
   * ==========================================================
   * useInfiniteQuery
   * ==========================================================
   * Used for infinite scrolling / pagination
   */
  const {
    data: blogsData,
    isLoading: blogsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["blogs", searchQuery], // Refetch when search changes
    queryFn: fetchBlogs,

    // Determines next page number
    getNextPageParam: (lastPage) => {
      const prevPage = lastPage.prevParam;

      if (lastPage.data.totalPages === 0) {
        return undefined;
      } else if (prevPage === lastPage.data.totalPages - 1) {
        return undefined;
      }

      return prevPage + 1;
    },
  });

  /**
   * Navigate with search query
   */
  const handleSearchClick = () => {
    navigate(`/?q=${searchText.trim()}`);//any space there in searchthen trim is used
  };

  const handleTagClick = (tag) => {
    navigate(`/?q=${tag.trim()}`);
  };

  /**
   * Flatten paginated data
   */
  const BLOGS_LIST = blogsData?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  return (
    <section className="w-full min-h-screen max-w-[1200px] mx-auto p-2 font-outfit">

      <h1 className="text-2xl">📰 Blogs That Inform & Inspire</h1>

      {/* ================= SEARCH BAR ================= */}
      <article className="w-full mt-5 p-2 shadow-md rounded-2xl flex items-center h-[50px]">
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          type="text"
          className="flex-1 text-[0.9rem]"
          placeholder="Search Blogs eg.#travel ,#tech"
          onKeyUp={(e) => {
            if (e.key === "Enter") {
              handleSearchClick();
            }
          }}
        />
        <span
          onClick={handleSearchClick}
          className="p-1 bg-orange-600 text-white rounded-2xl cursor-pointer"
        >
          <Search size={13} />
        </span>
      </article>

      {/* ================= TOP SEARCH TAGS ================= */}
      <article className="flex overflow-x-auto gap-2 mt-[50px] px-4">
        {topSearchBlogs.map((search, idx) => (
          <span
            key={idx}
            onClick={() => handleTagClick(search.key)}
            className="text-[0.7rem] cursor-pointer px-3 py-1 border border-orange-500 rounded-2xl hover:bg-orange-600 hover:text-white"
          >
            {search.label}
          </span>
        ))}
      </article>

      {blogsLoading && <PageLoader />}

      {/* ================= BLOG LIST ================= */}
      <article className="w-full max-w-[600px] mx-auto grid gap-4 mt-5">
        {BLOGS_LIST?.map((blog, idx) => (
          <BlogCard data={blog} key={idx} />
        ))}
      </article>

      {/* ================= LOAD MORE ================= */}
      {isFetchingNextPage && (
        <div className="flex justify-center py-3">
          <Loader2 className="animate-spin text-orange-600" size={20} />
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center py-3">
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

export default Home;

/**
 * ==========================================================
 * BlogCard Component
 * ==========================================================
 *
 * - Displays single blog
 * - Handles like/dislike
 * - Handles navigation
 */

const BlogCard = ({ data }) => {

  const { img, title, id, content, hashTags, likes, author, createdAt, liked, comments } = data;

  const [like, setLike] = useState(liked);
  const [likesCount, setLikesCount] = useState(likes);

  const { id: userId } =
    JSON.parse(sessionStorage.getItem("profile")) || {};

  const { name, profileImgUrl } = author;

  const [readMore, setReadMore] = useState(false);

  const navigate = useNavigate();

  // Sync state when data changes
  useEffect(() => {
    setLike(liked);
    setLikesCount(likes);
  }, [data]);

  /**
   * Like Blog API
   */
  const likeBlog = async () => {
    return await axiosInstance.post("/like/secure/create", {
      blogId: id,
      userId: userId,
    });
  };

  /**
   * Dislike Blog API
   */
  const disLikeBlog = async () => {
    return await axiosInstance.post("/like/secure/dislike", {
      blogId: id,
      userId: userId,
    });
  };

  // Mutations
  const likeMutation = useMutation({ mutationFn: likeBlog });
  const disLikeMutation = useMutation({ mutationFn: disLikeBlog });

  /**
   * Handle Like
   */
  const handleLikeClick = () => {
    if (!userId) {
      navigate("/signin");
      return;
    }

    likeMutation.mutate(null, {
      onSuccess: () => {
        setLike(true);
        setLikesCount((prev) => prev + 1);
        toast.success("Liked");
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  };

  /**
   * Handle Dislike
   */
  const handleDislikeClick = () => {
    if (!userId) {
      navigate("/signin");
      return;
    }

    disLikeMutation.mutate(null, {
      onSuccess: () => {
        setLike(false);
        setLikesCount((prev) => prev - 1);
        toast.success("Disliked");
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  };

  return (
    <article
      className="p-2 rounded-2xl shadow-sm hover:shadow-md cursor-pointer"
      onClick={() => navigate("/blog?blogId=" + id)}
    >

      {/* Author Info */}
      <div className="flex items-center">
        <img
          src={profileImgUrl ? profileImgUrl : getLetterImg(name)}
          className="rounded-full w-5 h-5"
          alt=""
        />
        <span className="ms-1 font-semibold">{name}</span>
      </div>

      <div className="text-[0.65rem] text-gray-500">
        Posted on {formatDateTime(createdAt)}
      </div>

      {/* Blog Image */}
      <img src={img} className="w-full h-[250px] rounded-md" alt="" />

      {/* Like & Comment Section */}
      <div className="flex gap-3 mt-2">

        <span className="flex items-center">
          {!like ? (
            <IoMdHeartEmpty
              className="text-red-600 cursor-pointer text-xl"
              onClick={(e) => {
                e.stopPropagation();
                handleLikeClick();
              }}
            />
          ) : (
            <IoMdHeart
              className="text-red-600 cursor-pointer text-xl"
              onClick={(e) => {
                e.stopPropagation();
                handleDislikeClick();
              }}
            />
          )}
          {likesCount}
        </span>

        <span className="flex items-center gap-1">
          <FaRegComment />
          {comments}
        </span>

      </div>

      {/* Title */}
      <h1 className="text-2xl mt-4">{title}</h1>

      {/* Content */}
      <p className="text-[0.8rem] text-gray-600">
        {!readMore ? content.substring(0, 230) : content}
        {content.length > 230 && (
          <span
            className="text-[0.6rem] bg-gray-300 p-[2px] px-1 rounded-2xl ml-1 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              setReadMore(!readMore);
            }}
          >
            {!readMore ? "Read more" : "Read Less"}
          </span>
        )}
      </p>

      {/* Hashtags */}
      <div className="flex flex-wrap gap-2 mt-4">
        {hashTags.split(",").map((tag, idx) => (
          <span
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/?q=${tag.trim()}`);
            }}
            className="rounded-3xl text-[0.7rem] bg-orange-600 text-white cursor-pointer py-[2px] px-2"
          >
            {"# " + tag}
          </span>
        ))}
      </div>

    </article>
  );
};

/**
 * Format ISO date string to readable format
 */
export function formatDateTime(isoString) {
  const date = new Date(isoString);

  return date
    .toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace(",", "");
}
