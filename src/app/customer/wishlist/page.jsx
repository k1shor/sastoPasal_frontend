
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
    getMyWishlist,
    removeFromWishlist
} from "../../lib/wishlistApi";

export default function WishlistPage() {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingId, setRemovingId] = useState(null);

    const loadWishlist = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyWishlist();
            setWishlist(data.products || []);
        } catch (err) {
            setError(err.message || "Failed to load wishlist.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadWishlist();
    }, [loadWishlist]);

    const handleRemove = async (productId) => {
        try {
            setRemovingId(productId);
            setError("");

            await removeFromWishlist(productId);

            setWishlist((previous) =>
                previous.filter(
                    (product) => product._id !== productId
                )
            );
        } catch (err) {
            setError(err.message || "Failed to remove product.");
        } finally {
            setRemovingId(null);
        }
    };

    const getProductName = (product) =>
        product.product_name || product.name || "Unnamed Product";

    const getProductPrice = (product) =>
        product.price ?? product.product_price ?? 0;

    const getProductImage = (product) =>
        product.image ||
        product.product_image ||
        product.images?.[0] ||
        "";

    if (loading) {
        return (
            <main className="customer-content">
                <p>Loading your wishlist...</p>
            </main>
        );
    }

    return (
        <main className="customer-content">
            <div className="page-header">
                <div>
                    <h1>My Wishlist</h1>
                    <p>Products you have saved for later.</p>
                </div>

                <Link href="/products" className="primary-btn">
                    Browse Products
                </Link>
            </div>

            {error && (
                <div className="form-error">
                    {error}
                </div>
            )}

            {wishlist.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">♡</div>
                    <h2>Your wishlist is empty</h2>
                    <p>
                        Save products you like and find them here
                        whenever you need them.
                    </p>

                    <Link href="/products" className="primary-btn">
                        Explore Products
                    </Link>
                </div>
            ) : (
                <>
                    <p className="wishlist-count">
                        {wishlist.length} saved product(s)
                    </p>

                    <div className="wishlist-grid">
                        {wishlist.map((product) => {
                            const productId = product._id;
                            const image = getProductImage(product);

                            return (
                                <article
                                    className="wishlist-card"
                                    key={productId}
                                >
                                    <Link
                                        href={`/products/${productId}`}
                                        className="wishlist-image"
                                    >
                                        {image ? (
                                            <img
                                                src={image}
                                                alt={getProductName(product)}
                                            />
                                        ) : (
                                            <div className="no-image">
                                                No Image
                                            </div>
                                        )}
                                    </Link>

                                    <div className="wishlist-details">
                                        <Link
                                            href={`/products/${productId}`}
                                            className="wishlist-product-name"
                                        >
                                            {getProductName(product)}
                                        </Link>

                                        <p className="wishlist-price">
                                            Rs. {Number(
                                                getProductPrice(product)
                                            ).toLocaleString("en-IN")}
                                        </p>

                                        <div className="wishlist-actions">
                                            <Link
                                                href={`/products/${productId}`}
                                                className="view-product-btn"
                                            >
                                                View Product
                                            </Link>

                                            <button
                                                type="button"
                                                className="remove-wishlist-btn"
                                                onClick={() =>
                                                    handleRemove(productId)
                                                }
                                                disabled={
                                                    removingId === productId
                                                }
                                            >
                                                {removingId === productId
                                                    ? "Removing..."
                                                    : "Remove"}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </>
            )}
        </main>
    );
}
