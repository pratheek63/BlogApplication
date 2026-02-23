import React from "react";
import { Link, useNavigate } from "react-router-dom"; // For navigation between pages
import axios from "axios"; // Used to make HTTP requests
import { useMutation } from "@tanstack/react-query"; // Handles async API calls
import { toast } from "react-hot-toast"; // For success/error notifications
import { Formik, Form, ErrorMessage } from "formik"; // Form handling + validation
import { signinSchema } from "../formikValidation"; // Yup validation schema
import { API_URL, getErrorMessage } from "../utils"; // Utility functions
import Loader from "../components/Loader"; // Loading spinner component

/**
 * ==========================================================
 * SignIn Component
 * ==========================================================
 *
 * Responsibilities:
 * - Render login form
 * - Validate user input
 * - Call backend signin API
 * - Store JWT token
 * - Redirect after login
 */

const SignIn = () => {

  // Used to redirect user after login
  const navigate = useNavigate();

  /**
   * ==========================================================
   * API CALL FUNCTION
   * ==========================================================
   *
   * Sends POST request to backend signin endpoint
   */
  const signin = async (val) => {
    const res = await axios.post(
      `${API_URL}/user/public/signin`, // Backend endpoint
      val // { email, password }
    );

    return res.data; // Return response data
  };

  /**
   * ==========================================================
   * React Query Mutation
   * ==========================================================
   *
   * Handles:
   * - Loading state
   * - Success response
   * - Error handling
   */
  const signinMutation = useMutation({
    mutationFn: signin,
    mutationKey: "user-signin",

    // On successful login
    onSuccess: (result) => {
      const { token } = result;

      // Store JWT token in localStorage
      localStorage.setItem("token", token);

      // Show success message
      toast.success("Logged In Successfully");

      // Redirect to home page
      setTimeout(() => {
        navigate("/");
      }, 300);
    },

    // On login error
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <section className="w-full min-h-screen flex justify-center items-center p-2 font-outfit">

      {/* Login Card */}
      <article className="p-3 w-full max-w-[350px] shadow-xl rounded-2xl">

        {/* Title */}
        <h1 className="text-orange-600 font-semibold text-3xl text-center my-5">
          Sign In
        </h1>

        {/* ==========================================================
            Formik Form
           ========================================================== */}
        <Formik
          validationSchema={signinSchema} // Yup validation rules
          initialValues={{ email: "", password: "" }} // Default form values
          onSubmit={(val) => {
            signinMutation.mutate(val); // Trigger API call
          }}
        >
          {({ values, handleChange, handleBlur }) => {
            return (
              <Form>

                {/* Email Input */}
                <input
                  type="text"
                  placeholder="Email"
                  name="email"
                  className="w-full border border-slate-100 rounded-2xl p-2 mt-2 placeholder:text-[0.8rem]"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                {/* Email Validation Error */}
                <ErrorMessage
                  name="email"
                  component="p"
                  className="text-red-500 text-[0.6rem] ps-2"
                />

                {/* Password Input */}
                <input
                  type="password"
                  placeholder="Password"
                  name="password"
                  className="w-full border border-slate-100 rounded-2xl p-2 mt-2 placeholder:text-[0.8rem]"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                {/* Password Validation Error */}
                <ErrorMessage
                  name="password"
                  component="p"
                  className="text-red-500 text-[0.6rem] ps-2"
                />

                {/* Submit Button */}
                <div className="mt-9 flex justify-center items-center">
                  <button
                    type="submit"
                    className="bg-orange-600 text-white p-3 rounded-2xl w-[90%] cursor-pointer flex justify-center items-center"
                  >
                    Sign In

                    {/* Show loader when API is loading */}
                    {signinMutation.isLoading && <Loader />}
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>

        {/* Divider */}
        <div className="mt-9 flex justify-center items-center text-[0.7rem] text-gray-300 gap-2">
          <hr className="flex-1" />
          <span>OR</span>
          <hr className="flex-1" />
        </div>

        {/* Signup Redirect */}
        <div className="mt-3 flex justify-center items-center text-[0.7rem]">
          Don't have an account?
          <Link to={"/signup"} className="hover:text-orange-600 ms-3">
            Signup
          </Link>
        </div>

      </article>
    </section>
  );
};

export default SignIn;
