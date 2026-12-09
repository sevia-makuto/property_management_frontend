
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { sendRequest } from "../../../services/api";
import "./TenantInvitationAccept.css";
import { Eye, EyeOff } from "lucide-react";

export default function TenantInvitationAccept() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [existingTenant, setExistingTenant] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    password: "",
    phone: "",
    national_id: "",
    emergency_contact: "",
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
      setError("The invitation token is missing. Please open the invitation link again.");
      return;
    }

    if (!existingTenant) {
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
        setError("Your password is too long. Use no more than 72 bytes.");
        return;
      }
    }

    const payload = { token };

    if (!existingTenant) {
      payload.full_name = formData.full_name.trim();
      payload.password = formData.password;

      if (formData.phone.trim()) payload.phone = formData.phone.trim();
      if (formData.national_id.trim()) payload.national_id = formData.national_id.trim();
      if (formData.emergency_contact.trim()) {
        payload.emergency_contact = formData.emergency_contact.trim();
      }
    }

    try {
      setLoading(true);

      const response = await sendRequest("/tenant-invitations/accept", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(
        response.message ||
          "Your invitation has been accepted successfully. You are now associated with the property."
      );
    } catch (err) {
      setError(err.message || "Unable to accept the invitation. Please try again.");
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
          <p>Accept your property invitation to get started.</p>
        </div>

        {success ? (
          <div className="tenant-accept-success">
            <div className="tenant-accept-success-icon">✓</div>
            <h2>Invitation accepted!</h2>
            <p>{success}</p>
            <Link to="/login" className="tenant-accept-button">
              Continue to Login
            </Link>
          </div>
        ) : (
          <>
            {!token && (
              <div className="tenant-accept-error">
                The invitation token is missing. Please use the complete invitation link.
              </div>
            )}

            {error && <div className="tenant-accept-error">{error}</div>}

            <div className="tenant-accept-mode">
              <button
                type="button"
                className={!existingTenant ? "active" : ""}
                onClick={() => {
                  setExistingTenant(false);
                  setError("");
                }}
              >
                New tenant
              </button>

              <button
                type="button"
                className={existingTenant ? "active" : ""}
                onClick={() => {
                  setExistingTenant(true);
                  setError("");
                }}
              >
                Existing tenant
              </button>
            </div>

            {existingTenant && (
              <div className="tenant-accept-info">
                Already have a Manageasy account?{" "}
                <Link to="/login">Log in first</Link>, then return to this invitation
                link and accept it.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {!existingTenant && (
                <>
                  <div className="tenant-accept-field">
                    <label htmlFor="full_name">Full name *</label>
                    <input
                      id="full_name"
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
  <label htmlFor="password">Create password *</label>

  <div className="tenant-password-wrapper">
    <input
      id="password"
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
      onClick={() => setShowPassword((previous) => !previous)}
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
</div>

                  <div className="tenant-accept-field">
                    <label htmlFor="phone">Phone number</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      maxLength={20}
                    />
                  </div>

                  <div className="tenant-accept-field">
                    <label htmlFor="national_id">National ID</label>
                    <input
                      id="national_id"
                      name="national_id"
                      type="text"
                      value={formData.national_id}
                      onChange={handleChange}
                      placeholder="Enter your national ID"
                      maxLength={30}
                    />
                  </div>

                  <div className="tenant-accept-field">
                    <label htmlFor="emergency_contact">Emergency contact</label>
                    <input
                      id="emergency_contact"
                      name="emergency_contact"
                      type="text"
                      value={formData.emergency_contact}
                      onChange={handleChange}
                      placeholder="Name or contact details"
                      maxLength={100}
                    />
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
                  : existingTenant
                    ? "Accept Invitation"
                    : "Create Account & Accept Invitation"}
              </button>
            </form>
          </>
        )}

        <p className="tenant-accept-footer">
          By continuing, you are accepting an invitation to join a property on Manageasy.
        </p>
      </div>
    </div>
  );
}
