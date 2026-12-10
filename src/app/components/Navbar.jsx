
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
    getCurrentUser,
    logoutUser,
    getDashboardPath
} from "../lib/auth";

export default function Navbar() {
    const [user, setUser] = useState(null);
    const [search, setSearch] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        setUser(getCurrentUser());
    }, [pathname]);

    const handleSearch = (e) => {
        e.preventDefault();

        const keyword = search.trim();

        if (keyword) {
            router.push(
                `/products?search=${encodeURIComponent(keyword)}`
            );
            setSearch("");
            setMenuOpen(false);
        }
    };

    const handleLogout = () => {
        logoutUser();
    };

    const role = user ? Number(user.role) : null;

    return (
        <header className="navbar">
            <div className="navbar-container">

                <Link href="/" className="navbar-logo">
                    <span className="logo-icon">S</span>
                    <span>Sasto Pasal</span>
                </Link>

                <button
                    className="mobile-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

                <nav className={`navbar-content ${menuOpen ? "open" : ""}`}>

                    <div className="navbar-links">
                        <Link href="/" onClick={() => setMenuOpen(false)}>
                            Home
                        </Link>

                        <Link href="/categories" onClick={() => setMenuOpen(false)}>
                            Categories
                        </Link>

                        <Link href="/products" onClick={() => setMenuOpen(false)}>
                            Products
                        </Link>
                    </div>

                    <form
                        className="navbar-search"
                        onSubmit={handleSearch}
                    >
                        <input
                            type="search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button type="submit">
                            Search
                        </button>
                    </form>

                    <div className="navbar-actions">

                        {!user ? (
                            <>
                                <Link
                                    href="/login"
                                    className="login-link"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    className="register-link"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Register
                                </Link>
                            </>
                        ) : (
                            <>
                                {role === 0 && (
                                    <>
                                        <Link href="/customer/cart">
                                            Cart
                                        </Link>

                                        <Link href="/customer/wishlist">
                                            Wishlist
                                        </Link>
                                    </>
                                )}

                                <Link
                                    href={getDashboardPath(role)}
                                    className="account-link"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    {role === 1
                                        ? "Admin Dashboard"
                                        : role === 2
                                        ? "Seller Dashboard"
                                        : "My Account"}
                                </Link>

                                <button
                                    className="logout-link"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </>
                        )}

                    </div>
                </nav>
            </div>
        </header>
    );
}
