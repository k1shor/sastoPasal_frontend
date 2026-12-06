"use client";

import Link from "next/link";
import { logoutUser } from "../lib/auth";

export default function DashboardSidebar({ role }) {

    const menus = {
        0: [
            { name: "Dashboard", link: "/customer/dashboard" },
            { name: "Browse Products", link: "/products" },
            { name: "Categories", link: "/categories" },
            { name: "My Cart", link: "/customer/cart" },
            { name: "My Orders", link: "/customer/orders" },
            { name: "My Profile", link: "/customer/profile" }
        ],

        1: [
            { name: "Dashboard", link: "/admin/dashboard" },
            { name: "Manage Users", link: "/admin/users" },
            { name: "Manage Products", link: "/products" },
            { name: "Manage Categories", link: "/categories" },
            { name: "Manage Orders", link: "/admin/orders" },
            { name: "Seller Management", link: "/admin/sellers" }
        ],

        2: [
            { name: "Dashboard", link: "/seller/dashboard" },
            { name: "My Products", link: "/seller/products" },
            { name: "Add Product", link: "/products/add" },
            { name: "Inventory", link: "/seller/inventory" },
            { name: "My Sales", link: "/seller/sales" },
            { name: "My Orders", link: "/seller/orders" }
        ]
    };

    const roleNames = {
        0: "Customer",
        1: "Admin",
        2: "Seller"
    };

    const selectedMenus = menus[Number(role)] || [];

    return (
        <aside style={styles.sidebar}>

            <h2>Sasto Pasal</h2>

            <p style={styles.role}>
                {roleNames[Number(role)]} Panel
            </p>

            <nav style={styles.nav}>
                {selectedMenus.map((item) => (
                    <Link
                        key={item.name}
                        href={item.link}
                        style={styles.link}
                    >
                        {item.name}
                    </Link>
                ))}
            </nav>

            <button
                onClick={logoutUser}
                style={styles.logout}
            >
                Logout
            </button>

        </aside>
    );
}

const styles = {
    sidebar: {
        width: "230px",
        minHeight: "100%",
        background: "#166534",
        color: "white",
        padding: "25px 15px",
        display: "flex",
        flexDirection: "column"
    },
    role: {
        color: "#dcfce7",
        marginBottom: "25px"
    },
    nav: {
        display: "flex",
        flexDirection: "column",
        gap: "10px"
    },
    link: {
        color: "white",
        textDecoration: "none",
        padding: "12px",
        borderRadius: "5px",
        background: "rgba(255,255,255,0.1)"
    },
    logout: {
        marginTop: "auto",
        padding: "12px",
        border: "none",
        borderRadius: "5px",
        background: "#dc2626",
        color: "white",
        cursor: "pointer"
    }
};
