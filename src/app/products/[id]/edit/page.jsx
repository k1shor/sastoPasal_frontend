
"use client";

import { use } from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
    getAuthToken,
    getCurrentUser
} from "@/app/lib/auth";

import { getAllCategories } from "@/app/lib/categoryApi";

export default function EditProductPage({ params }) {

    const { id } = use(params);
    const router = useRouter();

    const [product, setProduct] = useState(null);

    const [productName, setProductName] = useState("");
    const [description, setDescription] = useState("");
    const [brand, setBrand] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");

    const [condition, setCondition] = useState("New");

    // Used product details
    const [usedCondition, setUsedCondition] = useState("");
    const [productAge, setProductAge] = useState("");
    const [defects, setDefects] = useState("");
    const [repairHistory, setRepairHistory] = useState("");
    const [accessories, setAccessories] = useState("");

    // New images selected for upload
    const [images, setImages] = useState([]);

    // Categories
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedSubCategory, setSelectedSubCategory] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // Fetch existing product details
    useEffect(() => {

        async function getProduct() {

            try {
                const response = await fetch(
                    `http://localhost:5000/api/product/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Failed to fetch product"
                    );
                }

                setProduct(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        }

        getProduct();

    }, [id]);

    // Fetch categories using the existing Category API helper
    useEffect(() => {

        let isMounted = true;

        async function fetchCategories() {

            try {
                const data = await getAllCategories();

                if (isMounted) {
                    setCategories(Array.isArray(data) ? data : []);
                }

            } catch (error) {

                if (isMounted) {
                    setError(error.message);
                }
            }
        }

        fetchCategories();

        return () => {
            isMounted = false;
        };

    }, []);

    // Populate form with existing product information
    useEffect(() => {

        if (product) {

            setProductName(product.product_name || "");
            setDescription(product.product_description || "");
            setBrand(product.product_brand || "");
            setPrice(product.product_price ?? "");
            setStock(product.count_in_stock ?? "");

            setCondition(product.product_condition || "New");

            setUsedCondition(product.usedCondition || "");
            setProductAge(product.productAge ?? "");
            setDefects(product.defects || "");
            setRepairHistory(product.repairHistory || "");
            setAccessories(product.accessories || "");

            setSelectedCategory(product.category?._id || "");
            setSelectedSubCategory(product.subCategory?._id || "");
        }

    }, [product]);

    // Get parent categories
    const parentCategories = categories.filter(
        category => !category.parent_category
    );

    // Get subcategories belonging to selected category
    const subCategories = categories.filter(category => {

        const parentId =
            typeof category.parent_category === "object"
                ? category.parent_category?._id
                : category.parent_category;

        return String(parentId) === String(selectedCategory);
    });

    // Handle product image selection
    function handleImageChange(event) {

        const selectedImages = Array.from(event.target.files || []);

        if (selectedImages.length > 2) {
            setError("You can upload a maximum of 2 images.");
            setImages([]);
            event.target.value = "";
            return;
        }

        setError("");
        setImages(selectedImages);
    }

    // Update product
    async function handleUpdate(event) {

        event.preventDefault();

        setMessage("");
        setError("");

        try {

            setUpdating(true);

            // Get logged-in user's information and JWT token
            const token = getAuthToken();
            const user = getCurrentUser();

            if (!token || !user) {
                throw new Error("User not logged in. Please log in again.");
            }

            const formData = new FormData();

            formData.append("product_name", productName);
            formData.append("product_description", description);
            formData.append("product_brand", brand);
            formData.append("product_price", price);
            formData.append("count_in_stock", stock);
            formData.append("product_condition", condition);

            formData.append("category", selectedCategory);
            formData.append("subCategory", selectedSubCategory);

            // Additional information for used products
            if (condition === "Used") {

                formData.append("usedCondition", usedCondition);
                formData.append("productAge", productAge);
                formData.append("defects", defects);
                formData.append("repairHistory", repairHistory);
                formData.append("accessories", accessories);

            }

            // Append newly selected images
            for (const image of images) {
                formData.append("product_image", image);
            }

            // Send authenticated update request
            const response = await fetch(
                `http://localhost:5000/api/product/${id}`,
                {
                    method: "PUT",

                    headers: {
                        Authorization: `Bearer ${token}`
                    },

                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Failed to update product"
                );
            }

            console.log("Product updated:", data);

            setMessage("Product updated successfully!");

            // Redirect according to the logged-in user's role
            if (Number(user.role) === 1) {

                router.replace("/admin/products");

            } else if (Number(user.role) === 2) {

                router.replace("/seller/products");

            } else {

                router.replace("/products");

            }

        } catch (error) {

            console.error("Update error:", error);
            setError(error.message);

        } finally {

            setUpdating(false);

        }
    }

    // Loading state
    if (loading) {
        return (
            <main className="product-form-page">
                <p className="page-loading">
                    Loading product...
                </p>
            </main>
        );
    }

    // Product not found
    if (!product) {
        return (
            <main className="product-form-page">
                <section className="empty-state">
                    <h1>Product Not Found</h1>
                    <p>
                        {error || "This product does not exist or has been deleted."}
                    </p>
                </section>
            </main>
        );
    }

    return (

        <main className="product-form-page">

            {/* Page heading */}
            <header className="product-form-header">
                <h1>Edit Product</h1>

                <p>
                    Update the product information and details.
                </p>
            </header>

            <section className="product-form-card">

                <form
                    className="management-form product-form"
                    onSubmit={handleUpdate}
                >

                    <div className="product-form-grid">

                        {/* Product Name */}
                        <div className="product-form-field">
                            <label htmlFor="productName">
                                Product Name
                            </label>

                            <input
                                id="productName"
                                type="text"
                                value={productName}
                                onChange={event =>
                                    setProductName(event.target.value)
                                }
                                required
                            />
                        </div>

                        {/* Brand */}
                        <div className="product-form-field">
                            <label htmlFor="brand">Brand</label>

                            <input
                                id="brand"
                                type="text"
                                value={brand}
                                onChange={event =>
                                    setBrand(event.target.value)
                                }
                                required
                            />
                        </div>

                        {/* Description */}
                        <div className="product-form-field full-width">
                            <label htmlFor="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                value={description}
                                onChange={event =>
                                    setDescription(event.target.value)
                                }
                                required
                            />
                        </div>

                        {/* Category */}
                        <div className="product-form-field">
                            <label htmlFor="category">
                                Category
                            </label>

                            <select
                                id="category"
                                value={selectedCategory}
                                onChange={event => {
                                    setSelectedCategory(event.target.value);
                                    setSelectedSubCategory("");
                                }}
                                required
                            >
                                <option value="">Select Category</option>

                                {parentCategories.map(category => (
                                    <option
                                        key={category._id}
                                        value={category._id}
                                    >
                                        {category.category_name}
                                    </option>
                                ))}

                            </select>
                        </div>

                        {/* Subcategory */}
                        <div className="product-form-field">
                            <label htmlFor="subCategory">
                                Subcategory
                            </label>

                            <select
                                id="subCategory"
                                value={selectedSubCategory}
                                onChange={event =>
                                    setSelectedSubCategory(event.target.value)
                                }
                                disabled={!selectedCategory}
                                required
                            >
                                <option value="">Select Subcategory</option>

                                {subCategories.map(category => (
                                    <option
                                        key={category._id}
                                        value={category._id}
                                    >
                                        {category.category_name}
                                    </option>
                                ))}

                            </select>
                        </div>

                        {/* Price */}
                        <div className="product-form-field">
                            <label htmlFor="price">Price</label>

                            <input
                                id="price"
                                type="number"
                                value={price}
                                onChange={event =>
                                    setPrice(event.target.value)
                                }
                                min="0"
                                required
                            />
                        </div>

                        {/* Stock */}
                        <div className="product-form-field">
                            <label htmlFor="stock">Stock</label>

                            <input
                                id="stock"
                                type="number"
                                value={stock}
                                onChange={event =>
                                    setStock(event.target.value)
                                }
                                min="0"
                                required
                            />
                        </div>

                        {/* Condition */}
                        <div className="product-form-field full-width">
                            <label htmlFor="condition">
                                Condition
                            </label>

                            <select
                                id="condition"
                                value={condition}
                                onChange={event => {
                                    setCondition(event.target.value);

                                    if (event.target.value === "New") {
                                        setUsedCondition("");
                                        setProductAge("");
                                        setDefects("");
                                        setRepairHistory("");
                                        setAccessories("");
                                    }
                                }}
                            >
                                <option value="New">New</option>
                                <option value="Used">Used</option>
                            </select>
                        </div>

                        {/* Used Product Details */}
                        {condition === "Used" && (

                            <section className="product-form-section">

                                <h2>Used Product Details</h2>

                                <div className="product-form-grid">

                                    <div className="product-form-field">
                                        <label htmlFor="usedCondition">
                                            Used Condition
                                        </label>

                                        <select
                                            id="usedCondition"
                                            value={usedCondition}
                                            onChange={event =>
                                                setUsedCondition(event.target.value)
                                            }
                                            required
                                        >
                                            <option value="">Select condition</option>
                                            <option value="Like New">Like New</option>
                                            <option value="Excellent">Excellent</option>
                                            <option value="Good">Good</option>
                                            <option value="Fair">Fair</option>
                                        </select>
                                    </div>

                                    <div className="product-form-field">
                                        <label htmlFor="productAge">
                                            Product Age (years)
                                        </label>

                                        <input
                                            id="productAge"
                                            type="number"
                                            value={productAge}
                                            onChange={event =>
                                                setProductAge(event.target.value)
                                            }
                                            min="0"
                                        />
                                    </div>

                                    <div className="product-form-field full-width">
                                        <label htmlFor="defects">
                                            Defects
                                        </label>

                                        <textarea
                                            id="defects"
                                            value={defects}
                                            onChange={event =>
                                                setDefects(event.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="product-form-field full-width">
                                        <label htmlFor="repairHistory">
                                            Repair History
                                        </label>

                                        <textarea
                                            id="repairHistory"
                                            value={repairHistory}
                                            onChange={event =>
                                                setRepairHistory(event.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="product-form-field full-width">
                                        <label htmlFor="accessories">
                                            Accessories
                                        </label>

                                        <textarea
                                            id="accessories"
                                            value={accessories}
                                            onChange={event =>
                                                setAccessories(event.target.value)
                                            }
                                        />
                                    </div>

                                </div>

                            </section>
                        )}

                        {/* Existing Product Images */}
                        <div className="product-form-field full-width">

                            <label>Current Product Images</label>

                            <div className="product-current-images">

                                {product.product_image?.length > 0 ? (

                                    product.product_image.map((image, index) => (

                                        <img
                                            key={index}
                                            src={image}
                                            alt={`${product.product_name} image ${index + 1}`}
                                            className="product-current-image"
                                        />

                                    ))

                                ) : (

                                    <p className="product-image-preview-text">
                                        No existing images.
                                    </p>

                                )}

                            </div>

                        </div>

                        {/* Update Images */}
                        <div className="product-form-field full-width">

                            <label htmlFor="newImages">
                                Replace Product Images (Optional)
                            </label>

                            <input
                                id="newImages"
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageChange}
                            />

                            <p className="product-form-help">
                                Select up to 2 new images. Selecting new images will replace the existing images.
                            </p>

                            <p className="product-form-help">
                                {images.length} new image(s) selected.
                            </p>

                        </div>

                        {/* Messages */}
                        {message && (
                            <p className="success-message product-form-feedback">
                                {message}
                            </p>
                        )}

                        {error && (
                            <p className="error-message product-form-feedback">
                                {error}
                            </p>
                        )}

                        {/* Update Button */}
                        <div className="product-form-actions">

                            <button
                                type="submit"
                                className="primary-button product-form-submit"
                                disabled={updating}
                            >
                                {updating
                                    ? "Updating Product..."
                                    : "Update Product"}
                            </button>

                        </div>

                    </div>

                </form>

            </section>

        </main>
    );
}
