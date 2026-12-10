
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import DashboardSidebar from "./DashboardSidebar";

import {
    getCurrentUser,
    getDashboardPath
} from "../lib/auth";

const dashboardData = {
    0: {
        title: "Customer Dashboard",
        description: "Manage your shopping activities.",
        welcome: "Welcome back",
        cards: [
            {
                title: "Browse Products",
                description: "Explore new and used products.",
                link: "/products",
                icon: "🛍️",
                color: "blue"
            },
            {
                title: "My Cart",
                description: "View and manage your shopping cart.",
                link: "/customer/cart",
                icon: "🛒",
                color: "green"
            },
            {
                title: "Wishlist",
                description: "View your saved products.",
                link: "/customer/wishlist",
                icon: "♡",
                color: "red"
            },
            {
                title: "My Orders",
                description: "Track your purchases and orders.",
                link: "/customer/orders",
                icon: "▣",
                color: "blue"
            },
            {
                title: "My Reviews",
                description: "Review products you have purchased.",
                link: "/customer/reviews",
                icon: "☆",
                color: "green"
            },
            {
                title: "My Profile",
                description: "Manage your account information.",
                link: "/customer/profile",
                icon: "○",
                color: "blue"
            }
        ]
    },

    1: {
        title: "Admin Dashboard",
        description: "Monitor and manage the entire marketplace.",
        welcome: "Welcome, Administrator",
        cards: [
            {
                title: "Manage Users",
                description: "View and manage customer and seller accounts.",
                link: "/admin/users",
                icon: "♙",
                color: "blue"
            },
            {
                title: "Manage Categories",
                description: "Create, update and remove product categories.",
                link: "/categories",
                icon: "▤",
                color: "green"
            },
            {
                title: "Manage Products",
                description: "Review and manage marketplace listings.",
                link: "/admin/products",
                icon: "▦",
                color: "blue"
            },
            {
                title: "Manage Orders",
                description: "Monitor and manage customer orders.",
                link: "/admin/orders",
                icon: "▣",
                color: "red"
            },
            {
                title: "Verify Sellers",
                description: "Review seller verification requests.",
                link: "/admin/verifications",
                icon: "✓",
                color: "green"
            }
        ]
    },

    2: {
        title: "Seller Dashboard",
        description: "Manage your store, products and orders.",
        welcome: "Welcome to your store",
        cards: [
            {
                title: "My Products",
                description: "View and manage your own product listings.",
                link: "/seller/products",
                icon: "▦",
                color: "blue"
            },
            {
                title: "Add Product",
                description: "List a new product in the marketplace.",
                link: "/seller/products/add",
                icon: "+",
                color: "green"
            },
            {
                title: "Inventory",
                description: "Update stock and product availability.",
                link: "/seller/inventory",
                icon: "▤",
                color: "blue"
            },
            {
                title: "My Orders",
                description: "View orders containing your products.",
                link: "/seller/orders",
                icon: "▣",
                color: "red"
            },
            {
                title: "Sales",
                description: "Review your store's sales information.",
                link: "/seller/sales",
                icon: "↗",
                color: "green"
            }
        ]
    }
};

export default function DashboardHome({ role }) {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const currentUser = getCurrentUser();

        if (!currentUser) {
            router.replace("/login");
            return;
        }

        if (Number(currentUser.role) !== Number(role)) {
            router.replace(getDashboardPath(currentUser.role));
            return;
        }

        setUser(currentUser);
        setChecking(false);

    }, [role, router]);

    if (checking || !user) {
        return (
            <div className="loading-screen">
                Loading dashboard...
            </div>
        );
    }

    const data = dashboardData[Number(role)];

    if (!data) {
        return null;
    }

    return (
        <div className="dashboard-layout">

            <DashboardSidebar role={role} />

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <span className="dashboard-label">
                            SASTO PASAL / {data.title.toUpperCase()}
                        </span>

                        <h1>{data.welcome}</h1>

                        <p>{data.description}</p>
                    </div>

                    <div className="dashboard-user">
                        <div className="user-avatar">
                            {(user.username || user.email || "U")
                                .charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <span>
                                {user.username || user.email}
                            </span>
                            <small>
                                {Number(role) === 0
                                    ? "Customer"
                                    : Number(role) === 1
                                    ? "Administrator"
                                    : "Seller"}
                            </small>
                        </div>
                    </div>
                </header>

                <section className="dashboard-intro">
                    <h2>{data.title}</h2>
                    <p>
                        Select a section below to manage your
                        {Number(role) === 0
                            ? " shopping activities."
                            : Number(role) === 1
                            ? " marketplace."
                            : " store activities."}
                    </p>
                </section>

                <section className="dashboard-card-grid">

                    {data.cards.map((card) => (
                        <Link
                            href={card.link}
                            key={card.title}
                            className="dashboard-card"
                        >
                            <div className={`dashboard-card-icon ${card.color}`}>
                                {card.icon}
                            </div>

                            <h3>{card.title}</h3>

                            <p>{card.description}</p>

                            <span className="dashboard-card-link">
                                Open section →
                            </span>
                        </Link>
                    ))}

                </section>

            </main>

        </div>
    );
}
