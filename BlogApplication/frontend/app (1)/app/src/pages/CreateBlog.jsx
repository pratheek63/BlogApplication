import { ErrorMessage, Form, Formik } from "formik"; // Form handling & validation
import React from "react";
import { useMutation } from "@tanstack/react-query"; // For POST request (mutation)
import { axiosInstance, getErrorMessage } from "../utils"; // Axios instance with JWT
import toast from "react-hot-toast"; // Notifications
import { blogSchema } from "../formikValidation"; // Yup validation schema
import Loader from "../components/Loader"; // Loading spinner
import { Link } from "react-router-dom";

/**
 * ==========================================================
 * CreateBlog Component
 * ==========================================================
 *
 * Responsibilities:
 * - Render blog creation form
 * - Validate input fields
 * - Send POST request to backend
 * - Show success/error messages
 */

const CreateBlog = () => {

  /**
   * ==========================================================
   * API FUNCTION
   * ==========================================================
   * Sends blog data to backend
   */
  const postBlog = async (val) => {
    const response = await axiosInstance.post(
      "/blog/secure/create", // Secure endpoint (JWT required)
      val
    );
    return response.data;
  };

  /**
   * ==========================================================
   * React Query Mutation
   * ==========================================================
   * Used because this modifies server data (POST request)
   */
  const postBlogMutation = useMutation({
    mutationFn: postBlog,
    mutationKey: "post-blog",

    // Handle error
    onError: (error) => {
      console.log(error);
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <section className="w-full max-w-[1200px] mx-auto p-2 font-outfit">

      {/* Go Back Button */}
      <article className="flex justify-start items-center">
        <Link
          to={-1} // Navigate to previous page
          className="text-[0.6rem] bg-orange-600 text-white p-1 rounded-2xl cursor-pointer"
        >
          Go Back
        </Link>
      </article>

      <h1 className="text-3xl mt-4">Post Your Blogs here</h1>

      <article className="w-full flex justify-center h-[60vh] items-center">

        {/* Form Card */}
        <article className="p-3 w-full max-w-[350px] shadow-xl rounded-2xl">

          <h1 className="text-orange-600 font-semibold text-3xl text-center my-5">
            Post Blog
          </h1>

          {/* ==========================================================
              Formik Form
             ========================================================== */}
          <Formik
            validationSchema={blogSchema} // Yup validation rules
            initialValues={{
              title: "",
              img: "",
              content: "",
              hashTags: "",
            }}
            onSubmit={(val, { resetForm }) => {

              // Trigger mutation (POST request)
              postBlogMutation.mutate(val, {
                onSuccess: () => {
                  toast.success("Post Added Successfully");
                  resetForm(); // Clear form after success
                },
              });
            }}
          >
            {({ values, handleChange, handleBlur }) => {
              return (
                <Form>

                  {/* Image URL Input */}
                  <input
                    type="text"
                    placeholder="Img Url"
                    name="img"
                    className="w-full border border-slate-100 rounded-2xl p-2"
                    value={values.img}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <ErrorMessage
                    name="img"
                    component="p"
                    className="text-red-500 text-[0.6rem] ps-2"
                  />

                  {/* Title Input */}
                  <input
                    type="text"
                    placeholder="Title"
                    name="title"
                    className="w-full border border-slate-100 rounded-2xl p-2 mt-2"
                    value={values.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <ErrorMessage
                    name="title"
                    component="p"
                    className="text-red-500 text-[0.6rem] ps-2"
                  />

                  {/* Content Textarea */}
                  <textarea
                    placeholder="Description"
                    name="content"
                    className="w-full border border-slate-100 rounded-2xl p-2 mt-2"
                    value={values.content}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <ErrorMessage
                    name="content"
                    component="p"
                    className="text-red-500 text-[0.6rem] ps-2"
                  />

                  {/* HashTags Input */}
                  <input
                    type="text"
                    placeholder="HashTags (comma separated)"
                    name="hashTags"
                    className="w-full border border-slate-100 rounded-2xl p-2 mt-2"
                    value={values.hashTags}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <ErrorMessage
                    name="hashTags"
                    component="p"
                    className="text-red-500 text-[0.6rem] ps-2"
                  />

                  {/* Submit Button */}
                  <div className="mt-9 flex justify-center items-center">
                    <button
                      type="submit"
                      className="bg-orange-600 text-white p-3 rounded-2xl w-[90%] flex justify-center items-center"
                    >
                      Post Blog

                      {/* Show loader when API is loading */}
                      {postBlogMutation.isLoading && <Loader />}
                    </button>
                  </div>

                </Form>
              );
            }}
          </Formik>

        </article>

      </article>
    </section>
  );
};

export default CreateBlog;
