
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { sendRequest } from "../../../services/api";
import { Eye, EyeOff } from "lucide-react";
import "../../tenants/pages/TenantInvitationAccept.css";

export default function ManagerInvitationAccept() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [existingManager, setExistingManager] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError(
        "The invitation token is missing. Please open the complete invitation link again."
      );
      return;
    }

    if (!existingManager) {
      if (!formData.full_name.trim() || !formData.password) {
        setError("Please enter your full name and create a password.");
        return;
      }

      if (formData.full_name.trim().length < 3) {
        setError("Your full name must contain at least 3 characters.");
        return;
      }

      if (formData.password.length < 8) {
        setError("Your password must contain at least 8 characters.");
        return;
      }

      if (new TextEncoder().encode(formData.password).length > 72) {
        setError("Your password must not exceed 72 bytes.");
        return;
      }
    }

    const payload = { token };

    if (!existingManager) {
      payload.full_name = formData.full_name.trim();
      payload.password = formData.password;
    }

    try {
      setLoading(true);

      const response = await sendRequest(
        "/manager-invitations/accept",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      setSuccess(
        response.message ||
          "Your manager invitation has been accepted successfully."
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to accept the invitation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tenant-accept-page">
      <div className="tenant-accept-card">
        <div className="tenant-accept-header">
          <div className="tenant-accept-logo">M</div>

          <h1>Join Manageasy</h1>

          <p>
            Accept your property manager invitation to get started.
          </p>
        </div>

        {success ? (
          <div className="tenant-accept-success">
            <div className="tenant-accept-success-icon">✓</div>

            <h2>Invitation accepted!</h2>

            <p>{success}</p>

            <p>
              You can now log in to your property manager account.
            </p>

            <Link to="/login" className="tenant-accept-button">
              Continue to Login
            </Link>
          </div>
        ) : (
          <>
            {!token && (
              <div className="tenant-accept-error">
                The invitation token is missing. Please use the complete
                invitation link.
              </div>
            )}

            {error && (
              <div className="tenant-accept-error">
                {error}
              </div>
            )}

            <div className="tenant-accept-mode">
              <button
                type="button"
                className={!existingManager ? "active" : ""}
                onClick={() => {
                  setExistingManager(false);
                  setError("");
                }}
              >
                New manager
              </button>

              <button
                type="button"
                className={existingManager ? "active" : ""}
                onClick={() => {
                  setExistingManager(true);
                  setError("");
                }}
              >
                Existing manager
              </button>
            </div>

            {existingManager && (
              <div className="tenant-accept-info">
                Already have a Manageasy property manager account?{" "}
                <Link to="/login">Log in first</Link>, then return to this
                invitation link and accept it.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {!existingManager && (
                <>
                  <div className="tenant-accept-field">
                    <label htmlFor="manager-full-name">
                      Full name *
                    </label>

                    <input
                      id="manager-full-name"
                      name="full_name"
                      type="text"
                      value={formData.full_name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      minLength={3}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="tenant-accept-field">
                    <label htmlFor="manager-password">
                      Create password *
                    </label>

                    <div className="tenant-password-wrapper">
                      <input
                        id="manager-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="At least 8 characters"
                        required
                      />

                      <button
                        type="button"
                        className="tenant-password-toggle"
                        onClick={() =>
                          setShowPassword((previous) => !previous)
                        }
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="tenant-accept-button"
                disabled={loading || !token}
              >
                {loading
                  ? "Please wait..."
                  : existingManager
                    ? "Accept Invitation"
                    : "Create Account & Accept Invitation"}
              </button>
            </form>
          </>
        )}

        <p className="tenant-accept-footer">
          By continuing, you are accepting an invitation to manage a
          property on Manageasy.
        </p>
      </div>
    </div>
  );
}
