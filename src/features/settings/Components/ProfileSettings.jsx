
import { useEffect, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import {
    updateLandlordProfile,
    updatePropertyManagerProfile,
} from "../../auth/services/authService";
import "../../settings/Settings.css";

function ProfileSettings() {
    const { user, refreshUser } = useAuth();

    const role = user?.role;

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        address: "",
        emergency_contact: "",
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user) return;

        setFormData({
            full_name: user.full_name || "",
            email: user.email || "",
            phone:
                user.phone ||
                user.landlord_profile?.phone ||
                user.tenant_profile?.phone ||
                "",
            address:
                user.address ||
                user.landlord_profile?.address ||
                "",
            emergency_contact:
                user.tenant_profile?.emergency_contact || "",
        });
    }, [user]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        if (!["landlord", "tenant", "property_manager"].includes(role)) {
            setError("Your account cannot update profile information.");
            return;
        }

        const profileData = {
            full_name: formData.full_name.trim(),
            phone: formData.phone.trim(),
        };

        if (role === "landlord") {
            profileData.address = formData.address.trim();
        }

        if (role === "tenant") {
            profileData.emergency_contact =
                formData.emergency_contact.trim();
        }

        try {
            setLoading(true);

            await updateLandlordProfile(profileData);

            if (typeof refreshUser === "function") {
                await refreshUser();
            }

            setMessage("Your profile has been updated successfully.");

        } catch (err) {
            setError(
                err.message || "Failed to update your profile."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return <p>Loading profile information...</p>;
    }

    return (
        <div className="settings-section">
            <div className="settings-section-header">
                <h2>Profile Information</h2>
                <p>
                    Manage your personal information and contact details.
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

            <form onSubmit={handleSubmit} className="settings-form">

                <div className="settings-form-group">
                    <label htmlFor="full_name">Full Name</label>

                    <input
                        id="full_name"
                        name="full_name"
                        type="text"
                        value={formData.full_name}
                        onChange={handleChange}
                        minLength={3}
                        maxLength={100}
                        required
                    />
                </div>

                <div className="settings-form-group">
                    <label htmlFor="email">Email Address</label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        disabled
                    />

                    <small>
                        Email address cannot currently be changed.
                    </small>
                </div>

                <div className="settings-form-group">
                    <label htmlFor="phone">Phone Number</label>

                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        minLength={7}
                        maxLength={20}
                        required
                    />
                </div>

                {role === "landlord" && (
                    <div className="settings-form-group">
                        <label htmlFor="address">Address</label>

                        <textarea
                            id="address"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            maxLength={255}
                            rows={3}
                        />
                    </div>
                )}

                {role === "tenant" && (
                    <div className="settings-form-group">
                        <label htmlFor="emergency_contact">
                            Emergency Contact
                        </label>

                        <input
                            id="emergency_contact"
                            name="emergency_contact"
                            type="text"
                            value={formData.emergency_contact}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="Enter emergency contact"
                        />
                    </div>
                )}

                <div className="settings-form-actions">
                    <button
                        type="submit"
                        disabled={loading}
                        className="settings-save-button"
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </div>

            </form>
        </div>
    );
}

export default ProfileSettings;
