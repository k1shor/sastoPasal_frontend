
import { getAuthToken } from "./auth";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";

const API_BASE = `${API_URL.replace(/\/+$/, "")}`;

// Common Product API request
const productRequest = async (endpoint, options = {}) => {
    const token = getAuthToken();

    const headers = {
        ...(options.headers || {})
    };

    // Do not set Content-Type manually for FormData
    const isFormData =
        typeof FormData !== "undefined" &&
        options.body instanceof FormData;

    if (options.body && !isFormData) {
        headers["Content-Type"] = "application/json";
    }

    // Attach authentication token if available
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

// Get all products (Admin and Seller)
export const getAllProducts = async () => {
    return await productRequest("/product");
};

// Get only active products (Customer browsing)
export const getActiveProducts = async () => {
    return await productRequest("/product/active");
};

// Get product details
export const getProductDetails = async (id) => {
    return await productRequest(`/product/${id}`);
};

// Get products by category
export const getProductsByCategory = async (categoryId) => {
    return await productRequest(`/product/category/${categoryId}`);
};

// Get products by subcategory
export const getProductsBySubCategory = async (subCategoryId) => {
    return await productRequest(`/product/subCategory/${subCategoryId}`);
};

// Get products by seller
export const getProductsBySeller = async (sellerId) => {
    return await productRequest(`/product/seller/${sellerId}`);
};

// Search products
export const searchProducts = async (searchParams = {}) => {
    const query = new URLSearchParams(searchParams).toString();

    return await productRequest(
        `/product/search${query ? `?${query}` : ""}`
    );
};

// Filter products
export const getFilteredProducts = async (filters) => {
    return await productRequest("/filterproduct", {
        method: "POST",
        body: JSON.stringify(filters)
    });
};

// Add product
export const addProduct = async (formData) => {
    return await productRequest("/product", {
        method: "POST",
        body: formData
    });
};

// Update product
export const updateProduct = async (id, formData) => {
    return await productRequest(`/product/${id}`, {
        method: "PUT",
        body: formData
    });
};

// Delete product
export const deleteProduct = async (id) => {
    return await productRequest(`/product/${id}`, {
        method: "DELETE"
    });
};
