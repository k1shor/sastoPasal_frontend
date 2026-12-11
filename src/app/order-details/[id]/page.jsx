
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { getOrderById } from "../../lib/orderApi";
import RoleGuard from "../../components/RoleGuard";

export default function OrderDetailsPage() {
    const params = useParams();
    const orderId = params.id;

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getOrderById(orderId);
                setOrder(data.order);

            } catch (err) {
                setError(err.message || "Failed to load order details.");
            } finally {
                setLoading(false);
            }
        };

        if (orderId) {
            fetchOrder();
        }
    }, [orderId]);

    return (
        <RoleGuard allowedRoles={[0]}>
            <main className="order-details-page">

                <div className="order-details-header">
                    <div>
                        <h1>Order Details</h1>
                        <p>View your order and delivery information.</p>
                    </div>

                    <Link href="/my-orders" className="secondary-btn">
                        Back to My Orders
                    </Link>
                </div>

                {loading ? (
                    <div className="order-details-message">
                        Loading order details...
                    </div>
                ) : error ? (
                    <div className="order-details-message order-details-error">
                        {error}
                    </div>
                ) : !order ? (
                    <div className="order-details-message">
                        <h2>Order Not Found</h2>
                        <p>We could not find the requested order.</p>

                        <Link href="/my-orders" className="primary-btn">
                            Back to My Orders
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Order Summary */}
                        <section className="order-details-card">
                            <div className="order-details-card-header">
                                <h2>Order Summary</h2>

                                <span
                                    className={`order-status-badge status-${(order.order_status || "").toLowerCase()}`}
                                >
                                    {order.order_status}
                                </span>
                            </div>

                            <div className="order-summary-grid">
                                <div>
                                    <span>Order ID</span>
                                    <strong className="order-detail-id">
                                        {order._id}
                                    </strong>
                                </div>

                                <div>
                                    <span>Order Date</span>
                                    <strong>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </strong>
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
                        </section>

                        {/* Delivery Information */}
                        <section className="order-details-card">
                            <h2>Delivery Information</h2>

                            <div className="delivery-info-grid">
                                <div>
                                    <span>Full Name</span>
                                    <strong>{order.fullName}</strong>
                                </div>

                                <div>
                                    <span>Phone</span>
                                    <strong>{order.phone}</strong>
                                </div>

                                <div>
                                    <span>Street</span>
                                    <strong>{order.street}</strong>
                                </div>

                                {order.alternate_street && (
                                    <div>
                                        <span>Alternate Street</span>
                                        <strong>{order.alternate_street}</strong>
                                    </div>
                                )}

                                <div>
                                    <span>City</span>
                                    <strong>{order.city}</strong>
                                </div>

                                <div>
                                    <span>State</span>
                                    <strong>{order.state}</strong>
                                </div>

                                <div>
                                    <span>Postal Code</span>
                                    <strong>{order.postal_code}</strong>
                                </div>

                                <div>
                                    <span>Country</span>
                                    <strong>{order.country}</strong>
                                </div>
                            </div>
                        </section>

                        {/* Ordered Products */}
                        <section className="order-details-card">
                            <h2>Ordered Products</h2>

                            <div className="order-products-list">
                                {order.orderItems?.map((item) => (
                                    <div
                                        className="order-detail-product"
                                        key={item._id}
                                    >
                                        <div className="order-detail-product-info">
                                            <strong>
                                                {item.product?.product_name ||
                                                    "Product no longer available"}
                                            </strong>

                                            <span>
                                                Quantity: {item.quantity}
                                            </span>
                                        </div>

                                        <strong className="order-product-price">
                                            Rs. {item.product?.product_price ?? "N/A"}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className="order-details-total">
                                <span>Total Amount</span>
                                <strong>Rs. {order.order_total}</strong>
                            </div>
                        </section>

                        <div className="order-details-footer">
                            <Link href="/my-orders" className="primary-btn">
                                Back to My Orders
                            </Link>
                        </div>
                    </>
                )}
            </main>
        </RoleGuard>
    );
}
