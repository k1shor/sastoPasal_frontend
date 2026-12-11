
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    getCurrentUser,
    getAuthToken
} from "@/app/lib/auth";

import { addToCart } from "@/app/lib/cartApi";
import WishlistButton from "@/app/components/WishlistButton";
import DeleteProductButton from "@/app/components/DeleteProductButton";

export default function ProductDetailsActions({
    productId,
    productSellerId
}) {
    const router = useRouter();

    const [canManage, setCanManage] = useState(false);
    const [isCustomer, setIsCustomer] = useState(false);
    const [redirectPath, setRedirectPath] = useState("/products");

    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const user = getCurrentUser();
        const token = getAuthToken();

        if (!user || !token) return;

        const role = Number(user.role);

        if (role === 0) {
            setIsCustomer(true);
        }

        const isAdmin = role === 1;

        const sellerId =
            productSellerId && typeof productSellerId === "object"
                ? productSellerId._id || productSellerId.id
                : productSellerId;

        const isProductOwner =
            role === 2 &&
            user.sellerStatus === "approved" &&
            String(sellerId) === String(user._id);

        if (isAdmin) {
            setCanManage(true);
            setRedirectPath("/admin/products");
        } else if (isProductOwner) {
            setCanManage(true);
            setRedirectPath("/seller/products");
        }
    }, [productSellerId]);

    const handleAddToCart = async () => {
        try {
            setAdding(true);
            setError("");
            setMessage("");

            const data = await addToCart(productId, 1);

            setMessage(
                data.message || "Product added to cart successfully!"
            );
        } catch (err) {
            setError(err.message || "Could not add product to cart.");
        } finally {
            setAdding(false);
        }
    };

    if (!canManage && !isCustomer) {
        return null;
    }

    return (
        <div className="product-details-actions">

            {isCustomer && (
                <>
                    <div className="product-details-action-row">

                        <div className="product-details-wishlist">
                            <WishlistButton productId={productId} />
                        </div>

                        <div className="product-details-cart">
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={adding}
                                className="product-details-cart-button"
                            >
                                {adding ? "Adding..." : "🛒 Add to Cart"}
                            </button>
                        </div>

                    </div>

                    {message && (
                        <p className="cart-action-success">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="cart-action-error">
                            {error}
                        </p>
                    )}
                </>
            )}

            {canManage && (
                <div className="product-management-actions">
                    <Link
                        href={`/products/${productId}/edit`}
                        className="secondary-button"
                    >
                        Edit Product
                    </Link>

                    <DeleteProductButton
                        productId={productId}
                        onDeleted={() => router.push(redirectPath)}
                    />
                </div>
            )}

        </div>
    );
}
