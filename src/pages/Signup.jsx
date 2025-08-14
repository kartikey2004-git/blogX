import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import authService from "../appwrite/auth.js";
import { login } from "../store/authSlice.js";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const { register, handleSubmit } = useForm();

  const create = async (data) => {
    setError("");
    try {
      const userData = await authService.createAccount(data);
      if (userData) {
        const userData = await authService.getCurrentUser();
        if (userData) dispatch(login({ userData }));
        navigate("/");
      }
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="min-h-screen -mt-24 flex items-center justify-center p-3 sm:p-4 lg:p-6">
      <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-gray-900 mb-2">
            Create Account
          </h1>
          <p className="text-gray-600 text-base sm:text-lg lg:text-xl">
            Sign up to start sharing your stories
          </p>
        </div>
        <div className="bg-white/80 backdrop-blur-sm py-6 sm:py-8 lg:py-10 px-4 sm:px-6 lg:px-8 shadow-2xl rounded-2xl border border-white/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 bg-gradient-to-bl from-blue-100/50 to-transparent rounded-full -translate-y-10 sm:-translate-y-14 lg:-translate-y-16 translate-x-10 sm:translate-x-14 lg:translate-x-16"></div>

          <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-tr from-purple-100/50 to-transparent rounded-full translate-y-8 sm:translate-y-10 lg:translate-y-12 -translate-x-8 sm:-translate-x-10 lg:-translate-x-12"></div>

          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-start sm:items-center">
                <svg
                  className="w-5 h-5 text-red-400 mr-2 mt-0.5 sm:mt-0 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <p className="text-red-600 text-sm sm:text-base leading-relaxed">
                  {error}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(create)} className="space-y-6">
            <div>
              <Input
                label="Full Name"
                className="text-sm sm:text-base"
                placeholder="Enter your full name"
                {...register("name", {
                  required: true,
                })}
              />
            </div>

            <div>
              <Input
                label="Email"
                placeholder="Enter your email"
                className="text-sm sm:text-base"
                type="email"
                {...register("email", {
                  required: true,
                  validate: {
                    matchPatern: (value) =>
                      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(
                        value
                      ) || "Email address must be a valid address",
                  },
                })}
              />
            </div>

            <div>
              <Input
                label="Password"
                type="password"
                className="text-sm sm:text-base"
                placeholder="Enter your password"
                {...register("password", {
                  required: true,
                })}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 py-3 sm:py-3.5 lg:py-4 text-sm sm:text-base lg:text-lg font-medium transition-all duration-200 focus:ring-4 focus:ring-blue-200"
            >
              Create Account
            </Button>
          </form>

          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-100">
            <p className="text-center text-gray-600 text-sm sm:text-base">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
        <div className="text-center mt-6 sm:mt-8">
          <p className="text-xs sm:text-sm text-gray-500">
            Secure signup powered by BlogX
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
