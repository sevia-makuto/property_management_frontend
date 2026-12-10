
import { useState } from "react";

import { useAuth } from "../../auth/context/AuthContext";

import {
    forgotPassword,
    changePassword,
} from "../../auth/services/authService";

function SecuritySettings() {
    const { user } = useAuth();

    // Change password form state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Password visibility
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Change password status
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    // Password recovery state
    const [resetLoading, setResetLoading] = useState(false);
    const [resetMessage, setResetMessage] = useState("");
    const [resetError, setResetError] = useState("");

    // ==========================================
    // CHANGE PASSWORD
    // ==========================================

    const handleChangePassword = async (event) => {
        event.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError(
                "Your new password must have at least 8 characters."
            );
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setPasswordError(
                "Your new password cannot exceed 72 bytes."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("The new passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError(
                "Your new password must be different from your current password."
            );
            return;
        }

        try {
            setChangingPassword(true);

            const response = await changePassword({
                currentPassword,
                newPassword,
            });

            setPasswordMessage(
                response.message || "Password changed successfully."
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (err) {
            setPasswordError(
                err.message || "Failed to change password. Please try again."
            );
        } finally {
            setChangingPassword(false);
        }
    };


    // ==========================================
    // REQUEST PASSWORD RESET EMAIL
    // ==========================================

    const handlePasswordReset = async (event) => {
        event.preventDefault();

        setResetMessage("");
        setResetError("");

        if (!user?.email) {
            setResetError(
                "Your account email address could not be found."
            );
            return;
        }

        try {
            setResetLoading(true);

            const response = await forgotPassword(user.email);

            setResetMessage(
                response.message ||
                "If your account exists, password-reset instructions have been sent to your email."
            );

        } catch (err) {
            setResetError(
                err.message ||
                "Unable to request a password-reset link. Please try again."
            );
        } finally {
            setResetLoading(false);
        }
    };


    // ==========================================
    // COMPONENT UI
    // ==========================================

    return (
        <div className="settings-section">

            <div className="settings-section-header">
                <h2>Security Settings</h2>
                <p>
                    Manage your account password and security.
                </p>
            </div>


            {/* ==================================
                CHANGE PASSWORD
            ================================== */}

            <div className="settings-security-card">

                <div className="settings-security-information">
                    <div className="settings-security-icon">
                        <span>🔐</span>
                    </div>

                    <div>
                        <h3>Change Password</h3>
                        <p>
                            Update your password by verifying your
                            current password first.
                        </p>
                    </div>
                </div>

                {passwordMessage && (
                    <div className="settings-success" role="status">
                        {passwordMessage}
                    </div>
                )}

                {passwordError && (
                    <div className="settings-error" role="alert">
                        {passwordError}
                    </div>
                )}

                <form onSubmit={handleChangePassword}>

                    <div className="settings-security-email">
                        <label htmlFor="currentPassword">
                            Current Password
                        </label>

                        <div className="settings-password-input">
                            <input
                                id="currentPassword"
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                                onChange={(event) =>
                                    setCurrentPassword(event.target.value)
                                }
                                placeholder="Enter your current password"
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                                aria-label={
                                    showCurrentPassword
                                        ? "Hide current password"
                                        : "Show current password"
                                }
                            >
                                {showCurrentPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>


                    <div className="settings-security-email">
                        <label htmlFor="newPassword">
                            New Password
                        </label>

                        <div className="settings-password-input">
                            <input
                                id="newPassword"
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(event) =>
                                    setNewPassword(event.target.value)
                                }
                                placeholder="Enter your new password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                                aria-label={
                                    showNewPassword
                                        ? "Hide new password"
                                        : "Show new password"
                                }
                            >
                                {showNewPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        <small>
                            Use at least 8 characters.
                        </small>
                    </div>


                    <div className="settings-security-email">
                        <label htmlFor="confirmPassword">
                            Confirm New Password
                        </label>

                        <div className="settings-password-input">
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                placeholder="Confirm your new password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide confirmation password"
                                        : "Show confirmation password"
                                }
                            >
                                {showConfirmPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>


                    <button
                        type="submit"
                        className="settings-save-button"
                        disabled={changingPassword}
                    >
                        {changingPassword
                            ? "Changing Password..."
                            : "Change Password"}
                    </button>

                </form>

            </div>


            {/* ==================================
                PASSWORD RECOVERY
            ================================== */}

            <div className="settings-security-card">

                <div className="settings-security-information">
                    <div className="settings-security-icon">
                        <span>📧</span>
                    </div>

                    <div>
                        <h3>Forgot Your Password?</h3>
                        <p>
                            Request a password-reset link if you
                            cannot remember your current password.
                        </p>
                    </div>
                </div>


                {resetMessage && (
                    <div className="settings-success" role="status">
                        {resetMessage}
                    </div>
                )}

                {resetError && (
                    <div className="settings-error" role="alert">
                        {resetError}
                    </div>
                )}


                <div className="settings-security-email">
                    <label htmlFor="registeredEmail">
                        Registered Email Address
                    </label>

                    <input
                        id="registeredEmail"
                        type="email"
                        value={user?.email || ""}
                        disabled
                    />
                </div>


                <form onSubmit={handlePasswordReset}>
                    <button
                        type="submit"
                        className="settings-save-button"
                        disabled={resetLoading || !user?.email}
                    >
                        {resetLoading
                            ? "Sending Request..."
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
