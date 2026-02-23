import React, { useEffect, useRef, useState } from "react";
import { axiosInstance, getErrorMessage } from "../utils"; // Axios instance with JWT
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Data fetching & mutation
import { MdDelete } from "react-icons/md"; // Delete icon
import { ErrorMessage, Form, Formik } from "formik"; // Form handling
import { userUpdateSchema } from "../formikValidation"; // Validation schema
import Loader from "../components/Loader"; // Button loader
import toast from "react-hot-toast"; // Notification
import PageLoader from "../components/PageLoader"; // Full page loader

/**
 * ==========================================================
 * Profile Component
 * ==========================================================
 *
 * Responsibilities:
 * - Fetch user profile
 * - Display profile info
 * - Update name & profile image
 * - Handle image preview & delete
 * - Send multipart/form-data to backend
 */

const Profile = () => {

  // Default profile image if user has no image
  const DEFAULT_USER_IMG =
    "https://static.vecteezy.com/system/resources/previews/024/983/914/non_2x/simple-user-default-icon-free-png.png";

  // React Query client (used to refresh cached data)
  const queryClient = useQueryClient();

  // Reference to hidden file input
  const PROFILE_INPUT_REF = useRef(null);

  // State for new selected image (File object)
  const [profileImg, setProfileImg] = useState("");

  // State for existing image URL from backend
  const [userImg, setUserImg] = useState(null);

  // Get user ID from session storage
  const { id: USER_ID } =
    JSON.parse(sessionStorage.getItem("profile")) || {};

  /**
   * ==========================================================
   * Fetch User Profile API
   * ==========================================================
   */
  const fetchProfile = async () => {
    const response = await axiosInstance.get(
      `/user/public/profile/${USER_ID}`
    );
    return response.data;
  };

  /**
   * ==========================================================
   * React Query: Fetch Profile
   * ==========================================================
   */
  const {
    data: USER_PROFILE_RESPONSE,
    isLoading: USER_PROFILE_LOADING,
  } = useQuery({
    queryKey: ["user-profile-info"],
    queryFn: fetchProfile,
    enabled: sessionStorage.getItem("profile") ? true : false,
  });

  /**
   * ==========================================================
   * Update Profile API
   * ==========================================================
   * Sends multipart/form-data
   */
  const updateProfile = async (val) => {

    const formData = new FormData();

    // Append all fields into FormData
    for (const key in val) {
      formData.append(key, val[key]);
    }

    const res = await axiosInstance.put(
      `/user/secure/update`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return res.data;
  };

  /**
   * ==========================================================
   * React Query: Update Mutation
   * //In React Query, mutation is used for:

✅ Creating
✅ Updating
✅ Deleting
   * ==========================================================
   */
  const updateMutation = useMutation({
    mutationFn: updateProfile,
    mutationKey: "user-update",

    onSuccess: () => {
      toast.success("Profile updated Successfully");

      // Reset selected image
      setProfileImg("");

      // Refetch profile data
      queryClient.invalidateQueries(["user-profile-info"]);
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const { data: USER_DATA } = USER_PROFILE_RESPONSE || {};

  /**
   * ==========================================================
   * Set Existing Image From Backend
   * ==========================================================
   */
  useEffect(() => {
    if (USER_DATA?.img) {
      setUserImg(USER_DATA?.img);
    }
  }, [USER_DATA]);

  /**
   * ==========================================================
   * Open File Selector
   * ==========================================================
   */
  const handleProfileClick = () => {
    PROFILE_INPUT_REF.current.click();
  };

  /**
   * ==========================================================
   * Handle Image Selection
   * ==========================================================
   */
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setUserImg(""); // Remove old image
      setProfileImg(file); // Store new file
    }
  };

  /**
   * ==========================================================
   * Remove Selected Image
   * ==========================================================
   */
  const handleImageRemove = (e) => {
    e.stopPropagation();
    setProfileImg("");
    setUserImg("");
  };

  // Show full-page loader while profile loads
  if (USER_PROFILE_LOADING) {
    return <PageLoader />;
  }

  return (
    <section className="w-full min-h-[80vh] font-outfit p-2 flex justify-center items-start">
      <article className="w-full max-w-[400px] rounded-2xl shadow p-3">

        <h1 className="text-2xl text-center">Your Profile</h1>

        {/* ==========================================================
            Profile Image Section
           ========================================================== */}
        <div className="w-[150px] h-[150px] relative cursor-pointer mx-auto p-2">

          {/* Hidden file input */}
          <input
            type="file"
            className="hidden"
            ref={PROFILE_INPUT_REF}
            accept="image/*"
            onChange={handleImageChange}
          />

          {/* Display Image */}
          <img
            src={
              userImg
                ? userImg
                : profileImg
                ? URL.createObjectURL(profileImg)
                : DEFAULT_USER_IMG
            }
            alt="Profile"
            className="absolute rounded-full shadow w-[90%] h-[90%]"
            onClick={handleProfileClick}
          />

          {/* Delete icon */}
          {(profileImg || userImg) && (
            <MdDelete
              className="absolute bottom-3 right-2 cursor-pointer"
              onClick={handleImageRemove}
            />
          )}
        </div>

        {/* ==========================================================
            Formik Form
           ========================================================== */}
        <Formik
          validationSchema={userUpdateSchema}
          initialValues={{
            name: USER_DATA?.name,
            email: USER_DATA?.email,
          }}
          enableReinitialize
          onSubmit={(val) => {

            const updateData = {
              userId: USER_DATA?.id,
              ...val,
              img: profileImg ? profileImg : null,
              isChanged: userImg ? "false" : "true",
            };

            updateMutation.mutate(updateData);
          }}
        >
          {({ values, handleChange, handleBlur }) => (
            <Form>

              {/* Name Input */}
              <input
                type="text"
                placeholder="Name"
                name="name"
                className="w-full border border-slate-100 rounded-2xl p-2"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
              />

              <ErrorMessage
                name="name"
                component="p"
                className="text-red-500 text-[0.6rem]"
              />

              {/* Email (Read Only) */}
              <input
                type="text"
                placeholder="Email"
                name="email"
                className="w-full border border-slate-100 rounded-2xl p-2 mt-2"
                value={values.email}
                readOnly
              />

              {/* Update Button */}
              <div className="mt-9 flex justify-center items-center">
                <button
                  disabled={updateMutation.isPending}
                  type="submit"
                  className="bg-orange-600 text-white p-3 rounded-2xl w-[90%] flex justify-center items-center"
                >
                  Update
                  {updateMutation.isPending && (
                    <Loader className="text-white" />
                  )}
                </button>
              </div>

            </Form>
          )}
        </Formik>

      </article>
    </section>
  );
};

export default Profile;
