
const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const getToken = () =>
    typeof window !== "undefined"
        ? localStorage.getItem("token")
        : null;

export const userRequest = async (endpoint, options = {}) => {
    const token = getToken();

    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.error || data.message || "Request failed"
        );
    }

    return data;
};

// Authentication
export const loginUser = (credentials) =>
    userRequest("/login", {
        method: "POST",
        body: JSON.stringify(credentials)
    });

export const registerUser = (userData) =>
    userRequest("/register", {
        method: "POST",
        body: JSON.stringify(userData)
    });

// Email verification
export const resendVerification = (email) =>
    userRequest("/resendverification", {
        method: "POST",
        body: JSON.stringify({ email })
    });


// Password recovery
export const forgetPassword = (email) =>
    userRequest("/forgetpassword", {
        method: "POST",
        body: JSON.stringify({ email })
    });

export const resetPassword = (token, password) =>
    userRequest(`/resetpassword/${token}`, {
        method: "POST",
        body: JSON.stringify({ password })
    });


// User management
export const getAllUsers = () =>
    userRequest("/getallusers");

export const getUserDetails = (id) =>
    userRequest(`/getuserdetails/${id}`);

export const updateUser = (id, userData) =>
    userRequest(`/updateuser/${id}`, {
        method: "PUT",
        body: JSON.stringify(userData)
    });

export const deleteUser = (id) =>
    userRequest(`/deleteuser/${id}`, {
        method: "DELETE"
    });

// Seller applications
export const getPendingSellerApplications = () =>
    userRequest("/admin/pending-sellers");

export const updateSellerApplicationStatus = (id, sellerStatus) =>
    userRequest(`/admin/seller-application/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ sellerStatus })
    });
