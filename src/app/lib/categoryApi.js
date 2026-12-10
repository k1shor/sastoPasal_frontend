
const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export const categoryRequest = async (endpoint, options = {}) => {
    const token =
        typeof window !== "undefined"
            ? localStorage.getItem("token")
            : null;

    const headers = { ...options.headers };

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

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.error || data.message || "Category request failed"
        );
    }

    return data;
};

export const getAllCategories = () =>
    categoryRequest("/getallcategories");

export const getCategoryDetails = (id) =>
    categoryRequest(`/getcategorydetails/${id}`);

export const addCategory = (formData) =>
    categoryRequest("/addcategory", {
        method: "POST",
        body: formData
    });

export const updateCategory = (id, formData) =>
    categoryRequest(`/updatecategory/${id}`, {
        method: "PUT",
        body: formData
    });

export const deleteCategory = (id) =>
    categoryRequest(`/deletecategory/${id}`, {
        method: "DELETE"
    });
