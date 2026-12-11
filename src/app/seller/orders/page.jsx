
"use client";

import { useEffect, useState } from "react";

import RoleGuard from "@/app/components/RoleGuard";
import { getSellerOrders } from "@/app/lib/orderApi";

function SellerOrdersList() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch orders belonging to the logged-in seller
    useEffect(() => {

        let isMounted = true;

        async function loadSellerOrders() {
            try {
                const data = await getSellerOrders();

                if (isMounted) {
                    setOrders(
                        Array.isArray(data.orders) ? data.orders : []
                    );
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

        loadSellerOrders();

        return () => {
            isMounted = false;
        };

    }, []);

    if (loading) {
        return (
            <main className="management-page">
                Loading your orders...
            </main>
        );
    }

    return (
        <main className="management-page">

            {/* Page heading */}
            <div className="management-header">
                <div>
                    <h1>My Orders</h1>
                    <p>
                        View orders containing your products.
                    </p>
                </div>
            </div>

            {/* Error message */}
            {error && (
                <p className="error-message">
                    {error}
                </p>
            )}

            {/* Order summary */}
            {!error && (
                <div className="category-summary">
                    <div className="summary-card">
                        <strong>{orders.length}</strong>
                        <span>Total Orders</span>
                    </div>

                    <div className="summary-card">
                        <strong>
                            {orders.filter(
                                order => order.order_status === "PENDING"
                            ).length}
                        </strong>
                        <span>Pending Orders</span>
                    </div>

                    <div className="summary-card">
                        <strong>
                            {orders.filter(
                                order => order.order_status === "DELIVERED"
                            ).length}
                        </strong>
                        <span>Delivered Orders</span>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!error && orders.length === 0 ? (

                <div className="empty-state">
                    <h3>No orders available</h3>
                    <p>
                        You have not received any orders for your products yet.
                    </p>
                </div>

            ) : (

                /* Seller's orders */
                <div className="seller-orders-list">

                    {orders.map(order => (

                        <section
                            className="seller-order-card"
                            key={order._id}
                        >

                            {/* Order heading */}
                            <div className="seller-order-header">

                                <div>
                                    <h3>Order #{order._id}</h3>

                                    <p>
                                        {new Date(
                                            order.createdAt
                                        ).toLocaleString()}
                                    </p>
                                </div>

                                <span className={
                                    `order-status-badge status-${order.order_status?.toLowerCase()}`
                                }>
                                    {order.order_status}
                                </span>

                            </div>

                            {/* Customer information */}
                            <div className="seller-order-section">

                                <h4>Customer Information</h4>

                                <p>
                                    <strong>Name:</strong>{" "}
                                    {order.fullName || "N/A"}
                                </p>

                                <p>
                                    <strong>Username:</strong>{" "}
                                    {order.user?.username || "N/A"}
                                </p>

                                <p>
                                    <strong>Email:</strong>{" "}
                                    {order.user?.email || "N/A"}
                                </p>

                                <p>
                                    <strong>Phone:</strong>{" "}
                                    {order.phone || "N/A"}
                                </p>

                            </div>

                            {/* Delivery information */}
                            <div className="seller-order-section">

                                <h4>Delivery Address</h4>

                                <p>
                                    {[
                                        order.street,
                                        order.alternate_street,
                                        order.city,
                                        order.state,
                                        order.postal_code,
                                        order.country
                                    ]
                                        .filter(Boolean)
                                        .join(", ") || "Address unavailable"}
                                </p>

                            </div>

                            {/* Seller's products in this order */}
                            <div className="seller-order-section">

                                <h4>My Products in This Order</h4>

                                <div className="seller-order-products">

                                    {order.orderItems?.map(item => (

                                        <div
                                            className="seller-order-product"
                                            key={item._id}
                                        >

                                            <div>
                                                <strong>
                                                    {item.product?.product_name ||
                                                        "Product no longer available"}
                                                </strong>

                                                <p>
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>

                                            <p>
                                                {item.product?.product_price != null
                                                    ? `Rs. ${item.product.product_price}`
                                                    : "Price unavailable"}
                                            </p>

                                        </div>

                                    ))}

                                </div>

                            </div>

                            {/* Payment information */}
                            <div className="seller-order-payment">

                                <p>
                                    <strong>Payment Method:</strong>{" "}
                                    {order.payment_method || "N/A"}
                                </p>

                                <p>
                                    <strong>Payment Status:</strong>{" "}
                                    {order.payment_status || "N/A"}
                                </p>

                            </div>

                        </section>

                    ))}

                </div>

            )}

        </main>
    );
}

// Only approved sellers can access this page
export default function SellerOrdersPage() {

    return (
        <RoleGuard
            allowedRoles={[2]}
            requireApprovedSeller
        >
            <SellerOrdersList />
        </RoleGuard>
    );
}
