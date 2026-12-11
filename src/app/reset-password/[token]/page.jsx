
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { resetPassword } from "../../lib/userApi";

export default function ResetPasswordPage() {
    const params = useParams();
    const router = useRouter();

    const token = params.token;

    const [form, setForm] = useState({
        password: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (form.password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const data = await resetPassword(token, form.password);

            setSuccess(
                data.message || "Password reset successfully."
            );

            setForm({
                password: "",
                confirmPassword: ""
            });

            setTimeout(() => {
                router.replace("/login");
            }, 2500);

        } catch (err) {
            setError(err.message || "Unable to reset password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <Link href="/" className="auth-logo">
                    <span className="logo-icon">S</span>
                    Sasto Pasal
                </Link>

                <h1>Reset Password</h1>

                <p className="auth-description">
                    Create a new password for your account.
                </p>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="form-success">
                        {success}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="auth-form"
                >
                    <label>New Password</label>

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter new password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength={6}
                    />

                    <label>Confirm New Password</label>

                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm new password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                        minLength={6}
                    />

                    <button
                        type="submit"
                        className="primary-btn auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Updating Password..."
                            : "Reset Password"}
                    </button>
                </form>

                <Link href="/login" className="back-home">
                    ← Back to Login
                </Link>

            </div>
        </div>
    );
}
