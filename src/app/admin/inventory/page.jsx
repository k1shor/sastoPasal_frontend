
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import RoleGuard from "@/app/components/RoleGuard";
import { getAllProducts } from "@/app/lib/productApi";
import { getAllUsers } from "@/app/lib/userApi";

function AdminInventoryList() {
    const [products, setProducts] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function loadInventory() {
            try {
                const [productData, userData] = await Promise.all([
                    getAllProducts(),
                    getAllUsers()
                ]);

                if (isMounted) {
                    setProducts(
                        Array.isArray(productData) ? productData : []
                    );

                    setUsers(
                        Array.isArray(userData) ? userData : []
                    );
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Failed to load inventory.");
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadInventory();

        return () => {
            isMounted = false;
        };
    }, []);

    // Find the seller who owns a product
    const getSeller = (product) => {
        const sellerId =
            product.product_seller?._id ||
            product.product_seller;

        // Check if seller details are already populated
        if (product.product_seller?.username) {
            return product.product_seller;
        }

        // Find seller from all users
        return users.find(
            user => String(user._id) === String(sellerId)
        );
    };

    const totalProducts = products.length;

    const lowStockProducts = products.filter(
        product =>
            product.count_in_stock > 0 &&
            product.count_in_stock <= 5
    );

    const outOfStockProducts = products.filter(
        product => product.count_in_stock === 0
    );

    if (loading) {
        return (
            <main className="management-page">
                Loading inventory...
            </main>
        );
    }

    return (
        <main className="management-page">
            <div className="management-header">
                <div>
                    <h1>Inventory Management</h1>
                    <p>Monitor stock levels of all marketplace products.</p>
                </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="category-summary">
                <div className="summary-card">
                    <strong>{totalProducts}</strong>
                    <span>Total Products</span>
                </div>

                <div className="summary-card">
                    <strong>{lowStockProducts.length}</strong>
                    <span>Low Stock</span>
                </div>

                <div className="summary-card">
                    <strong>{outOfStockProducts.length}</strong>
                    <span>Out of Stock</span>
                </div>
            </div>

            {!error && products.length === 0 ? (
                <div className="empty-state">
                    <h3>No inventory available</h3>
                    <p>Products will appear here when they are added.</p>
                </div>
            ) : (
                <div className="category-grid">
                    {products.map(product => {
                        const seller = getSeller(product);

                        return (
                            <section
                                className="category-card"
                                key={product._id}
                            >
                                <Link href={`/products/${product._id}`}>
                                    {product.product_image?.[0] ? (
                                        <img
                                            src={product.product_image[0]}
                                            alt={product.product_name}
                                            className="category-image"
                                        />
                                    ) : (
                                        <div className="category-image-placeholder">
                                            No image
                                        </div>
                                    )}

                                    <div className="category-card-content">
                                        <h3>{product.product_name}</h3>

                                        <p>
                                            Price: Rs. {product.product_price}
                                        </p>

                                        <p>
                                            Condition: {product.product_condition}
                                        </p>

                                        <p>
                                            Available Stock: {product.count_in_stock}
                                        </p>

                                        <p>
                                            **Seller:** {seller?.username || "Not available"}
                                        </p>

                                        <p>
                                            **Seller Email:** {seller?.email || "Not available"}
                                        </p>

                                        {product.count_in_stock === 0 ? (
                                            <span className="status-inactive">
                                                Out of Stock
                                            </span>
                                        ) : product.count_in_stock <= 5 ? (
                                            <span className="status-inactive">
                                                Low Stock
                                            </span>
                                        ) : (
                                            <span className="status-active">
                                                In Stock
                                            </span>
                                        )}

                                        <p>
                                            Product Status: {product.product_status}
                                        </p>
                                    </div>
                                </Link>

                                <div className="category-actions">
                                    <Link
                                        href={`/products/${product._id}/edit`}
                                        className="secondary-button"
                                    >
                                        Update Product
                                    </Link>
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </main>
    );
}

export default function AdminInventoryPage() {
    return (
        <RoleGuard allowedRoles={[1]}>
            <AdminInventoryList />
        </RoleGuard>
    );
}
