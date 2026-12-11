
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getCurrentUser } from "../lib/auth";
import { getOrdersByUser, cancelOrder } from "../lib/orderApi";
import RoleGuard from "../components/RoleGuard";

export default function MyOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancellingOrderId, setCancellingOrderId] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const user = getCurrentUser();

                if (!user || !user._id) {
                    setError("Please log in to view your orders.");
                    return;
                }

                const data = await getOrdersByUser(user._id);
                setOrders(data.orders || []);

            } catch (err) {
                setError(err.message || "Failed to load your orders.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    // Cancel a pending order
    const handleCancelOrder = async (orderId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) return;

        try {
            setCancellingOrderId(orderId);
            setError("");

            await cancelOrder(orderId);

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? { ...order, order_status: "CANCELLED" }
                        : order
                )
            );

        } catch (err) {
            setError(err.message || "Failed to cancel the order.");
        } finally {
            setCancellingOrderId(null);
        }
    };

    return (
        <RoleGuard allowedRoles={[0]}>
            <main className="my-orders-page">

                <div className="my-orders-header">
                    <h1>My Orders</h1>
                    <p>View and manage your order history.</p>
                </div>

                {loading ? (
                    <div className="my-orders-message">
                        Loading your orders...
                    </div>
                ) : error && orders.length === 0 ? (
                    <div className="my-orders-message my-orders-error">
                        {error}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="my-orders-empty">
                        <h2>No Orders Yet</h2>
                        <p>You have not placed any orders yet.</p>

                        <Link href="/products" className="primary-btn">
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <>
                        {error && (
                            <p className="my-orders-inline-error">
                                {error}
                            </p>
                        )}

                        <div className="my-orders-list">
                            {orders.map((order) => (
                                <article
                                    className="my-order-card"
                                    key={order._id}
                                >
                                    <div className="my-order-header">
                                        <div className="my-order-id">
                                            <span>Order ID</span>
                                            <strong>{order._id}</strong>
                                        </div>

                                        <span
                                            className={`order-status-badge status-${(order.order_status || "").toLowerCase()}`}
                                        >
                                            {order.order_status}
                                        </span>
                                    </div>

                                    <div className="my-order-summary">
                                        <div>
                                            <span>Order Date</span>
                                            <strong>
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Total Amount</span>
                                            <strong>
                                                Rs. {order.order_total}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Payment Method</span>
                                            <strong>
                                                {order.payment_method}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Payment Status</span>
                                            <strong>
                                                {order.payment_status}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="my-order-products">
                                        <h3>Ordered Products</h3>

                                        {order.orderItems?.map((item) => (
                                            <div
                                                className="my-order-product"
                                                key={item._id}
                                            >
                                                <div>
                                                    <strong>
                                                        {item.product?.product_name ||
                                                            "Product no longer available"}
                                                    </strong>

                                                    <span>
                                                        Quantity: {item.quantity}
                                                    </span>
                                                </div>

                                                <strong>
                                                    Rs. {item.product?.product_price ?? "N/A"}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="my-order-actions">
                                        <Link
                                            href={`/order-details/${order._id}`}
                                            className="primary-btn"
                                        >
                                            View Details
                                        </Link>

                                        {order.order_status === "PENDING" && (
                                            <button
                                                onClick={() =>
                                                    handleCancelOrder(order._id)
                                                }
                                                disabled={
                                                    cancellingOrderId === order._id
                                                }
                                                className="danger-btn"
                                            >
                                                {cancellingOrderId === order._id
                                                    ? "Cancelling..."
                                                    : "Cancel Order"}
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </RoleGuard>
    );
}
