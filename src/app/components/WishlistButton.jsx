
"use client";

import { useState } from "react";
import { addToWishlist } from "../lib/wishlistApi";
import { getCurrentUser } from "../lib/auth";

export default function WishlistButton({ productId }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Get currently logged-in user
    const user = getCurrentUser();

    // Only customers (role 0) can use wishlist
    if (!user || Number(user.role) !== 0) {
        return null;
    }

    const handleAddToWishlist = async () => {
        try {
            setLoading(true);
            setMessage("");
            setError("");

            await addToWishlist(productId);

            setMessage("Added to wishlist!");
        } catch (err) {
            if (err.message?.includes("already in your wishlist")) {
                setError("Already in your wishlist.");
            } else if (
                err.message?.toLowerCase().includes("not logged in") ||
                err.message?.toLowerCase().includes("token")
            ) {
                setError("Please log in to use your wishlist.");
            } else {
                setError(err.message || "Could not add to wishlist.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wishlist-button-container">

            <button
                type="button"
                className="wishlist-button"
                onClick={handleAddToWishlist}
                disabled={loading}
            >
                {loading ? "Adding..." : "♡ Add to Wishlist"}
            </button>

            {message && (
                <p className="wishlist-success">{message}</p>
            )}

            {error && (
                <p className="wishlist-error">{error}</p>
            )}

        </div>
    );
}
