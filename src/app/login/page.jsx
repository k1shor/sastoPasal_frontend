
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { loginUser } from "../lib/userApi";
import {
    saveUserSession,
    getDashboardPath
} from "../lib/auth";

export default function LoginPage() {
    const router = useRouter();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await loginUser(form);

            if (!data.token || !data.user) {
                throw new Error("Invalid login response from server.");
            }

            const dashboard = getDashboardPath(data.user.role);

            if (dashboard === "/login") {
                throw new Error("Your account has an invalid role.");
            }

            saveUserSession(data);

            router.replace(dashboard);

        } catch (err) {
            setError(err.message || "Unable to login.");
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

                <h1>Welcome Back!</h1>

                <p className="auth-description">
                    Login to your account to continue shopping
                    or managing your store.
                </p>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">

                    <label>Email Address</label>

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        className="primary-btn auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <div className="auth-divider">
                    OR
                </div>

                <p className="auth-bottom">
                    Don't have an account?
                    <Link href="/register"> Register here</Link>
                </p>

                <Link href="/" className="back-home">
                    ← Back to Homepage
                </Link>

            </div>
        </div>
    );
}
