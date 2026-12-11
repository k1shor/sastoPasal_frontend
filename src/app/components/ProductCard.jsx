
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getCurrentUser, getAuthToken } from "@/app/lib/auth";
import { addToCart } from "@/app/lib/cartApi";

export default function ProductCard({ product }) {
    const firstImage = product.product_image?.[0];

    const [isCustomer, setIsCustomer] = useState(false);
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const user = getCurrentUser();
        const token = getAuthToken();

        setIsCustomer(
            Boolean(user && token && Number(user.role) === 0)
        );
    }, []);

    const handleAddToCart = async () => {
        try {
            setAdding(true);
            setMessage("");
            setError("");

            const data = await addToCart(product._id, 1);

            setMessage(
                data.message || "Product added to cart successfully!"
            );
        } catch (error) {
            setError(error.message);
        } finally {
            setAdding(false);
        }
    };

    return (
        <section className="category-card">

            <Link href={`/products/${product._id}`}>

                {firstImage ? (
                    <img
                        src={firstImage}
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
                        Brand: {product.product_brand}
                    </p>

                    <p>
                        Stock: {product.count_in_stock}
                    </p>

                </div>

            </Link>

            {isCustomer && (
                <div className="p-3">

                    <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={adding || product.count_in_stock < 1}
                        className="add-to-cart-btn"
                    >
                        {adding
                            ? "Adding..."
                            : product.count_in_stock < 1
                            ? "Out of Stock"
                            : "Add to Cart"}
                    </button>

                    {message && (
                        <p className="text-green-600 text-sm mt-2">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="text-red-600 text-sm mt-2">
                            {error}
                        </p>
                    )}

                </div>
            )}

        </section>
    );
}
