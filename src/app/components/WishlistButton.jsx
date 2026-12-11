
"use client";

import { useState } from "react";
import { addToWishlist } from "../../lib/wishlistApi";

export default function WishlistButton({ productId }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleAdd = async () => {
        if (!productId) return;

        try {
            setLoading(true);
            setMessage("");

            const data = await addToWishlist(productId);
            setMessage(data.message || "Added to wishlist.");
        } catch (error) {
            setMessage(error.message || "Could not add product.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wishlist-button-wrapper">
            <button
                type="button"
                className="wishlist-add-btn"
                onClick={handleAdd}
                disabled={loading}
            >
                {loading ? "Adding..." : "♡ Add to Wishlist"}
            </button>

            {message && (
                <small className="wishlist-button-message">
                    {message}
                </small>
            )}
        </div>
    );
}
