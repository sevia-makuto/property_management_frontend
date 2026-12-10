
import { useEffect, useState } from "react";

import {
    getNotificationPreferences,
    updateNotificationPreferences,
} from "../../auth/services/authService";

const defaultPreferences = {
    email_notifications: true,
    rent_reminders: true,
    payment_updates: true,
    maintenance_updates: true,
    lease_updates: true,
    system_announcements: true,
};

// Only extract fields accepted by the backend.
function extractPreferences(data) {
    return {
        email_notifications: data.email_notifications,
        rent_reminders: data.rent_reminders,
        payment_updates: data.payment_updates,
        maintenance_updates: data.maintenance_updates,
        lease_updates: data.lease_updates,
        system_announcements: data.system_announcements,
    };
}

function NotificationSettings() {
    const [preferences, setPreferences] = useState(defaultPreferences);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // ==========================================
    // LOAD PREFERENCES
    // ==========================================

    useEffect(() => {
        let isMounted = true;

        async function loadPreferences() {
            try {
                setLoading(true);
                setError("");

                const response = await getNotificationPreferences();

                if (isMounted) {
                    setPreferences({
                        ...defaultPreferences,
                        ...extractPreferences(response.preferences),
                    });
                }

            } catch (err) {
                if (isMounted) {
                    setError(err.message);
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadPreferences();

        return () => {
            isMounted = false;
        };
    }, []);

    // ==========================================
    // HANDLE CHANGES
    // ==========================================

    const handleChange = (event) => {
        const { name, checked } = event.target;

        setPreferences((previous) => ({
            ...previous,
            [name]: checked,
        }));

        setMessage("");
        setError("");
    };

    // ==========================================
    // SAVE PREFERENCES
    // ==========================================

    const handleSave = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setMessage("");
            setError("");

            // Send only the six accepted Boolean fields.
            const cleanPreferences = extractPreferences(preferences);

            const response = await updateNotificationPreferences(
                cleanPreferences
            );

            setPreferences(
                extractPreferences(response.preferences)
            );

            setMessage(
                response.message ||
                "Notification preferences saved successfully."
            );

        } catch (err) {
            setError(
                err.message ||
                "Failed to save notification preferences."
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="settings-section">
                <div className="settings-section-header">
                    <h2>Notification Preferences</h2>
                    <p>Loading your preferences...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="settings-section">

            <div className="settings-section-header">
                <h2>Notification Preferences</h2>
                <p>
                    Choose which notifications you would like to receive.
                    Your preferences are saved to your account.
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

            <form onSubmit={handleSave} className="settings-form">

                <div className="settings-notification-item">
                    <div>
                        <strong>Email Notifications</strong>
                        <p>Receive notifications through email.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="email_notifications"
                        checked={preferences.email_notifications}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-notification-item">
                    <div>
                        <strong>Rent Reminders</strong>
                        <p>Receive reminders about upcoming rent payments.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="rent_reminders"
                        checked={preferences.rent_reminders}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-notification-item">
                    <div>
                        <strong>Payment Updates</strong>
                        <p>Receive updates about payment transactions.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="payment_updates"
                        checked={preferences.payment_updates}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-notification-item">
                    <div>
                        <strong>Maintenance Updates</strong>
                        <p>Receive updates about maintenance requests.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="maintenance_updates"
                        checked={preferences.maintenance_updates}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-notification-item">
                    <div>
                        <strong>Lease Updates</strong>
                        <p>Receive notifications about lease changes.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="lease_updates"
                        checked={preferences.lease_updates}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-notification-item">
                    <div>
                        <strong>System Announcements</strong>
                        <p>Receive important Manageasy announcements.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="system_announcements"
                        checked={preferences.system_announcements}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-form-actions">
                    <button
                        type="submit"
                        className="settings-save-button"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Preferences"}
                    </button>
                </div>

            </form>
        </div>
    );
}

export default NotificationSettings;
