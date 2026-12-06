"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    getCurrentUser,
    logoutUser,
    getDashboardPath
} from "../lib/auth";

export default function Navbar() {
    const [userOpen, setUserOpen] = useState(false);
    const [search, setSearch] = useState("");
    const router = useRouter();

    const [user, setUser] = useState(null);

    useEffect(() => {
        setUser(getCurrentUser());
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();

        const keyword = search.trim();

        if (keyword) {
            router.push(`/?search=${encodeURIComponent(keyword)}`);
        }
    };

    const handleLogout = () => {
        logoutUser();
    };

    return (
        <nav style={styles.navbar}>
            <Link href="/" style={styles.logo}>
                Sasto Pasal
            </Link>

            <div style={styles.links}>
                <Link href="/" style={styles.link}>Home</Link>
                <Link href="/categories" style={styles.link}>Categories</Link>
                <Link href="/brands" style={styles.link}>Brands</Link>
            </div>

            <form onSubmit={handleSearch} style={styles.searchForm}>
                <input
                    type="search"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={styles.searchInput}
                />

                <button type="submit" style={styles.searchButton}>
                    Search
                </button>
            </form>

            <div style={styles.userContainer}>
                <button
                    type="button"
                    onClick={() => setUserOpen(!userOpen)}
                    style={styles.navButton}
                >
                    User {userOpen ? "▲" : "▼"}
                </button>

                {userOpen && (
                    <div style={styles.dropdown}>
                        {user ? (
                            <>
                                <p style={styles.userName}>
                                    {user.username || user.email}
                                </p>

                                <Link
                                    href={getDashboardPath(user.role)}
                                    style={styles.dropdownLink}
                                    onClick={() => setUserOpen(false)}
                                >
                                    My Dashboard
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    style={styles.dropdownButton}
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    style={styles.dropdownLink}
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    style={styles.dropdownLink}
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                )}
            </div>

            <Link href="/cart" style={styles.link}>
                Cart
            </Link>

            <Link href="/wishlist" style={styles.link}>
                Wishlist
            </Link>
        </nav>
    );
}

const styles = {
    navbar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "15px",
        padding: "15px 25px",
        borderBottom: "1px solid #ccc",
        background: "#fff",
        color: "#222"
    },
    logo: {
        fontSize: "22px",
        fontWeight: "bold",
        color: "#222",
        textDecoration: "none"
    },
    links: {
        display: "flex",
        gap: "18px"
    },
    link: {
        color: "#222",
        textDecoration: "none",
        fontSize: "14px"
    },
    searchForm: {
        display: "flex",
        gap: "5px"
    },
    searchInput: {
        width: "170px",
        padding: "8px",
        border: "1px solid #999"
    },
    searchButton: {
        padding: "8px 12px",
        background: "#eee",
        border: "1px solid #777",
        cursor: "pointer"
    },
    userContainer: {
        position: "relative"
    },
    navButton: {
        background: "#fff",
        border: "1px solid #999",
        padding: "8px 12px"
    },
    dropdown: {
        position: "absolute",
        top: "38px",
        right: 0,
        minWidth: "150px",
        background: "#fff",
        border: "1px solid #ccc",
        padding: "10px",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: "10px"
    },
    dropdownLink: {
        color: "#222",
        textDecoration: "none",
        padding: "5px"
    },
    dropdownButton: {
        textAlign: "left",
        background: "#eee",
        border: "1px solid #ccc",
        padding: "7px"
    },
    userName: {
        margin: 0,
        fontWeight: "bold",
        fontSize: "13px"
    }
};
