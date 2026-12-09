
import { useState } from "react";

import { useAuth } from "../../auth/context/AuthContext";
import { forgotPassword } from "../../auth/services/authService";

function SecuritySettings() {
    const { user } = useAuth();

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handlePasswordReset = async (event) => {
        event.preventDefault();

        if (!user?.email) {
            setError("Your account email address could not be found.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");
            setError("");

            const response = await forgotPassword(user.email);

            setMessage(
                response.message ||
                "If your account exists, password-reset instructions have been sent to your email."
            );

        } catch (err) {
            setError(
                err.message ||
                "Unable to request a password-reset link. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="settings-section">

            <div className="settings-section-header">
                <h2>Security Settings</h2>
                <p>
                    Manage your account security and password recovery.
                </p>
            </div>

            {message && (
                <div className="settings-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="settings-error">
                    {error}
                </div>
            )}

            <div className="settings-security-card">

                <div className="settings-security-information">
                    <div className="settings-security-icon">
                        {/* <span>🔐</span> */}
                    </div>

                    <div>
                        <h3>Password Security</h3>
                        <p>
                            Request a password-reset link to securely
                            create a new password for your account.
                        </p>
                    </div>
                </div>

                <div className="settings-security-email">
                    <label>Registered Email Address</label>

                    <input
                        type="email"
                        value={user?.email || ""}
                        disabled
                    />
                </div>

                <form onSubmit={handlePasswordReset}>
                    <button
                        type="submit"
                        className="settings-save-button"
                        disabled={loading || !user?.email}
                    >
                        {loading
                            ? "Sending request..."
                            : "Send Password Reset Link"}
                    </button>
                </form>

                <p className="settings-security-note">
                    Follow the instructions sent to your email to
                    complete the password reset. Check your spam
                    folder if the email does not appear.
                </p>

            </div>

        </div>
    );
}

export default SecuritySettings;
