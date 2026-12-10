
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle,
} from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import { registerUser } from "../services/authService";

import "./Register.css";

function Register() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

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

    const {
      full_name,
      email,
      phone,
      address,
      password,
      confirmPassword,
    } = formData;

    if (
      !full_name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (full_name.trim().length < 3) {
      setError("Full name must contain at least 3 characters.");
      return;
    }

    if (phone.trim().length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password cannot exceed 72 UTF-8 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        address: address.trim(),
        password,
      });

      setSuccess(true);

    } catch (err) {
      setError(err.message || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout
        title="Account created successfully"
        subtitle="Welcome to Manageasy. Your landlord account is ready."
      >
        <div className="register-success">
          <CheckCircle size={52} />

          <h3>Registration complete!</h3>

          <p>
            Your landlord account has been created successfully.
            You can now sign in and start managing your properties.
          </p>

          <Link to="/login" className="register-submit register-login-link">
            Continue to login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your landlord account"
      subtitle="Join Manageasy and manage your properties with ease."
    >
      <form className="register-form" onSubmit={handleSubmit}>
        <label htmlFor="full_name">Full name</label>

        <div className="register-input-wrapper">
          <User size={18} />

          <input
            id="full_name"
            name="full_name"
            type="text"
            placeholder="Enter your full name"
            value={formData.full_name}
            onChange={handleChange}
            autoComplete="name"
            required
          />
        </div>

        <label htmlFor="email">Email address</label>

        <div className="register-input-wrapper">
          <Mail size={18} />

          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>

        <label htmlFor="phone">Phone number</label>

        <div className="register-input-wrapper">
          <Phone size={18} />

          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleChange}
            autoComplete="tel"
            required
          />
        </div>

        <label htmlFor="address">
          Address <span className="register-optional">(Optional)</span>
        </label>

        <div className="register-input-wrapper">
          <MapPin size={18} />

          <input
            id="address"
            name="address"
            type="text"
            placeholder="Enter your address"
            value={formData.address}
            onChange={handleChange}
            autoComplete="street-address"
          />
        </div>

        <label htmlFor="password">Password</label>

        <div className="register-input-wrapper">
          <LockKeyhole size={18} />

          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          <button
            type="button"
            className="register-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <label htmlFor="confirmPassword">Confirm password</label>

        <div className="register-input-wrapper">
          <LockKeyhole size={18} />

          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          <button
            type="button"
            className="register-password-toggle"
            onClick={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
            aria-label={
              showConfirmPassword ? "Hide password" : "Show password"
            }
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <p className="register-hint">
          Your password must contain at least 8 characters.
        </p>

        {error && (
          <div className="register-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="register-submit"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create landlord account"}
        </button>

        <p className="register-login">
          Already have an account?{" "}
          <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Register;
