
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import RoleGuard from "@/app/components/RoleGuard";

import { getAllCategories } from "@/app/lib/categoryApi";
import { addProduct } from "@/app/lib/productApi";
import { getCurrentUser } from "@/app/lib/auth";

function AddProductForm() {

    const router = useRouter();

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

    const [images, setImages] = useState([]);

    // Categories
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedSubCategory, setSelectedSubCategory] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Fetch categories when the page loads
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
            setError("You can upload a maximum of 2 product images.");
            setImages([]);
            event.target.value = "";
            return;
        }

        setError("");
        setImages(selectedImages);
    }

    // Handle adding a product
    async function handleSubmit(event) {

        event.preventDefault();

        setMessage("");
        setError("");

        if (images.length === 0) {
            setError("Please select at least one product image.");
            return;
        }

        if (!selectedCategory || !selectedSubCategory) {
            setError("Please select a category and subcategory.");
            return;
        }

        try {

            setLoading(true);

            const formData = new FormData();

            // Product information
            formData.append("product_name", productName);
            formData.append("product_description", description);
            formData.append("product_brand", brand);
            formData.append("product_price", price);
            formData.append("count_in_stock", stock);
            formData.append("product_condition", condition);

            // Category information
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

            // Product images
            for (const image of images) {
                formData.append("product_image", image);
            }

            // Call Product API helper
            const data = await addProduct(formData);

            console.log("Product added:", data);

            // Get the logged-in user's role
            const user = getCurrentUser();

            // Redirect according to the user's role
            if (Number(user?.role) === 1) {

                router.replace("/admin/products");

            } else if (Number(user?.role) === 2) {

                router.replace("/seller/products");

            } else {

                router.replace("/products");

            }

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }

    return (

        <main className="product-form-page">

            {/* Page heading */}
            <header className="product-form-header">

                <h1>Add Product</h1>

                <p>
                    Enter product information to add a new listing to Sasto Pasal.
                </p>

            </header>

            <section className="product-form-card">

                <form
                    className="management-form product-form"
                    onSubmit={handleSubmit}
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

                            <label htmlFor="brand">
                                Brand
                            </label>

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

                        {/* Product Images */}
                        <div className="product-form-field full-width">

                            <label htmlFor="images">
                                Product Images
                            </label>

                            <input
                                id="images"
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageChange}
                                required
                            />

                            <p className="product-form-help">
                                Select at least one image. You can upload a maximum of 2 images.
                            </p>

                            <p className="product-form-help">
                                {images.length} image(s) selected.
                            </p>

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

                            <label htmlFor="price">
                                Price
                            </label>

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

                            <label htmlFor="stock">
                                Stock
                            </label>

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

                        {/* Product Condition */}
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

                        {/* Messages */}
                        {message && (
                            <p className="success-message">
                                {message}
                            </p>
                        )}

                        {error && (
                            <p className="error-message">
                                {error}
                            </p>
                        )}

                        {/* Submit Button */}
                        <div className="product-form-actions">

                            <button
                                type="submit"
                                className="primary-button product-form-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Adding Product..."
                                    : "Add Product"}
                            </button>

                        </div>

                    </div>

                </form>

            </section>

        </main>
    );
}

// Only Admin and approved Sellers can access this page
export default function AddProductPage() {

    return (
        <RoleGuard
            allowedRoles={[1, 2]}
            requireApprovedSeller
        >
            <AddProductForm />
        </RoleGuard>
    );
}
