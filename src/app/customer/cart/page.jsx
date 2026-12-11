
"use client";

import { useState, useEffect } from "react";
import RoleGuard from "../../components/RoleGuard";
import {
    getCart,
    updateCartItem,
    removeCartItem
} from "../../lib/cartApi";

export default function CartPage() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch cart from backend
    useEffect(() => {
        const fetchCart = async () => {
            try {
                const data = await getCart();
                console.log("Cart response:", data);
                setCartItems(data.cart?.items || []);
            } catch (error) {
                console.error("Cart fetching error:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, []);

    // Update quantity through backend
    async function updateQuantity(productId, currentQuantity, change) {
        const newQuantity = currentQuantity + change;

        if (newQuantity < 1) return;

        try {
            setError("");

            const data = await updateCartItem(productId, newQuantity);
            setCartItems(data.cart?.items || []);
        } catch (error) {
            setError(error.message);
        }
    }

    // Remove item through backend
    async function removeItem(productId) {
        try {
            setError("");

            const data = await removeCartItem(productId);
            setCartItems(data.cart?.items || []);
        } catch (error) {
            setError(error.message);
        }
    }

    // Calculate total
    const cartTotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    return (
        <RoleGuard allowedRoles={[0]}>
            <div className="cart-page">

                <div className="cart-header">
                    <h1>My Shopping Cart</h1>
                    <p>Review your selected products before checkout.</p>
                </div>

                {loading ? (
                    <p className="cart-loading">
                        Loading your cart...
                    </p>
                ) : (
                    <>
                        {error && (
                            <p className="cart-error">
                                {error}
                            </p>
                        )}

                        {cartItems.length === 0 ? (
                            <div className="cart-empty">

                                <h2>Your Cart is Empty!</h2>

                                <p>
                                    Looks like you haven't added any
                                    products to your cart yet.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => window.location.href = "/products"}
                                    className="primary-btn"
                                >
                                    Continue Shopping
                                </button>

                            </div>
                        ) : (
                            <>
                                <div className="cart-items">
                                    {cartItems.map((item) => {
                                        const product = item.product;

                                        if (!product) return null;

                                        return (
                                            <div
                                                key={item._id}
                                                className="cart-item"
                                            >

                                                {/* Product Image */}
                                                <div className="cart-item-image">
                                                    {product.product_image?.[0] ? (
                                                        <img
                                                            src={product.product_image[0]}
                                                            alt={product.product_name}
                                                        />
                                                    ) : (
                                                        <div className="cart-no-image">
                                                            No image available
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Product Information */}
                                                <div className="cart-item-details">

                                                    <h3>
                                                        {product.product_name}
                                                    </h3>

                                                    <p className="cart-item-price">
                                                        Price:{" "}
                                                        <strong>
                                                            Rs. {item.price.toLocaleString("en-IN")}
                                                        </strong>
                                                    </p>

                                                    {/* Quantity Controls */}
                                                    <div className="cart-quantity">
                                                        <span>Quantity:</span>

                                                        <div className="quantity-controls">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(
                                                                        product._id,
                                                                        item.quantity,
                                                                        -1
                                                                    )
                                                                }
                                                                disabled={item.quantity <= 1}
                                                            >
                                                                -
                                                            </button>

                                                            <span>
                                                                {item.quantity}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(
                                                                        product._id,
                                                                        item.quantity,
                                                                        1
                                                                    )
                                                                }
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <p className="cart-item-subtotal">
                                                        Subtotal: Rs.{" "}
                                                        {(item.price * item.quantity).toLocaleString("en-IN")}
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(product._id)}
                                                        className="danger-button"
                                                    >
                                                        Remove
                                                    </button>

                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Cart Summary */}
                                <div className="cart-summary">

                                    <h2>Cart Summary</h2>

                                    <div className="cart-total">
                                        <span>Total Amount:</span>

                                        <strong>
                                            Rs. {cartTotal.toLocaleString("en-IN")}
                                        </strong>
                                    </div>

                                </div>

                                {/* Checkout Button */}
                                <div className="cart-checkout">
                                    <button
                                        type="button"
                                        onClick={() => window.location.href = "/checkout"}
                                        className="primary-btn"
                                    >
                                        Proceed to Checkout
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                )}

            </div>
        </RoleGuard>
    );
}
