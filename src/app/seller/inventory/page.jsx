
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import RoleGuard from "@/app/components/RoleGuard";

import { getCurrentUser } from "@/app/lib/auth";
import { getProductsBySeller } from "@/app/lib/productApi";

function SellerInventoryList() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch products belonging to the logged-in seller
    useEffect(() => {

        let isMounted = true;

        async function loadInventory() {

            try {
                const user = getCurrentUser();

                if (!user?._id) {
                    throw new Error("Unable to identify the seller.");
                }

                const data = await getProductsBySeller(user._id);

                if (isMounted) {
                    setProducts(Array.isArray(data) ? data : []);
                }

            } catch (err) {

                if (isMounted) {
                    setError(err.message);
                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadInventory();

        return () => {
            isMounted = false;
        };

    }, []);

    // Calculate inventory summary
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

            {/* Page heading */}
            <div className="management-header">

                <div>
                    <h1>Inventory Management</h1>

                    <p>
                        Monitor the stock of your listed products.
                    </p>
                </div>

            </div>

            {/* Error message */}
            {error && (
                <p className="error-message">
                    {error}
                </p>
            )}

            {/* Inventory summary */}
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

            {/* Inventory product listing */}
            {!error && products.length === 0 ? (

                <div className="empty-state">

                    <h3>No inventory available</h3>

                    <p>
                        Your products will appear here after you add them.
                    </p>

                </div>

            ) : (

                <div className="category-grid">

                    {products.map(product => (

                        <section
                            className="category-card"
                            key={product._id}
                        >

                            {/* Product image and details */}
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
                                        Rs. {product.product_price}
                                    </p>

                                    <p>
                                        Condition: {product.product_condition}
                                    </p>

                                    <p>
                                        Available Stock: {product.count_in_stock}
                                    </p>

                                    {/* Stock condition */}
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

                                </div>

                            </Link>

                            {/* Update stock button */}
                            <div className="category-actions">

                                <Link
                                    href={`/products/${product._id}/edit`}
                                    className="secondary-button"
                                >
                                    Update Stock
                                </Link>

                            </div>

                        </section>

                    ))}

                </div>

            )}

        </main>
    );
}

// Only approved sellers can access inventory
export default function SellerInventoryPage() {

    return (
        <RoleGuard
            allowedRoles={[2]}
            requireApprovedSeller
        >
            <SellerInventoryList />
        </RoleGuard>
    );
}
