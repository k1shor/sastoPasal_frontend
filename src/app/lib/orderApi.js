
import { getAuthToken } from "./auth";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";

const API_BASE = `${API_URL.replace(/\/+$/, "")}`;

// Common Order API request
const orderRequest = async (endpoint, options = {}) => {
    const token = getAuthToken();

    const headers = {
        ...(options.headers || {})
    };

    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });

    const responseText = await response.text();

    let data;

    try {
        data = responseText ? JSON.parse(responseText) : null;
    } catch {
        data = { message: responseText };
    }

    if (!response.ok) {
        throw new Error(
            data?.error ||
            data?.message ||
            "Something went wrong"
        );
    }

    return data;
};

// Place a new order
export const placeOrder = async (orderData) =>
    await orderRequest("/placeorder", {
        method: "POST",
        body: JSON.stringify(orderData)
    });

// Get orders belonging to a customer
export const getOrdersByUser = async (userId) =>
    await orderRequest(`/getordersbyuser/${userId}`);

// Cancel a pending order
export const cancelOrder = async (orderId) =>
    await orderRequest(`/cancelorder/${orderId}`, {
        method: "PUT"
    });

// Get a single order by ID
export const getOrderById = async (orderId) =>
    await orderRequest(`/getorderbyid/${orderId}`);


export const getAllOrders = async () =>
    await orderRequest("/getallorders");

export const updateOrderStatus = async (orderId, order_status) =>
    await orderRequest(`/updateorderstatus/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ order_status })
    });

export const updatePaymentStatus = async (orderId, payment_status) =>
    await orderRequest(`/updatepaymentstatus/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ payment_status })
    });

export const getSellerOrders = async () =>
    await orderRequest("/getsellerorders");
