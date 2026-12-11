
"use client";

import { useEffect, useState } from "react";
import { addToWishlist } from "../lib/wishlistApi";
import { getCurrentUser } from "../lib/auth";

export default function WishlistButton({ productId }) {
    const [isCustomer, setIsCustomer] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const user = getCurrentUser();
        setIsCustomer(!!user && Number(user.role) === 0);
    }, []);

    if (!isCustomer) return null;

    const handleAddToWishlist = async () => {
        try {
            setLoading(true);
            setMessage("");
            setError("");

            await addToWishlist(productId);
            setMessage("Added!");
        } catch (err) {
            if (err.message?.toLowerCase().includes("already")) {
                setError("Already added");
            } else {
                setError(err.message || "Could not add");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wishlist-action-container">
            <button
                type="button"
                className="wishlist-action-button"
                onClick={handleAddToWishlist}
                disabled={loading}
                title="Add to Wishlist"
            >
                {loading ? "..." : "♡"}
            </button>

            {message && <p className="wishlist-action-success">{message}</p>}
            {error && <p className="wishlist-action-error">{error}</p>}
        </div>
    );
}
