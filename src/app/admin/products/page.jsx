
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import RoleGuard from "@/app/components/RoleGuard";
import DeleteProductButton from "@/app/components/DeleteProductButton";

import {
    getAllProducts,
    updateProduct
} from "@/app/lib/productApi";

import { getAllCategories } from "@/app/lib/categoryApi";

function AdminProductsList() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingProductId, setUpdatingProductId] = useState(null);

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCondition, setSelectedCondition] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");

    // Load all products and categories
    useEffect(() => {

        let isMounted = true;

        async function loadProducts() {

            try {
                const [productData, categoryData] = await Promise.all([
                    getAllProducts(),
                    getAllCategories()
                ]);

                if (isMounted) {
                    setProducts(
                        Array.isArray(productData) ? productData : []
                    );

                    setCategories(
                        Array.isArray(categoryData) ? categoryData : []
                    );

                    setError("");
                }

            } catch (err) {

                if (isMounted) {
                    setError(err.message || "Failed to load products.");
                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            isMounted = false;
        };

    }, []);

    // Remove deleted product from listing
    const handleDelete = (productId) => {

        setProducts(previous =>
            previous.filter(product => product._id !== productId)
        );

    };

    // Update product status
    const handleStatusChange = async (productId, newStatus) => {

        try {
            setError("");
            setUpdatingProductId(productId);

            const formData = new FormData();
            formData.append("product_status", newStatus);

            await updateProduct(productId, formData);

            setProducts(previous =>
                previous.map(product =>
                    product._id === productId
                        ? { ...product, product_status: newStatus }
                        : product
                )
            );

        } catch (err) {

            setError(err.message || "Failed to update product status.");

        } finally {

            setUpdatingProductId(null);
        }
    };

    // Count new and used products
    const newProducts = products.filter(
        product => product.product_condition === "New"
    );

    const usedProducts = products.filter(
        product => product.product_condition === "Used"
    );

    // Filter products based on search and selected filters
    const filteredProducts = products.filter(product => {

        const search = searchTerm.trim().toLowerCase();

        const matchesSearch =
            product.product_name?.toLowerCase().includes(search) ||
            product.product_brand?.toLowerCase().includes(search);

        // Get parent category ID
        const categoryId =
            product.category?._id || product.category;

        // Get subcategory ID
        const subCategoryId =
            product.subCategory?._id || product.subCategory;

        // Match parent category or subcategory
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
                Loading products...
            </main>
        );
    }

    return (

        <main className="management-page">

            {/* Page heading */}
            <div className="management-header">

                <div>
                    <h1>Manage Products</h1>

                    <p>
                        View and manage all products available at Sasto Pasal.
                    </p>
                </div>

                {/* Add Product button */}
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

            {/* Product search and filters */}
            <div className="product-filters">

                <input
                    type="text"
                    placeholder="Search by product name or brand..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    <option value="">All Categories</option>

                    {categories.map(category => (
                        <option
                            key={category._id}
                            value={category._id}
                        >
                            {category.category_name}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedCondition}
                    onChange={(e) => setSelectedCondition(e.target.value)}
                >
                    <option value="">All Conditions</option>
                    <option value="New">New</option>
                    <option value="Used">Used</option>
                </select>

                <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>

                <button
                    type="button"
                    onClick={clearFilters}
                >
                    Clear Filters
                </button>

            </div>

            {/* Product listing */}
            {products.length === 0 ? (

                <div className="empty-state">
                    <h3>No products available</h3>

                    <p>
                        Products will appear here once they have been added.
                    </p>
                </div>

            ) : filteredProducts.length === 0 ? (

                <div className="empty-state">
                    <h3>No matching products found</h3>

                    <p>
                        Try changing your search or filters.
                    </p>

                    <button
                        type="button"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </div>

            ) : (

                <>
                    <p>
                        Showing {filteredProducts.length} of {products.length} products
                    </p>

                    <div className="category-grid">

                        {filteredProducts.map(product => (

                            <section
                                className="category-card"
                                key={product._id}
                            >

                                {/* Product details */}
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

                                        <span className={
                                            product.product_status === "Active"
                                                ? "status-active"
                                                : "status-inactive"
                                        }>
                                            {product.product_status}
                                        </span>

                                    </div>

                                </Link>

                                {/* Admin product actions */}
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

                                {/* Admin status management */}
                                <div className="product-status-management">

                                    <label>
                                        Product Status
                                    </label>

                                    <select
                                        className="product-status-select"
                                        value={product.product_status}
                                        disabled={
                                            updatingProductId === product._id
                                        }
                                        onChange={(e) =>
                                            handleStatusChange(
                                                product._id,
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="Active">
                                            Active
                                        </option>

                                        <option value="Inactive">
                                            Inactive
                                        </option>

                                    </select>

                                    {updatingProductId === product._id && (
                                        <small>
                                            Updating status...
                                        </small>
                                    )}

                                </div>

                            </section>

                        ))}

                    </div>
                </>
            )}

        </main>
    );
}

// Only Admin can manage all products
export default function AdminProductsPage() {

    return (
        <RoleGuard allowedRoles={[1]}>
            <AdminProductsList />
        </RoleGuard>
    );
}
