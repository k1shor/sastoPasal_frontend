"use client";

import { useParams } from "next/navigation";

export default function OrderDetailsPage() {
    const params = useParams();
    const orderId = params.id;

    const orders = [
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
    ];

const order = orders.find((item) => item._id === orderId);

    return (
        <div>
            <h1>Order Details</h1>

            {order ? (
                <div>
                    <h2>Order ID: {order._id}</h2>

                    <p>Order Date: {order.createdAt}</p>

                    <p>Order Status: {order.order_status}</p>

                    <p>Payment Status: {order.payment_status}</p>

                    <p>Payment Method: {order.payment_method}</p>

                    <h3>Ordered Products</h3>

                    {order.orderItems.map((item, index) => (
                        <div key={index}>
                            <p>Product: {item.product_name}</p>
                            <p>Quantity: {item.quantity}</p>
                            <p>Price: Rs. {item.price}</p>
                        </div>
                    ))}

                    <h2>Total: Rs. {order.order_total}</h2>
                </div>
            ) : (
                <p>Order not found.</p>
            )}
        </div>
    );
}