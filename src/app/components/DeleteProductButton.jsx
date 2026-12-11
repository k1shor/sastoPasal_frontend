
"use client";

import { useState } from "react";
import { deleteProduct } from "@/app/lib/productApi";

export default function DeleteProductButton({ productId, onDeleted }) {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleDelete() {

        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setLoading(true);
            setError("");

            await deleteProduct(productId);

            // Update the product listing after deletion
            if (onDeleted) {
                onDeleted();
            }

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="danger-button"
            >
                {loading ? "Deleting..." : "Delete Product"}
            </button>

            {error && (
                <p className="error-message">{error}</p>
            )}
        </div>
    );
}
