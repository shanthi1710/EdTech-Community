import { useMutation } from "@apollo/client";
import { REGISTER_MUTATION, GOOGLE_AUTH_MUTATION } from "../graphql/mutations/authMutations";
import useAuth from "../hooks/useAuth";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { GoogleAuthHandler } from "../utils/googleLogin";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [registerUser, { loading }] = useMutation(REGISTER_MUTATION);
  const [googleAuthMutation] = useMutation(GOOGLE_AUTH_MUTATION);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    try {
      const res = await registerUser({
        variables: {
          name: form.name,
          email: form.email,
          password: form.password,
        },
      });

      toast.success("Account created successfully!");

      login(res.data.register.token);
      navigate("/login");

    } catch (error) {
      toast.error(error.message || "Registration failed!");
    }
  };

  const handleGoogleSignup = () => {
    GoogleAuthHandler(googleAuthMutation, login, navigate);
  };

  return (
    <div className="auth-background min-h-screen flex justify-center items-center px-4 bg-black/40">
      <Card className="w-full max-w-md shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Create an account</CardTitle>
          <CardDescription>
            Enter your information below to create your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">

            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                placeholder="Enter your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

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
              <Label>Password</Label>
              <Input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />

              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 cursor-pointer text-gray-600"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <div className="space-y-2 relative">
              <Label>Confirm Password</Label>
              <Input
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                required
              />

              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-9 cursor-pointer text-gray-600"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <Button
              type="submit"
              className="w-full py-6 rounded-xl text-base"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Account"}
            </Button>

            <Button
              variant="outline"
              className="w-full py-6 rounded-xl text-base"
              type="button"
              onClick={handleGoogleSignup}
            >
              Sign up with Google
            </Button>

            <p className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="underline font-medium">
                Sign in
              </Link>
            </p>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}
