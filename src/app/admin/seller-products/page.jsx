
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import RoleGuard from "@/app/components/RoleGuard";

import { getAllUsers } from "@/app/lib/userApi";
import { getAllProducts } from "@/app/lib/productApi";

function AdminSellerProductsList() {

    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch sellers and products
    useEffect(() => {

        let isMounted = true;

        async function loadSellerProducts() {

            try {

                const [usersData, productsData] = await Promise.all([
                    getAllUsers(),
                    getAllProducts()
                ]);

                const users = Array.isArray(usersData) ? usersData : [];
                const products = Array.isArray(productsData)
                    ? productsData
                    : [];

                // Get registered Seller accounts
                const sellerUsers = users.filter(
                    user => Number(user.role) === 2
                );

                // Group products according to their Seller
                const sellerListings = sellerUsers.map(seller => {

                    const sellerProducts = products.filter(product => {

                        const productSellerId =
                            typeof product.product_seller === "object"
                                ? product.product_seller?._id
                                : product.product_seller;

                        return String(productSellerId) === String(seller._id);
                    });

                    return {
                        ...seller,
                        products: sellerProducts
                    };

                });

                if (isMounted) {
                    setSellers(sellerListings);
                    setError("");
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

        loadSellerProducts();

        return () => {
            isMounted = false;
        };

    }, []);

    // Calculate total listed products
    const totalProducts = sellers.reduce(
        (total, seller) => total + seller.products.length,
        0
    );

    // Count approved sellers
    const approvedSellers = sellers.filter(
        seller => seller.sellerStatus === "approved"
    );

    if (loading) {
        return (
            <main className="management-page">
                Loading seller listings...
            </main>
        );
    }

    return (

        <main className="management-page">

            {/* Page heading */}
            <div className="management-header">

                <div>
                    <h1>Seller Listings</h1>

                    <p>
                        View products listed by each registered Seller.
                    </p>
                </div>

            </div>

            {/* Error message */}
            {error && (
                <p className="error-message">
                    {error}
                </p>
            )}

            {!error && (

                <>

                    {/* Summary */}
                    <div className="category-summary">

                        <div className="summary-card">
                            <strong>{sellers.length}</strong>
                            <span>Total Sellers</span>
                        </div>

                        <div className="summary-card">
                            <strong>{approvedSellers.length}</strong>
                            <span>Approved Sellers</span>
                        </div>

                        <div className="summary-card">
                            <strong>{totalProducts}</strong>
                            <span>Total Listed Products</span>
                        </div>

                    </div>

                    {/* Seller listings */}
                    {sellers.length === 0 ? (

                        <div className="empty-state">
                            <h3>No sellers available</h3>

                            <p>
                                Registered Seller accounts will appear here.
                            </p>
                        </div>

                    ) : (

                        sellers.map(seller => (

                            <section
                                className="seller-listings-group"
                                key={seller._id}
                            >

                                {/* Seller information */}
                                <div className="seller-listings-header">

                                    <div>
                                        <h2>{seller.username}</h2>

                                        <p>{seller.email}</p>
                                    </div>

                                    <div className="seller-listings-info">

                                        <span className={
                                            seller.sellerStatus === "approved"
                                                ? "status-active"
                                                : "status-inactive"
                                        }>
                                            {seller.sellerStatus || "Unknown"}
                                        </span>

                                        <span className="seller-listings-count">
                                            {seller.products.length} Product(s)
                                        </span>

                                    </div>

                                </div>

                                {/* Seller's products */}
                                {seller.products.length === 0 ? (

                                    <div className="seller-listing-empty">
                                        This seller has not listed any products yet.
                                    </div>

                                ) : (

                                    <div className="seller-listings-products">

                                        {seller.products.map(product => (

                                            <article
                                                className="seller-listing-product"
                                                key={product._id}
                                            >

                                                <Link href={`/products/${product._id}`}>

                                                    {/* Product image */}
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

                                                    {/* Product information */}
                                                    <div className="seller-listing-product-content">

                                                        <h3>
                                                            {product.product_name}
                                                        </h3>

                                                        <p>
                                                            Price: Rs. {product.product_price}
                                                        </p>

                                                        <p>
                                                            Condition: {product.product_condition}
                                                        </p>

                                                        <p>
                                                            Stock: {product.count_in_stock}
                                                        </p>

                                                        <span className={
                                                            product.product_status === "Active"
                                                                ? "status-active"
                                                                : "status-inactive"
                                                        }>
                                                            {product.product_status || "Unknown"}
                                                        </span>

                                                        <p>
                                                            View Product Details →
                                                        </p>

                                                    </div>

                                                </Link>

                                            </article>

                                        ))}

                                    </div>

                                )}

                            </section>

                        ))

                    )}

                </>
            )}

        </main>
    );
}

// Only Admin can access Seller Listings
export default function AdminSellerProductsPage() {

    return (
        <RoleGuard allowedRoles={[1]}>
            <AdminSellerProductsList />
        </RoleGuard>
    );
}
