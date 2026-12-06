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

        try {
            setLoading(true);

            const data = await loginUser(form);

            // Save token and user information
            saveUserSession(data);

            // Redirect based on role
            const dashboard = getDashboardPath(data.user.role);

            if (dashboard === "/login") {
                throw new Error("Invalid user role");
            }

            router.push(dashboard);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <form onSubmit={handleSubmit} style={styles.form}>

                <h1>Welcome Back!</h1>
                <p>Login to your Sasto Pasal account.</p>

                {error && <p style={styles.error}>{error}</p>}

                <label>Email</label>

                <input
                    type="email"
                    name="email"
                    placeholder="Enter email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    style={styles.input}
                />

                <label>Password</label>

                <input
                    type="password"
                    name="password"
                    placeholder="Enter password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    style={styles.input}
                />

                <button
                    type="submit"
                    disabled={loading}
                    style={styles.button}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                <p>
                    Don't have an account?{" "}
                    <Link href="/register">Register</Link>
                </p>

            </form>
        </div>
    );
}

const styles = {
    container: {
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "25px"
    },
    form: {
        width: "100%",
        maxWidth: "450px",
        padding: "30px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        background: "white"
    },
    input: {
        padding: "12px",
        border: "1px solid #ccc",
        borderRadius: "5px"
    },
    button: {
        background: "#16a34a",
        color: "white",
        padding: "12px",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer"
    },
    error: {
        color: "red"
    }
};
