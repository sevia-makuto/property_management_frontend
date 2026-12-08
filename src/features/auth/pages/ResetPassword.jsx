import "./ResetPassword.css";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LockKeyhole, Eye, EyeOff, CheckCircle } from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import { resetPassword } from "../services/authService";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This password reset link is missing its token.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setError("Your password is too long. Maximum is 72 UTF-8 bytes.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword(token, newPassword);

      setSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Unable to reset your password.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout
        title="Password reset successful"
        subtitle="Your Manageasy account password has been updated."
      >
        <div className="reset-success">
          <CheckCircle size={52} />
          <p>
            Your password has been changed successfully.
            You can now sign in using your new password.
          </p>
        </div>
      </AuthLayout>
    );
  }

  if (!token) {
    return (
      <AuthLayout
        title="Invalid reset link"
        subtitle="We could not find a password reset token in this link."
      >
        <div className="reset-error">
          Please request a new password reset email.
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create a new password"
      subtitle="Choose a strong password for your Manageasy account."
    >
      <form className="reset-form" onSubmit={handleSubmit}>
        <label htmlFor="newPassword">New password</label>

        <div className="reset-input-wrapper">
          <LockKeyhole size={18} />

          <input
            id="newPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your new password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <label htmlFor="confirmPassword">Confirm password</label>

        <div className="reset-input-wrapper">
          <LockKeyhole size={18} />

          <input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            aria-label={
              showConfirmPassword ? "Hide password" : "Show password"
            }
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <p className="reset-hint">
          Use at least 8 characters. Your reset link expires after 15 minutes.
        </p>

        {error && (
          <div className="reset-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="reset-submit"
          disabled={loading}
        >
          {loading ? "Resetting password..." : "Reset password"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
