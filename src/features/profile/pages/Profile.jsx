
import { useEffect, useState } from "react";
import { User, Mail, Phone, MapPin, Calendar, Shield, Edit, Save, X } from "lucide-react";

import { useAuth } from "../../auth/context/AuthContext";
import { updateLandlordProfile } from "../../auth/services/authService";

import "./Profile.css";

function Profile() {
    const { user, setUser } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        full_name: "",
        phone: "",
        address: "",
    });

    useEffect(() => {
        if (user) {
            setFormData({
                full_name: user.full_name || "",
                phone: user.phone || "",
                address: user.address || "",
            });
        }
    }, [user]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function handleCancel() {
        setFormData({
            full_name: user.full_name || "",
            phone: user.phone || "",
            address: user.address || "",
        });

        setIsEditing(false);
        setError("");
        setSuccess("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (formData.full_name.trim().length < 3) {
            setError("Full name must have at least 3 characters.");
            return;
        }

        if (formData.phone.trim().length < 7) {
            setError("Please enter a valid phone number.");
            return;
        }

        if (formData.phone.trim().length > 20) {
            setError("Phone number cannot exceed 20 characters.");
            return;
        }

        if (formData.address.trim().length > 255) {
            setError("Address cannot exceed 255 characters.");
            return;
        }

        try {
            setLoading(true);

            const response = await updateLandlordProfile({
                full_name: formData.full_name.trim(),
                phone: formData.phone.trim(),
                address: formData.address.trim(),
            });

            setUser(response.user);

            setIsEditing(false);
            setSuccess("Your profile has been updated successfully.");

        } catch (err) {
            setError(err.message || "Unable to update your profile.");
        } finally {
            setLoading(false);
        }
    }

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    }

    if (!user) {
        return <p>Loading profile...</p>;
    }

    return (
        <div className="profile-page">

            <div className="profile-page-heading">
                <div>
                    <h2>My Profile</h2>
                    <p>Manage your personal account information.</p>
                </div>

                {!isEditing && (
                    <button
                        className="profile-edit-button"
                        onClick={() => {
                            setSuccess("");
                            setError("");
                            setIsEditing(true);
                        }}
                    >
                        <Edit size={17} />
                        Edit Profile
                    </button>
                )}
            </div>

            {success && (
                <div className="profile-success" role="status">
                    {success}
                </div>
            )}

            {error && (
                <div className="profile-error" role="alert">
                    {error}
                </div>
            )}

            <div className="profile-card">

                <div className="profile-card-header">
                    <div className="profile-avatar">
                        {user.full_name
                            ?.split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                    </div>

                    <div>
                        <h3>{user.full_name}</h3>
                        <p>{user.email}</p>
                        <span className="profile-role">
                            {user.role?.replace("_", " ")}
                        </span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="profile-section-heading">
                        <h3>Personal Information</h3>
                        <p>Information associated with your account.</p>
                    </div>

                    <div className="profile-fields">

                        <div className="profile-field">
                            <label htmlFor="full_name">
                                <User size={16} />
                                Full Name
                            </label>

                            <input
                                id="full_name"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                disabled={!isEditing || loading}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label htmlFor="email">
                                <Mail size={16} />
                                Email Address
                            </label>

                            <input
                                id="email"
                                value={user.email || ""}
                                disabled
                            />
                            <small>Email address cannot currently be changed.</small>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="phone">
                                <Phone size={16} />
                                Phone Number
                            </label>

                            <input
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                disabled={!isEditing || loading}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label htmlFor="address">
                                <MapPin size={16} />
                                Address
                            </label>

                            <input
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                disabled={!isEditing || loading}
                                placeholder="Enter your address"
                            />
                        </div>

                        <div className="profile-field">
                            <label>
                                <Shield size={16} />
                                Account Role
                            </label>

                            <input
                                value={user.role?.replace("_", " ") || ""}
                                disabled
                            />
                        </div>

                        <div className="profile-field">
                            <label>
                                <Calendar size={16} />
                                Account Created
                            </label>

                            <input
                                value={formatDate(user.created_at)}
                                disabled
                            />
                        </div>

                    </div>

                    {isEditing && (
                        <div className="profile-form-actions">
                            <button
                                type="button"
                                className="profile-cancel-button"
                                onClick={handleCancel}
                                disabled={loading}
                            >
                                <X size={17} />
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="profile-save-button"
                                disabled={loading}
                            >
                                <Save size={17} />
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

export default Profile;
