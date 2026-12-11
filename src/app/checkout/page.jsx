
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import RoleGuard from "../components/RoleGuard";
import { getCart, removeCartItem } from "../lib/cartApi";
import { placeOrder } from "../lib/orderApi";

export default function CheckoutPage() {
    const router = useRouter();

    const [deliveryDetails, setDeliveryDetails] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        postal_code: "",
        country: "Nepal",
        alternate_street: ""
    });

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [error, setError] = useState("");

    // Fetch cart items
    useEffect(() => {
        const fetchCart = async () => {
            try {
                const data = await getCart();
                setCartItems(data.cart?.items || []);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, []);

    // Calculate cart total
    const cartTotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    // Handle delivery input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setDeliveryDetails((previousDetails) => ({
            ...previousDetails,
            [name]: value
        }));
    };

    // Place order
    const handlePlaceOrder = async (event) => {
        event.preventDefault();

        setError("");

        if (cartItems.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        // Ensure every cart item has a valid product
        const validItems = cartItems.filter(
            (item) => item.product && item.product._id
        );

        if (validItems.length !== cartItems.length) {
            setError(
                "Some cart products are unavailable. Please check your cart."
            );
            return;
        }

        try {
            setPlacingOrder(true);

            const orderData = {
                orderItems: validItems.map((item) => ({
                    product: item.product._id,
                    quantity: item.quantity
                })),

                fullName: deliveryDetails.fullName,
                street: deliveryDetails.address,
                alternate_street: deliveryDetails.alternate_street,
                city: deliveryDetails.city,
                state: deliveryDetails.state,
                postal_code: deliveryDetails.postal_code,
                phone: deliveryDetails.phone,
                country: deliveryDetails.country
            };

            const response = await placeOrder(orderData);

            // Get the newly created order ID
            const newOrderId = response.orderToPlace?._id;

            if (!newOrderId) {
                throw new Error(
                    "Order was placed, but the order ID could not be retrieved."
                );
            }

            // Remove ordered products from the customer's cart
            try {
                await Promise.all(
                    validItems.map((item) =>
                        removeCartItem(item.product._id)
                    )
                );

                setCartItems([]);

            } catch (cleanupError) {
                // Check whether the cart was actually cleared
                try {
                    const updatedCart = await getCart();
                    const remainingItems = updatedCart.cart?.items || [];

                    setCartItems(remainingItems);

                    if (remainingItems.length > 0) {
                        console.error(
                            "Cart cleanup failed:",
                            cleanupError
                        );
                    }
                } catch (fetchError) {
                    console.error(
                        "Could not verify cart cleanup:",
                        fetchError
                    );
                }
            }

            // Redirect to the Order Confirmation page
            router.push(
                `/order-confirmation?orderId=${newOrderId}`
            );

        } catch (error) {
            setError(error.message || "Failed to place order.");
        } finally {
            setPlacingOrder(false);
        }
    };

    return (
        <RoleGuard allowedRoles={[0]}>
            <div className="checkout-page">

                <div className="checkout-header">
                    <h1>Checkout</h1>
                    <p>Enter your delivery details to complete your order.</p>
                </div>

                {loading ? (
                    <p className="checkout-loading">Loading checkout...</p>
                ) : (
                    <>
                        {error && (
                            <p className="checkout-error">{error}</p>
                        )}

                        {cartItems.length === 0 ? (
                            <div className="checkout-empty">
                                <h2>Your Cart is Empty!</h2>
                                <p>
                                    Add some products before proceeding to checkout.
                                </p>
                            </div>
                        ) : (
                            <div className="checkout-card">
                                <form onSubmit={handlePlaceOrder}>

                                    {/* Delivery Information */}
                                    <section className="checkout-section">
                                        <h2>Delivery Information</h2>

                                        <div className="checkout-form-grid">
                                            <div className="checkout-field">
                                                <label>Full Name</label>
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    placeholder="Enter your full name"
                                                    value={deliveryDetails.fullName}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="checkout-field">
                                                <label>Phone Number</label>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    placeholder="Enter your phone number"
                                                    value={deliveryDetails.phone}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="checkout-field full-width">
                                                <label>Delivery Address</label>
                                                <textarea
                                                    name="address"
                                                    placeholder="Enter your complete delivery address"
                                                    value={deliveryDetails.address}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="checkout-field full-width">
                                                <label>Alternate Street (Optional)</label>
                                                <input
                                                    type="text"
                                                    name="alternate_street"
                                                    placeholder="Enter alternate street"
                                                    value={deliveryDetails.alternate_street}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            <div className="checkout-field">
                                                <label>City</label>
                                                <input
                                                    type="text"
                                                    name="city"
                                                    placeholder="Enter your city"
                                                    value={deliveryDetails.city}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="checkout-field">
                                                <label>State / Province</label>
                                                <input
                                                    type="text"
                                                    name="state"
                                                    placeholder="Enter your state or province"
                                                    value={deliveryDetails.state}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="checkout-field">
                                                <label>Postal Code</label>
                                                <input
                                                    type="text"
                                                    name="postal_code"
                                                    placeholder="Enter your postal code"
                                                    value={deliveryDetails.postal_code}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="checkout-field">
                                                <label>Country</label>
                                                <input
                                                    type="text"
                                                    name="country"
                                                    placeholder="Enter your country"
                                                    value={deliveryDetails.country}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {/* Payment Method */}
                                    <section className="checkout-section">
                                        <h2>Payment Method</h2>

                                        <div className="checkout-payment">
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="COD"
                                                defaultChecked
                                                disabled
                                            />
                                            <span>Cash on Delivery (COD)</span>
                                        </div>
                                    </section>

                                    {/* Order Summary */}
                                    <section className="checkout-section">
                                        <h2>Order Summary</h2>

                                        <div className="checkout-order-items">
                                            {cartItems.map((item) => {
                                                const product = item.product;

                                                if (!product) return null;

                                                return (
                                                    <div
                                                        key={item._id}
                                                        className="checkout-order-item"
                                                    >
                                                        <div>
                                                            <h3>{product.product_name}</h3>
                                                            <p>Quantity: {item.quantity}</p>
                                                            <p>
                                                                Price: Rs.{" "}
                                                                {item.price.toLocaleString("en-IN")}
                                                            </p>
                                                        </div>

                                                        <strong>
                                                            Rs.{" "}
                                                            {(item.price * item.quantity).toLocaleString("en-IN")}
                                                        </strong>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="checkout-total">
                                            <span>Total Amount</span>
                                            <strong>
                                                Rs. {cartTotal.toLocaleString("en-IN")}
                                            </strong>
                                        </div>
                                    </section>

                                    {/* Place Order Button */}
                                    <button
                                        type="submit"
                                        className="checkout-submit"
                                        disabled={placingOrder}
                                    >
                                        {placingOrder
                                            ? "Placing Order..."
                                            : "Place Order"}
                                    </button>

                                </form>
                            </div>
                        )}
                    </>
                )}
            </div>
        </RoleGuard>
    );
}
