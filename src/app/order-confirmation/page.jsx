"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import RoleGuard from "../components/RoleGuard";

export default function OrderConfirmationPage() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("orderId");

    return (
        <RoleGuard allowedRoles={[0]}>
            <div className="order-confirmation-page">
                <div className="order-confirmation-card">

                    <div className="confirmation-success-icon">
                        ✓
                    </div>

                    <h1>Order Placed Successfully!</h1>

                    <p className="confirmation-thank-you">
                        Thank you for shopping with Sasto Pasal.
                    </p>

                    <p className="confirmation-message">
                        Your order has been received successfully.
                    </p>

                    {orderId ? (
                        <div className="confirmation-order-id">
                            <span>Order ID</span>
                            <strong>{orderId}</strong>
                        </div>
                    ) : (
                        <p className="confirmation-error">
                            Order ID is not available.
                        </p>
                    )}

                    <div className="confirmation-payment">
                        <span>Payment Method</span>
                        <strong>Cash on Delivery (COD)</strong>
                    </div>

                    <div className="confirmation-actions">
                        <Link
                            href="/my-orders"
                            className="primary-btn"
                        >
                            View My Orders
                        </Link>

                        <Link
                            href="/products"
                            className="secondary-btn"
                        >
                            Continue Shopping
                        </Link>
                    </div>

                </div>
            </div>
        </RoleGuard>
    );
}
