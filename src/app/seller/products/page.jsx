
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import RoleGuard from "@/app/components/RoleGuard";
import DeleteProductButton from "@/app/components/DeleteProductButton";

import { getCurrentUser } from "@/app/lib/auth";
import { getProductsBySeller } from "@/app/lib/productApi";
import { getAllCategories } from "@/app/lib/categoryApi";

function SellerProductsList() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCondition, setSelectedCondition] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");

    // Fetch seller's products and categories
    useEffect(() => {

        let isMounted = true;

        async function loadSellerProducts() {
            try {
                const user = getCurrentUser();

                if (!user?._id) {
                    throw new Error("Unable to identify the seller.");
                }

                const data = await getProductsBySeller(user._id);

                if (isMounted) {
                    setProducts(Array.isArray(data) ? data : []);
                    setError("");
                }

            } catch (err) {
                if (isMounted) {
                    setError(err.message);
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        async function loadCategories() {
            try {
                const data = await getAllCategories();

                if (isMounted) {
                    setCategories(Array.isArray(data) ? data : []);
                }

            } catch (err) {
                console.error("Error loading categories:", err);
            }
        }

        loadSellerProducts();
        loadCategories();

        return () => {
            isMounted = false;
        };

    }, []);

    // Remove successfully deleted product from listing
    const handleDelete = (productId) => {
        setProducts(previous =>
            previous.filter(product => product._id !== productId)
        );
    };

    // Product summary counts
    const newProducts = products.filter(
        product => product.product_condition === "New"
    );

    const usedProducts = products.filter(
        product => product.product_condition === "Used"
    );

    // Apply search and filters
    const filteredProducts = products.filter(product => {

        const search = searchTerm.toLowerCase().trim();

        const matchesSearch =
            !search ||
            product.product_name?.toLowerCase().includes(search) ||
            product.product_brand?.toLowerCase().includes(search);

        const categoryId =
            product.category?._id || product.category;

        const subCategoryId =
            product.subCategory?._id || product.subCategory;

        const matchesCategory =
            !selectedCategory ||
            String(categoryId) === String(selectedCategory) ||
            String(subCategoryId) === String(selectedCategory);

        const matchesCondition =
            !selectedCondition ||
            product.product_condition === selectedCondition;

        const matchesStatus =
            !selectedStatus ||
            product.product_status === selectedStatus;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesCondition &&
            matchesStatus
        );
    });

    // Clear all filters
    const clearFilters = () => {
        setSearchTerm("");
        setSelectedCategory("");
        setSelectedCondition("");
        setSelectedStatus("");
    };

    if (loading) {
        return (
            <main className="management-page">
                Loading your products...
            </main>
        );
    }

    return (
        <main className="management-page">

            {/* Page heading */}
            <div className="management-header">

                <div>
                    <h1>My Products</h1>

                    <p>
                        View and manage your own product listings.
                    </p>
                </div>

                <Link
                    href="/products/add"
                    className="primary-button"
                >
                    + Add Product
                </Link>

            </div>

            {/* Error message */}
            {error && (
                <p className="error-message">
                    {error}
                </p>
            )}

            {/* Product summary */}
            <div className="category-summary">

                <div className="summary-card">
                    <strong>{products.length}</strong>
                    <span>Total Products</span>
                </div>

                <div className="summary-card">
                    <strong>{newProducts.length}</strong>
                    <span>New Products</span>
                </div>

                <div className="summary-card">
                    <strong>{usedProducts.length}</strong>
                    <span>Used Products</span>
                </div>

            </div>

            {/* Product filters */}
            <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                margin: "20px 0"
            }}>

                {/* Search */}
                <input
                    type="text"
                    placeholder="Search by product name or brand"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        padding: "10px",
                        minWidth: "220px",
                        flex: "1"
                    }}
                />

                {/* Category filter */}
                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ padding: "10px" }}
                >
                    <option value="">All Categories</option>

                    {categories.map(category => (
                        <option
                            key={category._id}
                            value={category._id}
                        >
                            {category.parent_category
                                ? `— ${category.category_name}`
                                : category.category_name}
                        </option>
                    ))}

                </select>

                {/* Condition filter */}
                <select
                    value={selectedCondition}
                    onChange={(e) => setSelectedCondition(e.target.value)}
                    style={{ padding: "10px" }}
                >
                    <option value="">All Conditions</option>
                    <option value="New">New</option>
                    <option value="Used">Used</option>
                </select>

                {/* Status filter - view only */}
                <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    style={{ padding: "10px" }}
                >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>

                {/* Clear filters */}
                <button
                    type="button"
                    onClick={clearFilters}
                    className="secondary-button"
                >
                    Clear Filters
                </button>

            </div>

            {/* Seller's products */}
            {products.length === 0 && !error ? (

                <div className="empty-state">
                    <h3>No products available</h3>

                    <p>
                        You have not added any products yet.
                    </p>
                </div>

            ) : filteredProducts.length === 0 ? (

                <div className="empty-state">
                    <h3>No matching products found</h3>

                    <p>
                        Try changing your search or filters.
                    </p>
                </div>

            ) : (

                <div className="category-grid">

                    {filteredProducts.map(product => (

                        <section
                            className="category-card"
                            key={product._id}
                        >

                            <Link href={`/products/${product._id}`}>

                                {product.product_image?.[0] ? (

                                    <img
                                        src={product.product_image[0]}
                                        alt={product.product_name}
                                        className="category-image"
                                    />

                                ) : (

                                    <div className="category-image-placeholder">
                                        No image
                                    </div>

                                )}

                                <div className="category-card-content">

                                    <h3>{product.product_name}</h3>

                                    <p>
                                        Rs. {product.product_price}
                                    </p>

                                    <p>
                                        Brand: {product.product_brand}
                                    </p>

                                    <p>
                                        Condition: {product.product_condition}
                                    </p>

                                    <p>
                                        Stock: {product.count_in_stock}
                                    </p>

                                    {/* Status is read-only for sellers */}
                                    <span className={
                                        product.product_status === "Active"
                                            ? "status-active"
                                            : "status-inactive"
                                    }>
                                        {product.product_status}
                                    </span>

                                </div>

                            </Link>

                            {/* Seller actions */}
                            <div className="category-actions">

                                <Link
                                    href={`/products/${product._id}/edit`}
                                    className="secondary-button"
                                >
                                    Edit
                                </Link>

                                <DeleteProductButton
                                    productId={product._id}
                                    onDeleted={() =>
                                        handleDelete(product._id)
                                    }
                                />

                            </div>

                        </section>

                    ))}

                </div>

            )}

        </main>
    );
}

// Only approved sellers can access this page
export default function SellerProductsPage() {

    return (
        <RoleGuard
            allowedRoles={[2]}
            requireApprovedSeller
        >
            <SellerProductsList />
        </RoleGuard>
    );
}
