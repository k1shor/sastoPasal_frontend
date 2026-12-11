
"use client";

import { useEffect, useState } from "react";

import {
    getAllOrders,
    updateOrderStatus,
    updatePaymentStatus
} from "../../lib/orderApi";

import RoleGuard from "../../components/RoleGuard";

const orderStatuses = [
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED"
];

const paymentStatuses = ["PENDING", "PAID"];

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [updatingOrderId, setUpdatingOrderId] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getAllOrders();
                setOrders(data.orders || []);

            } catch (err) {
                setError(err.message || "Failed to load orders.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const handleOrderStatusChange = async (orderId, newStatus) => {
        try {
            setUpdatingOrderId(orderId);
            setError("");
            setSuccess("");

            await updateOrderStatus(orderId, newStatus);

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? { ...order, order_status: newStatus }
                        : order
                )
            );

            setSuccess("Order status updated successfully.");

        } catch (err) {
            setError(err.message || "Failed to update order status.");
        } finally {
            setUpdatingOrderId(null);
        }
    };

    const handlePaymentStatusChange = async (orderId, newStatus) => {
        try {
            setUpdatingOrderId(orderId);
            setError("");
            setSuccess("");

            await updatePaymentStatus(orderId, newStatus);

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? { ...order, payment_status: newStatus }
                        : order
                )
            );

            setSuccess("Payment status updated successfully.");

        } catch (err) {
            setError(err.message || "Failed to update payment status.");
        } finally {
            setUpdatingOrderId(null);
        }
    };

    return (
        <RoleGuard allowedRoles={[1]}>
            <main className="admin-orders-page">

                <div className="admin-orders-header">
                    <div>
                        <h1>Order Management</h1>
                        <p>View and manage customer orders.</p>
                    </div>

                    <div className="admin-orders-count">
                        <span>Total Orders</span>
                        <strong>{orders.length}</strong>
                    </div>
                </div>

                {error && (
                    <div className="admin-orders-message admin-orders-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="admin-orders-message admin-orders-success">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="admin-orders-message">
                        Loading orders...
                    </div>
                ) : orders.length === 0 ? (
                    <div className="admin-orders-empty">
                        <h2>No Orders Found</h2>
                        <p>Customer orders will appear here when they are placed.</p>
                    </div>
                ) : (
                    <div className="admin-orders-list">
                        {orders.map((order) => (
                            <article
                                className="admin-order-card"
                                key={order._id}
                            >
                                <div className="admin-order-header">
                                    <div>
                                        <span>Order ID</span>
                                        <strong className="admin-order-id">
                                            {order._id}
                                        </strong>
                                    </div>

                                    <span
                                        className={`order-status-badge status-${(order.order_status || "").toLowerCase()}`}
                                    >
                                        {order.order_status}
                                    </span>
                                </div>

                                <div className="admin-order-info">
                                    <div>
                                        <span>Customer</span>
                                        <strong>{order.fullName || "N/A"}</strong>
                                    </div>

                                    <div>
                                        <span>Phone</span>
                                        <strong>{order.phone || "N/A"}</strong>
                                    </div>

                                    <div>
                                        <span>Order Date</span>
                                        <strong>
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString()
                                                : "N/A"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Total Amount</span>
                                        <strong>Rs. {order.order_total}</strong>
                                    </div>

                                    <div>
                                        <span>Payment Method</span>
                                        <strong>{order.payment_method}</strong>
                                    </div>

                                    <div>
                                        <span>Payment Status</span>
                                        <strong>{order.payment_status}</strong>
                                    </div>
                                </div>

                                <div className="admin-order-delivery">
                                    <h3>Delivery Address</h3>
                                    <p>
                                        {[
                                            order.street,
                                            order.alternate_street,
                                            order.city,
                                            order.state,
                                            order.postal_code,
                                            order.country
                                        ].filter(Boolean).join(", ") || "N/A"}
                                    </p>
                                </div>

                                <div className="admin-order-products">
                                    <h3>Ordered Products</h3>

                                    {order.orderItems?.map((item) => (
                                        <div
                                            className="admin-order-product"
                                            key={item._id}
                                        >
                                            <span>
                                                {item.product?.product_name ||
                                                    "Product no longer available"}
                                                {" "}× {item.quantity}
                                            </span>

                                            <strong>
                                                Rs. {item.product?.product_price ?? "N/A"}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                <div className="admin-order-controls">
                                    <div>
                                        <label htmlFor={`order-status-${order._id}`}>
                                            Update Order Status
                                        </label>

                                        <select
                                            id={`order-status-${order._id}`}
                                            value={order.order_status}
                                            disabled={updatingOrderId === order._id}
                                            onChange={(e) =>
                                                handleOrderStatusChange(
                                                    order._id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            {orderStatuses.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor={`payment-status-${order._id}`}>
                                            Update Payment Status
                                        </label>

                                        <select
                                            id={`payment-status-${order._id}`}
                                            value={order.payment_status}
                                            disabled={updatingOrderId === order._id}
                                            onChange={(e) =>
                                                handlePaymentStatusChange(
                                                    order._id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            {paymentStatuses.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {updatingOrderId === order._id && (
                                        <span className="admin-order-saving">
                                            Updating...
                                        </span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

            </main>
        </RoleGuard>
    );
}
