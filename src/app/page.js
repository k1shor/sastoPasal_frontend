"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./components/ProductCard";
import { getActiveProducts } from "./lib/productApi";

const categories = [
    { name: "Mobiles", icon: "📱" },
    { name: "Laptops", icon: "💻" },
    { name: "Electronics", icon: "🎧" },
    { name: "Fashion", icon: "👕" },
    { name: "Home & Living", icon: "🏠" },
    { name: "Sports", icon: "⚽" }
];

export default function HomePage() {
    const [randomProducts, setRandomProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        async function loadRandomProducts() {
            try {
                const data = await getActiveProducts();

                if (isMounted) {
                    const activeProducts = Array.isArray(data) ? [...data] : [];

                    // Shuffle products randomly
                    for (let i = activeProducts.length - 1; i > 0; i--) {
                        const j = Math.floor(Math.random() * (i + 1));

                        [activeProducts[i], activeProducts[j]] =
                            [activeProducts[j], activeProducts[i]];
                    }

                    // Display up to 6 random products
                    setRandomProducts(activeProducts.slice(0, 6));
                }
            } catch (error) {
                console.error("Failed to load homepage products:", error);
            } finally {
                if (isMounted) {
                    setProductsLoading(false);
                }
            }
        }

        loadRandomProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <div className="homepage">

            {/* HERO SECTION */}

            <section className="hero-section">
                <div className="container hero-container">

                    <div className="hero-content">
                        <span className="hero-label">
                            YOUR EVERYDAY MARKETPLACE
                        </span>

                        <h1>
                            Welcome to
                            <br />
                            <span>Sasto Pasal</span>
                        </h1>

                        <p>
                            Discover great deals on new and used products.
                            Buy what you need and sell what you no longer use.
                            All in one marketplace.
                        </p>

                        <div className="hero-buttons">
                            <Link
                                href="/products"
                                className="primary-btn"
                            >
                                Browse Products →
                            </Link>

                            <Link
                                href="/categories"
                                className="secondary-btn"
                            >
                                Explore Categories
                            </Link>
                        </div>

                        <div className="hero-features">
                            <span>✓ Easy Shopping</span>
                            <span>✓ New & Used Products</span>
                            <span>✓ Seller Marketplace</span>
                        </div>
                    </div>

                    <div className="hero-illustration">
                        <div className="hero-circle">
                            <span>🛒</span>
                        </div>

                        <div className="hero-note">
                            <span>Find what you need</span>
                            <small>At a price you love.</small>
                        </div>
                    </div>

                </div>
            </section>

            {/* CATEGORY SECTION */}

            <section className="section">
                <div className="container">

                    <div className="section-heading">
                        <div>
                            <h2>Explore Categories</h2>
                            <p>
                                Find products based on your interests.
                            </p>
                        </div>

                        <Link href="/categories" className="view-link">
                            View All →
                        </Link>
                    </div>

                    <div className="category-grid">
                        {categories.map((category) => (
                            <Link
                                href="/categories"
                                key={category.name}
                                className="category-card"
                            >
                                <span className="category-icon">
                                    {category.icon}
                                </span>

                                <span>{category.name}</span>
                            </Link>
                        ))}
                    </div>

                </div>
            </section>
            {/* EXPLORE PRODUCTS SECTION */}

            <section className="section explore-products-section">
                <div className="container">

                    <div className="section-heading">
                        <div>
                            <h2>Explore Products</h2>
                            <p>
                                Discover some of the products available at Sasto Pasal.
                            </p>
                        </div>

                        <Link href="/products" className="view-link">
                            View All Products →
                        </Link>
                    </div>

                    {productsLoading ? (
                        <p className="product-browse-loading">
                            Loading products...
                        </p>
                    ) : randomProducts.length === 0 ? (
                        <div className="product-browse-empty">
                            <h3>No products available yet</h3>
                            <p>Check back later for new products.</p>
                        </div>
                    ) : (
                        <div className="category-grid">
                            {randomProducts.map((product) => (
                                <ProductCard
                                    key={product._id}
                                    product={product}
                                />
                            ))}
                        </div>
                    )}

                </div>
            </section>

            {/* MARKETPLACE SECTION */}

            <section className="section marketplace-section">
                <div className="container">

                    <div className="section-heading">
                        <div>
                            <h2>Discover Our Marketplace</h2>
                            <p>
                                Everything you need in one place.
                            </p>
                        </div>
                    </div>

                    <div className="marketplace-grid">

                        <div className="marketplace-card">
                            <div className="marketplace-icon blue-icon">
                                🛍️
                            </div>

                            <h3>Browse Products</h3>

                            <p>
                                Explore different products and compare
                                available options before purchasing.
                            </p>

                            <Link href="/products">
                                Explore Products →
                            </Link>
                        </div>

                        <div className="marketplace-card">
                            <div className="marketplace-icon green-icon">
                                ♻️
                            </div>

                            <h3>Buy & Sell Used Products</h3>

                            <p>
                                Give pre-owned products another life
                                while finding affordable deals.
                            </p>

                            <Link href="/products">
                                Discover Deals →
                            </Link>
                        </div>

                        <div className="marketplace-card">
                            <div className="marketplace-icon red-icon">
                                ❤️
                            </div>

                            <h3>Your Shopping Space</h3>

                            <p>
                                Create an account to save products,
                                manage your cart and track your orders.
                            </p>

                            <Link href="/register">
                                Create Account →
                            </Link>
                        </div>

                    </div>
                </div>
            </section>

            {/* SELLER SECTION */}

            <section className="seller-section">
                <div className="container seller-container">

                    <div>
                        <span className="hero-label">
                            GROW YOUR BUSINESS
                        </span>

                        <h2>Want to become a seller?</h2>

                        <p>
                            Join Sasto Pasal and start listing your
                            products for customers to discover.
                        </p>
                    </div>

                    <Link
                        href="/register"
                        className="green-btn"
                    >
                        Register as Seller →
                    </Link>

                </div>
            </section>

        </div>
    );
}
