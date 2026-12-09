
import { useEffect, useState } from "react";

const STORAGE_KEY = "manageasy_notification_preferences";

const defaultPreferences = {
    email_notifications: true,
    rent_reminders: true,
    payment_updates: true,
    maintenance_updates: true,
    lease_updates: true,
    system_announcements: true,
};

function NotificationSettings() {
    const [preferences, setPreferences] = useState(defaultPreferences);
    const [message, setMessage] = useState("");

    useEffect(() => {
        try {
            const savedPreferences = localStorage.getItem(STORAGE_KEY);

            if (savedPreferences) {
                setPreferences({
                    ...defaultPreferences,
                    ...JSON.parse(savedPreferences),
                });
            }
        } catch {
            setPreferences(defaultPreferences);
        }
    }, []);

    const handleChange = (event) => {
        const { name, checked } = event.target;

        setPreferences((previous) => ({
            ...previous,
            [name]: checked,
        }));

        setMessage("");
    };

    const handleSave = (event) => {
        event.preventDefault();

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(preferences)
            );

            setMessage("Notification preferences saved successfully.");
        } catch {
            setMessage("Unable to save notification preferences.");
        }
    };

    return (
        <div className="settings-section">
            <div className="settings-section-header">
                <h2>Notification Preferences</h2>
                <p>
                    Choose which notifications you would like to receive.
                </p>
            </div>

            {message && (
                <div className="settings-success">
                    {message}
                </div>
            )}

            <form onSubmit={handleSave} className="settings-form">

                <div className="settings-notification-item">
                    <div>
                        <strong>Email Notifications</strong>
                        <p>Receive account notifications through email.</p>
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
                        <p>Receive updates about payment activities.</p>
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
                        <p>Receive notifications about lease activities.</p>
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
                    >
                        Save Preferences
                    </button>
                </div>

            </form>
        </div>
    );
}

export default NotificationSettings;
