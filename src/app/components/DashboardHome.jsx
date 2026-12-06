"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import DashboardSidebar from "./DashboardSidebar";
import {
    getCurrentUser,
    getDashboardPath
} from "../lib/auth";

const dashboardData = {
    0: {
        title: "Customer Dashboard",
        description: "Discover products and manage your shopping.",
        cards: [
            { title: "Browse Products", description: "Explore available products.", link: "/products" },
            { title: "Categories", description: "Find products by category.", link: "/categories" },
            { title: "Shopping Cart", description: "Review your selected products.", link: "/customer/cart" },
            { title: "My Orders", description: "Track your purchases.", link: "/customer/orders" }
        ]
    },

    1: {
        title: "Admin Dashboard",
        description: "Manage and monitor the entire marketplace.",
        cards: [
            { title: "Manage Users", description: "Manage customers and sellers.", link: "/admin/users" },
            { title: "Manage Products", description: "Manage all marketplace products.", link: "/products" },
            { title: "Manage Categories", description: "Create and manage categories.", link: "/categories" },
            { title: "Manage Orders", description: "Monitor customer orders.", link: "/admin/orders" },
            { title: "Seller Management", description: "Manage seller accounts.", link: "/admin/sellers" }
        ]
    },

    2: {
        title: "Seller Dashboard",
        description: "Manage your products, stock and sales.",
        cards: [
            { title: "My Products", description: "View your listed products.", link: "/seller/products" },
            { title: "Add Product", description: "List a new product.", link: "/products/add" },
            { title: "Inventory", description: "Manage product availability and stock.", link: "/seller/inventory" },
            { title: "My Orders", description: "View orders containing your products.", link: "/seller/orders" },
            { title: "My Sales", description: "Monitor your sales.", link: "/seller/sales" }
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
        return <p style={{ padding: "30px" }}>Loading dashboard...</p>;
    }

    const data = dashboardData[Number(role)];

    return (
        <div style={styles.layout}>

            <DashboardSidebar role={role} />

            <main style={styles.main}>

                <div style={styles.header}>
                    <div>
                        <h1>{data.title}</h1>
                        <p>{data.description}</p>
                    </div>

                    <div style={styles.user}>
                        Welcome, <strong>{user.username}</strong>
                    </div>
                </div>

                <div style={styles.cards}>
                    {data.cards.map((card) => (
                        <Link
                            href={card.link}
                            key={card.title}
                            style={styles.card}
                        >
                            <h2>{card.title}</h2>
                            <p>{card.description}</p>
                            <span>Open →</span>
                        </Link>
                    ))}
                </div>

            </main>
        </div>
    );
}

const styles = {
    layout: {
        display: "flex",
        minHeight: "85vh",
        background: "#f9fafb"
    },
    main: {
        flex: 1,
        padding: "35px",
        minWidth: 0
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "30px"
    },
    user: {
        padding: "12px",
        background: "white",
        border: "1px solid #ddd",
        borderRadius: "6px"
    },
    cards: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "20px"
    },
    card: {
        background: "white",
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        textDecoration: "none",
        color: "#222"
    }
};
