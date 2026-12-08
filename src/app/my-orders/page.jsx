"use client";
import { useState } from "react";
import Link from "next/link";

export default function MyOrdersPage() {

    const [orders, setOrders] = useState([
        {
            _id: "ORD001",
            createdAt: "2026-12-05",
            order_total: 25000,
            order_status: "PENDING",
            payment_status: "PENDING",
            payment_method: "COD",
            orderItems: [
                {
                    product_name: "Samsung Galaxy Phone",
                    quantity: 1,
                    price: 25000
                }
            ]
        },
        {
            _id: "ORD002",
            createdAt: "2026-12-04",
            order_total: 3500,
            order_status: "CONFIRMED",
            payment_status: "PENDING",
            payment_method: "COD",
            orderItems: [
                {
                    product_name: "Wireless Headphones",
                    quantity: 1,
                    price: 3500
                }
            ]
        }
    ]);

    return (
        <div>
            <h1>My Orders</h1>
            <p>View your order history here.</p>

            {orders.map((order) => (
                <div key={order._id}>
                    <hr />

                    <h2>Order ID: {order._id}</h2>

                    <p>Order Date: {order.createdAt}</p>

                    <p>Total: Rs. {order.order_total}</p>

                    <p>Order Status: {order.order_status}</p>

                    <p>Payment Status: {order.payment_status}</p>

                    <p>Payment Method: {order.payment_method}</p>

                    <Link href={`/order-details/${order._id}`} className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                        View Details
                    </Link>

                    <h3>Ordered Products:</h3>

                    {order.orderItems.map((item, index) => (
                        <div key={index}>
                            <p>Product: {item.product_name}</p>
                            <p>Quantity: {item.quantity}</p>
                            <p>Price: Rs. {item.price}</p>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}
