
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutUser } from "../lib/auth";

const menus = {
    0: [
        { name: "Dashboard", link: "/customer/dashboard", icon: "⌂" },
        { name: "Browse Products", link: "/products", icon: "▦" },
        { name: "Categories", link: "/categories", icon: "▤" },
        { name: "My Cart", link: "/customer/cart", icon: "🛒" },
        { name: "Wishlist", link: "/customer/wishlist", icon: "♡" },
        { name: "My Orders", link: "/customer/orders", icon: "▣" },
        { name: "My Reviews", link: "/customer/reviews", icon: "☆" },
        { name: "My Profile", link: "/customer/profile", icon: "○" }
    ],

    1: [
        { name: "Dashboard", link: "/admin/dashboard", icon: "⌂" },
        { name: "Manage Users", link: "/admin/users", icon: "♙" },
        { name: "Seller Verification", link: "/admin/verifications", icon: "✓" },
        { name: "Categories", link: "/categories", icon: "▤" },
        { name: "Products", link: "/products", icon: "▦" },
        { name: "Seller Product Listings", link: "/admin/seller-products", icon: "▦" },
        { name: "Inventory", link: "/admin/inventory", icon: "▤" },
        { name: "Orders", link: "/admin/orders", icon: "▣" }
    ],


    2: [
        { name: "Dashboard", link: "/seller/dashboard", icon: "⌂" },
        { name: "Products", link: "/products", icon: "▦" },
        { name: "Inventory", link: "/seller/inventory", icon: "▤" },
        { name: "My Orders", link: "/seller/orders", icon: "▣" },
        { name: "My Product Reviews", link: "/seller/reviews", icon: "☆" },
        { name: "My Profile", link: "/customer/profile", icon: "○" },
        { name: "Categories", link: "/categories", icon: "▤" }
    ]

};

const roleNames = {
    0: "Customer",
    1: "Administrator",
    2: "Seller"
};

export default function DashboardSidebar({ role }) {

    const pathname = usePathname();
    const currentRole = Number(role);
    const selectedMenus = menus[currentRole] || [];

    return (
        <aside className="dashboard-sidebar">

            <Link href="/" className="sidebar-logo">
                <span className="logo-icon">S</span>
                Sasto Pasal
            </Link>

            <div className="sidebar-role">
                {roleNames[currentRole]} Panel
            </div>

            <nav className="sidebar-nav">

                {selectedMenus.map((item) => {

                    const active =
                        pathname === item.link ||
                        (item.link !== "/" &&
                            pathname.startsWith(item.link + "/"));

                    return (
                        <Link
                            href={item.link}
                            key={item.name}
                            className={`sidebar-link ${active ? "active" : ""}`}
                        >
                            <span className="sidebar-icon">
                                {item.icon}
                            </span>

                            {item.name}
                        </Link>
                    );
                })}

            </nav>

            <div className="sidebar-bottom">

                <Link href="/" className="sidebar-link">
                    <span className="sidebar-icon">⌂</span>
                    Visit Marketplace
                </Link>

                <button
                    onClick={logoutUser}
                    className="sidebar-logout"
                >
                    ↪ Logout
                </button>

            </div>

        </aside>
    );
}