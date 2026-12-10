
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import { forgotPassword } from "../services/authService";

import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      await forgotPassword(email.trim().toLowerCase());
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Unable to process your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email address and we'll send you instructions to reset your password."
    >
      {success ? (
        <div className="forgot-success">
          <CheckCircle size={48} />
          <h3>Check your email</h3>
          <p>
            If an account exists with that email, password reset
            instructions will be sent.
          </p>
          <Link to="/login" className="forgot-submit">
            Return to login
          </Link>
        </div>
      ) : (
        <form className="forgot-form" onSubmit={handleSubmit}>
          <label htmlFor="forgot-email">Email address</label>

          <div className="forgot-input-wrapper">
            <Mail size={18} />
            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {error && (
            <div className="forgot-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="forgot-submit"
            disabled={loading}
          >
            {loading ? "Sending instructions..." : "Send reset instructions"}
          </button>

          <Link to="/login" className="forgot-back">
            <ArrowLeft size={16} />
            Back to login
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}

export default ForgotPassword;
