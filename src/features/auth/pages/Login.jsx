
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/authService";

import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Your password exceeds the maximum allowed length.");
      return;
    }

    try {
      setLoading(true);

      await loginUser({
        email: email.trim().toLowerCase(),
        password,
      });

      // Retrieve the authenticated user's details.
      const authenticatedUser = await refreshUser();

      if (!authenticatedUser) {
        throw new Error(
          "Login succeeded, but we could not retrieve your account. Please try again."
        );
      }

      // Navigate to the dashboard after authentication.
      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your properties with ease."
    >
      <form className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Email address</label>

        <div className="login-input-wrapper">
          <Mail size={18} />

          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="login-password-heading">
          <label htmlFor="password">Password</label>

          <Link to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <div className="login-input-wrapper">
          <LockKeyhole size={18} />

          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="login-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="login-submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="login-register">
          Don't have an account?{" "}
          <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Login;
