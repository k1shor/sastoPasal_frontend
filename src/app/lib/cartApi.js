
import { getAuthToken } from "./auth";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";

const API_BASE = `${API_URL.replace(/\/+$/, "")}`;

// Common Cart API request
const cartRequest = async (endpoint, options = {}) => {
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

// Get logged-in user's cart
export const getCart = async () => {
    return await cartRequest("/getcart");
};

// Add product to cart
export const addToCart = async (productId, quantity) => {
    return await cartRequest("/addtocart", {
        method: "POST",
        body: JSON.stringify({
            productId,
            quantity
        })
    });
};

// Update cart item quantity
export const updateCartItem = async (productId, quantity) => {
    return await cartRequest(`/updatecartitem/${productId}`, {
        method: "PUT",
        body: JSON.stringify({
            quantity
        })
    });
};

// Remove product from cart
export const removeCartItem = async (productId) => {
    return await cartRequest(`/removecartitem/${productId}`, {
        method: "DELETE"
    });
};
