
const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Get authentication token if available
const getToken = () => {
    if (typeof window === "undefined") return null;

    return (
        localStorage.getItem("token") ||
        localStorage.getItem("userToken")
    );
};

// Common API request
export const categoryRequest = async (endpoint, options = {}) => {
    const token = getToken();

    const headers = {
        ...(options.headers || {})
    };

    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || data.message || "Something went wrong"
        );
    }

    return data;
};

// Get all categories
export const getAllCategories = async () => {
    return await categoryRequest("/getallcategories");
};

// Get category details
export const getCategoryDetails = async (id) => {
    return await categoryRequest(`/getcategorydetails/${id}`);
};

// Add category
export const addCategory = async (formData) => {
    return await categoryRequest("/addcategory", {
        method: "POST",
        body: formData
    });
};

// Update category
export const updateCategory = async (id, formData) => {
    return await categoryRequest(`/updatecategory/${id}`, {
        method: "PUT",
        body: formData
    });
};

// Delete category
export const deleteCategory = async (id) => {
    return await categoryRequest(`/deletecategory/${id}`, {
        method: "DELETE"
    });
};
