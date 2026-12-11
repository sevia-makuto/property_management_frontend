
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { acceptLandlordInvitation } from "../services/landlordInvitationAcceptanceService";
import "../../tenants/pages/TenantInvitationAccept.css";

export default function LandlordInvitationAccept() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";

    const [formData, setFormData] = useState({
        full_name: "",
        phone: "",
        address: "",
        password: "",
        confirmPassword: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
            setError("Your invitation token is missing. Please use the complete invitation link.");
            return;
        }

        if (formData.full_name.trim().length < 3) {
            setError("Your full name must contain at least 3 characters.");
            return;
        }

        if (formData.phone.trim().length < 7 || formData.phone.trim().length > 20) {
            setError("Please enter a valid phone number.");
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

        if (formData.password !== formData.confirmPassword) {
            setError("Your passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await acceptLandlordInvitation({
                token,
                full_name: formData.full_name.trim(),
                phone: formData.phone.trim(),
                address: formData.address.trim(),
                password: formData.password,
            });

            setSuccess(
                response.message ||
                "Your landlord account has been created successfully."
            );
        } catch (err) {
            setError(
                err.message ||
                "Unable to accept your invitation. Please try again."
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
                        Complete your landlord account registration using
                        your invitation.
                    </p>
                </div>

                {success ? (
                    <div className="tenant-accept-success">
                        <div className="tenant-accept-success-icon">✓</div>

                        <h2>Account created!</h2>

                        <p>{success}</p>

                        <p>
                            Your landlord account is ready. You can now
                            log in to Manageasy.
                        </p>

                        <Link to="/login" className="tenant-accept-button">
                            Continue to Login
                        </Link>
                    </div>
                ) : (
                    <>
                        {!token && (
                            <div className="tenant-accept-error">
                                Your invitation token is missing.
                                Please open the complete invitation link.
                            </div>
                        )}

                        {error && (
                            <div className="tenant-accept-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="tenant-accept-field">
                                <label htmlFor="landlord-full-name">
                                    Full name *
                                </label>

                                <input
                                    id="landlord-full-name"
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
                                <label htmlFor="landlord-phone">
                                    Phone number *
                                </label>

                                <input
                                    id="landlord-phone"
                                    name="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    minLength={7}
                                    maxLength={20}
                                    required
                                />
                            </div>

                            <div className="tenant-accept-field">
                                <label htmlFor="landlord-address">
                                    Address (optional)
                                </label>

                                <input
                                    id="landlord-address"
                                    name="address"
                                    type="text"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your address"
                                    maxLength={255}
                                />
                            </div>

                            <div className="tenant-accept-field">
                                <label htmlFor="landlord-password">
                                    Create password *
                                </label>

                                <div className="tenant-password-wrapper">
                                    <input
                                        id="landlord-password"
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

                            <div className="tenant-accept-field">
                                <label htmlFor="landlord-confirm-password">
                                    Confirm password *
                                </label>

                                <div className="tenant-password-wrapper">
                                    <input
                                        id="landlord-confirm-password"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Enter your password again"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="tenant-password-toggle"
                                        onClick={() =>
                                            setShowConfirmPassword((previous) => !previous)
                                        }
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="tenant-accept-button"
                                disabled={loading || !token}
                            >
                                {loading
                                    ? "Creating account..."
                                    : "Create Landlord Account"}
                            </button>

                        </form>
                    </>
                )}

                <p className="tenant-accept-footer">
                    By continuing, you agree to use Manageasy as a
                    registered landlord.
                </p>

            </div>
        </div>
    );
}
