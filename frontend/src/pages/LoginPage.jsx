import { useState } from "react";
import { useMutation } from "@apollo/client";
import { LOGIN_MUTATION, GOOGLE_AUTH_MUTATION } from "../graphql/mutations/authMutations";
import useAuth from "../hooks/useAuth";
import { GoogleAuthHandler } from "../utils/googleLogin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { FaEye, FaEyeSlash } from "react-icons/fa";
import ForgotPasswordDialog from "../components/pages/ForgotPasswordDialog";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const [loginUser, { loading }] = useMutation(LOGIN_MUTATION);
  const [googleAuthMutation] = useMutation(GOOGLE_AUTH_MUTATION);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await loginUser({ variables: form });

      if (res?.data?.login?.token) {
        login(res.data.login.token);
        toast.success("Login successful!");

        navigate("/feed");
      }
    } catch (error) {
      toast.error(error.message || "Login failed");
    }
  };

  const handleGoogleLogin = async () => {
    GoogleAuthHandler(googleAuthMutation, login, navigate);
  };

  return (
    <div className="auth-background min-h-screen flex justify-center items-center px-4 bg-black/40">
      <Card className="w-full max-w-md shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">
            Login to your account
          </CardTitle>
          <CardDescription>
            Enter your email below to access your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">

            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                placeholder="Enter your email here"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2 relative">
              <div className="flex justify-between items-center">
                <Label>Password</Label>

                <span
                  onClick={() => setForgotOpen(true)}
                  className="text-sm text-gray-600 hover:underline cursor-pointer"
                >
                  Forgot your password?
                </span>
              </div>

              <Input
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />

              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-8 cursor-pointer text-gray-600"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <Button
              type="submit"
              className="w-full py-6 rounded-xl text-base"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>

            <Button
              variant="outline"
              className="w-full py-6 rounded-xl text-base"
              type="button"
              onClick={handleGoogleLogin}
            >
              Login with Google
            </Button>

            <p className="text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link to="/register" className="underline font-medium">
                Sign up
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>

      <ForgotPasswordDialog open={forgotOpen} setOpen={setForgotOpen} />
    </div>
  );
}
