"use client";
import Link from "next/link";

export default function OrderConfirmationPage() {
    return (
        <div>
            <h1>Order Placed Successfully!</h1>

            <p>Thank you for shopping with Sasto Pasal.</p>

            <p>Your order has been received successfully.</p>

            <h2>Payment Method: Cash on Delivery (COD)</h2>

            <Link
                href="/products"
                className="inline-block mt-4 px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
                Continue Shopping
            </Link>
        </div>
    );
}