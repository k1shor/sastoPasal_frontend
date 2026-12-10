
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { registerUser } from "../lib/userApi";

export default function RegisterPage() {
    const router = useRouter();

    const [accountType, setAccountType] = useState("customer");

    const [form, setForm] = useState({
        username: "",
        email: "",
        password: ""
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
        setLoading(true);

        try {
            await registerUser({
                ...form,
                accountType
            });

            setSuccess(
                accountType === "seller"
                    ? "Seller registration successful. Please verify your email and wait for any required seller approval."
                    : "Registration successful. Please verify your email before logging in."
            );

            setTimeout(() => {
                router.push("/login");
            }, 2000);

        } catch (err) {
            setError(err.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card register-card">

                <Link href="/" className="auth-logo">
                    <span className="logo-icon">S</span>
                    Sasto Pasal
                </Link>

                <h1>Create Your Account</h1>

                <p className="auth-description">
                    Choose how you want to use Sasto Pasal.
                </p>

                <div className="account-type-grid">

                    <button
                        type="button"
                        className={`account-option ${
                            accountType === "customer" ? "selected" : ""
                        }`}
                        onClick={() => setAccountType("customer")}
                    >
                        <span className="account-icon blue-icon">
                            🛍️
                        </span>

                        <span>Customer</span>

                        <small>
                            Browse products, shop and manage orders.
                        </small>
                    </button>

                    <button
                        type="button"
                        className={`account-option ${
                            accountType === "seller" ? "selected seller-selected" : ""
                        }`}
                        onClick={() => setAccountType("seller")}
                    >
                        <span className="account-icon green-icon">
                            🏪
                        </span>

                        <span>Seller</span>

                        <small>
                            List products and manage your store.
                        </small>
                    </button>

                </div>

                {error && (
                    <div className="form-error">{error}</div>
                )}

                {success && (
                    <div className="form-success">{success}</div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">

                    <label>Username</label>

                    <input
                        type="text"
                        name="username"
                        placeholder="Enter username"
                        value={form.username}
                        onChange={handleChange}
                        minLength={3}
                        required
                    />

                    <label>Email Address</label>

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        placeholder="Create password"
                        value={form.password}
                        onChange={handleChange}
                        minLength={5}
                        required
                    />

                    <button
                        type="submit"
                        className={`auth-submit ${
                            accountType === "seller"
                                ? "green-submit"
                                : "primary-btn"
                        }`}
                        disabled={loading}
                    >
                        {loading
                            ? "Creating Account..."
                            : `Register as ${accountType === "customer" ? "Customer" : "Seller"}`}
                    </button>

                </form>

                <p className="auth-bottom">
                    Already have an account?
                    <Link href="/login"> Login</Link>
                </p>

                <Link href="/" className="back-home">
                    ← Back to Homepage
                </Link>

            </div>
        </div>
    );
}
