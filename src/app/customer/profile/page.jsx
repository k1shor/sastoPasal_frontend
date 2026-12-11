
"use client";

import { useEffect, useState } from "react";
import RoleGuard from "../../components/RoleGuard";
import { getCurrentUser } from "../../lib/auth";
import { getUserDetails, updateUser } from "../../lib/userApi";

const USER_ROLES = [0, 2];

export default function ProfilePage() {
    const [userId, setUserId] = useState("");
    const [form, setForm] = useState({
        username: "",
        address: "",
        phone: ""
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const currentUser = getCurrentUser();

                if (!currentUser?._id) {
                    throw new Error("User session not found. Please log in again.");
                }

                setUserId(currentUser._id);

                const user = await getUserDetails(currentUser._id);

                setForm({
                    username: user.username || "",
                    address: user.address || "",
                    phone: user.phone || ""
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleChange = (e) => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const updatedUser = await updateUser(userId, form);

            const currentUser = getCurrentUser();

            if (currentUser) {
                localStorage.setItem("user", JSON.stringify({
                    ...currentUser,
                    username: updatedUser.username
                }));
            }

            setMessage("Profile updated successfully.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <RoleGuard allowedRoles={USER_ROLES}>
            <main className="management-page">
                <div className="form-card">
                    <h1>My Profile</h1>
                    <p>View and update your personal information.</p>

                    {loading ? (
                        <p>Loading profile...</p>
                    ) : (
                        <form onSubmit={handleSubmit} className="management-form">
                            <label>Username</label>
                            <input
                                name="username"
                                value={form.username}
                                onChange={handleChange}
                                required
                            />

                            <label>Address</label>
                            <input
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                placeholder="Enter your address"
                            />

                            <label>Phone Number</label>
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter your phone number"
                            />

                            {error && <p className="error-message">{error}</p>}
                            {message && <p className="success-message">{message}</p>}

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    )}
                </div>
            </main>
        </RoleGuard>
    );
}
