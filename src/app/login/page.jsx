
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    loginUser,
    forgetPassword
} from "../lib/userApi";

import {
    
    saveUserSession,
    getDashboardPath
} from "../lib/auth";

export default function LoginPage() {
    const router = useRouter();

    // Login form
    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    // Forgot password form
    const [resetEmail, setResetEmail] = useState("");
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    // Loading states
    const [loading, setLoading] = useState(false);
    const [resetLoading, setResetLoading] = useState(false);

    // Messages
    const [error, setError] = useState("");
    const [resetError, setResetError] = useState("");
    const [success, setSuccess] = useState("");

    // Handle login input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Login
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const data = await loginUser(form);

            if (!data.token || !data.user) {
                throw new Error(
                    "Invalid login response from server."
                );
            }

            const dashboard = getDashboardPath(data.user.role);

            if (dashboard === "/login") {
                throw new Error(
                    "Your account has an invalid role."
                );
            }

            saveUserSession(data);

            router.replace(dashboard);

        } catch (err) {
            setError(
                err.message || "Unable to login."
            );
        } finally {
            setLoading(false);
        }
    };

    // Open forgot password section
    const openForgotPassword = () => {
        setResetEmail(form.email);
        setShowForgotPassword(true);

        setError("");
        setResetError("");
        setSuccess("");
    };

    // Return to login section
    const closeForgotPassword = () => {
        setShowForgotPassword(false);

        setResetError("");
        setSuccess("");
    };

    // Send password reset email
    const handleForgotPassword = async (e) => {
        e.preventDefault();

        setResetError("");
        setSuccess("");
        setResetLoading(true);

        try {
            if (!resetEmail.trim()) {
                throw new Error(
                    "Please enter your registered email address."
                );
            }

            const data = await forgetPassword(
                resetEmail.trim()
            );

            setSuccess(
                data.message ||
                "If an account exists with this email, a password reset link has been sent. Please check your inbox."
            );

        } catch (err) {
            setResetError(
                err.message ||
                "Unable to send password reset link."
            );
        } finally {
            setResetLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                {/* Logo */}
                <Link href="/" className="auth-logo">
                    <span className="logo-icon">S</span>
                    Sasto Pasal
                </Link>

                {showForgotPassword ? (

                    /* FORGOT PASSWORD SECTION */
                    <>
                        <h1>Forgot Password?</h1>

                        <p className="auth-description">
                            Don't worry! Enter your registered
                            email address below and we will send
                            you a password reset link.
                        </p>

                        {resetError && (
                            <div className="form-error">
                                {resetError}
                            </div>
                        )}

                        {success && (
                            <div className="form-success">
                                {success}
                            </div>
                        )}

                        <form
                            onSubmit={handleForgotPassword}
                            className="auth-form"
                        >

                            <label>Email Address</label>

                            <input
                                type="email"
                                placeholder="Re-enter your email"
                                value={resetEmail}
                                onChange={(e) =>
                                    setResetEmail(e.target.value)
                                }
                                required
                            />

                            <button
                                type="submit"
                                className="primary-btn auth-submit"
                                disabled={resetLoading}
                            >
                                {resetLoading
                                    ? "Sending Reset Link..."
                                    : "Send Reset Link"}
                            </button>

                        </form>

                        <p className="auth-bottom">
                            Remember your password?

                            <button
                                type="button"
                                className="text-btn"
                                onClick={closeForgotPassword}
                            >
                                Back to Login
                            </button>
                        </p>
                    </>

                ) : (

                    /* NORMAL LOGIN SECTION */
                    <>
                        <h1>Welcome Back!</h1>

                        <p className="auth-description">
                            Login to your account to continue
                            shopping or managing your store.
                        </p>

                        {error && (
                            <div className="form-error">
                                {error}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="auth-form"
                        >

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

                            {/* Forgot Password Link */}
                            <div className="forgot-password">
                                <button
                                    type="button"
                                    className="text-btn"
                                    onClick={openForgotPassword}
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                className="primary-btn auth-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Logging in..."
                                    : "Login"}
                            </button>

                        </form>

                        <div className="auth-divider">
                            OR
                        </div>

                        <p className="auth-bottom">
                            Don't have an account?

                            <Link href="/register">
                                {" "}Register here
                            </Link>
                        </p>
                    </>
                )}

                {/* Back to Homepage */}
                <Link
                    href="/"
                    className="back-home"
                >
                    ← Back to Homepage
                </Link>

            </div>
        </div>
    );
}
