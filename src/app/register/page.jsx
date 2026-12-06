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

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            setLoading(true);

            await registerUser({
                ...form,
                accountType
            });

            alert(
                "Registration successful. Please verify your email before logging in."
            );

            router.push("/login");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={styles.container}>
            <form onSubmit={handleSubmit} style={styles.form}>
                <h1>Create Your Account</h1>

                <p>Choose how you want to use Sasto Pasal.</p>

                <div style={styles.accountOptions}>
                    <button
                        type="button"
                        onClick={() => setAccountType("customer")}
                        style={{
                            ...styles.option,
                            borderColor:
                                accountType === "customer"
                                    ? "#222"
                                    : "#ccc",
                            background:
                                accountType === "customer"
                                    ? "#f2f2f2"
                                    : "#fff"
                        }}
                    >
                        <strong>Register as Customer</strong>
                        <span>Browse and purchase products.</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setAccountType("seller")}
                        style={{
                            ...styles.option,
                            borderColor:
                                accountType === "seller"
                                    ? "#222"
                                    : "#ccc",
                            background:
                                accountType === "seller"
                                    ? "#f2f2f2"
                                    : "#fff"
                        }}
                    >
                        <strong>Register as Seller</strong>
                        <span>List products and manage your shop.</span>
                    </button>
                </div>

                <p>
                    Selected account: <strong>{accountType === "customer"
                        ? "Customer"
                        : "Seller"}</strong>
                </p>

                {error && (
                    <p style={styles.error}>{error}</p>
                )}

                <label>Username</label>
                <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                    required
                    minLength={3}
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create password"
                    required
                    minLength={5}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Create Account"}
                </button>

                <p>
                    Already have an account?{" "}
                    <Link href="/login">Login</Link>
                </p>

                <Link href="/">Back to Home</Link>
            </form>
        </main>
    );
}

const styles = {
    container: {
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        background: "#fff"
    },

    form: {
        width: "100%",
        maxWidth: "480px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        padding: "25px",
        border: "1px solid #ccc",
        background: "#fff",
        color: "#222"
    },

    accountOptions: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "10px"
    },

    option: {
        minHeight: "100px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "8px",
        border: "2px solid #ccc",
        padding: "12px",
        color: "#222",
        cursor: "pointer"
    },

    error: {
        color: "red"
    }
};
