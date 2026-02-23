import React from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { signupSchema } from "../formikValidation";
import { API_URL, getErrorMessage } from "../utils";
import Loader from "../components/Loader";

const Signup = () => {

    const navigate = useNavigate();

  const signUp = async (val) => {//➡ Creates async function to call backend
//                              ➡ val contains: { name, email, password }

    const res = await axios.post(
      `${API_URL}/user/public/signup`,
      val
    );//➡ Sends POST request to backend 
    //  ➡ URL example:public/sighup/


    return res.data;
        // ➡ Returns backend response (contains JWT token)
  };
//Mutation =
// 👉 Create
// 👉 Update
// 👉 Delete
  const signupMutation = useMutation({//➡ Creates mutation for POST request
//                                      ➡ Handles loading, success, error
    mutationFn: signUp,//➡ Calls signUp() when form submits
    mutationKey: "user-signup",
    onSuccess: (result) => {//➡ Runs when backend returns success
        const {token} = result;//➡ Extract JWT token from response
        localStorage.setItem("token",token);//➡ Stores JWT in browser
//                                ➡ Used for future authenticated requests
      toast.success("Account created Successfully");//➡ Shows popup message
      setTimeout(()=>{
        navigate("/");//➡ Redirects to home page
   },300)
    },
    onError: (error) => {//➡ Shows error message if signup fails
        console.log(error)
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <section className="w-full min-h-screen flex justify-center items-center p-2 font-outfit">
      <article className="p-3 w-full max-w-[350px] shadow-xl rounded-2xl">
        <h1 className="text-orange-600 font-semibold text-3xl text-center my-5">
          Sign Up
        </h1>

        <Formik
        validationSchema={signupSchema}//➡ Manages form state and validation
        initialValues={{name:"",email:"",password:""}}//➡ Initial empty values
        onSubmit={(val)=>{//➡ When user clicks Submit:
//                         ➡ Sends data to backend
            console.log(val)
            signupMutation.mutate(val);
        }}
        >
          {({ values ,handleChange,handleBlur }) => {
            return (
              <Form>
                <input
                  type="text"
                  placeholder="Name"
                  name="name"
                  className="w-full border border-slate-100 rounded-2xl p-2 placeholder:text-[0.8rem]"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <ErrorMessage name="name" component="p" className="text-red-500 text-[0.6rem] ps-2" />
                <input
                  type="text"
                  placeholder="Email"
                  name="email"
                  className="w-full border border-slate-100 rounded-2xl p-2 mt-2 placeholder:text-[0.8rem]"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <ErrorMessage name="email" component="p" className="text-red-500 text-[0.6rem] ps-2" />
                <input
                  type="text"
                  placeholder="Password"
                  name="password"
                  className="w-full border border-slate-100 rounded-2xl p-2 mt-2 placeholder:text-[0.8rem]"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <ErrorMessage name="password" component="p" className="text-red-500 text-[0.6rem] ps-2" />

                <div className="mt-9 flex justify-center items-center">
                  <button type="submit" className="bg-orange-600 text-white p-3 rounded-2xl w-[90%] cursor-pointer flex justify-center items-center">
                    SignUp

                    {
                        signupMutation.isLoading && <Loader/>//lazyloading
                    }

                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>

        <div className="mt-9 flex justify-center items-center text-[0.7rem] text-gray-300 gap-2">
          <hr className="flex-1" /> <span>OR</span> <hr className="flex-1" />
        </div>

        <div className="mt-3 flex justify-center items-center text-[0.7rem]">
          Already have an account?{" "}
          <Link to={"/signin"} className="hover:text-orange-600 ms-3">
            Signin
          </Link>
        </div>
      </article>
    </section>
  );
};

export default Signup;
