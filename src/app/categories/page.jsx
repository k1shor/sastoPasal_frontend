
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    getAllCategories,
    deleteCategory
} from "../lib/categoryApi";
import { getCurrentUser } from "../lib/auth";

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCategories = async () => {
        try {
            setLoading(true);

            const data = await getAllCategories();

            setCategories(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const user = getCurrentUser();
        setRole(user ? Number(user.role) : null);
        loadCategories();
    }, []);

    const isAdmin = role === 1;

    const handleDelete = async (category) => {
        if (
            !window.confirm(
                `Delete "${category.category_name}"?`
            )
        ) return;

        try {
            await deleteCategory(category._id);

            setCategories(previous =>
                previous.filter(
                    item => item._id !== category._id
                )
            );
        } catch (err) {
            setError(err.message);
        }
    };

    const parentCategories = categories.filter(
        category => !category.parent_category
    );

    const getChildren = (parentId) =>
        categories.filter(category => {
            const parent = category.parent_category;

            return (
                parent &&
                (typeof parent === "object"
                    ? parent._id
                    : parent) === parentId
            );
        });

    if (loading) {
        return (
            <main className="management-page">
                Loading categories...
            </main>
        );
    }

    return (
        <main className="management-page">

            {/* Page Header */}
            <div className="management-header">
                <div>
                    <h1>Product Categories</h1>
                    <p>
                        Explore categories and subcategories
                        available at Sasto Pasal.
                    </p>
                </div>

                {isAdmin && (
                    <Link
                        href="/categories/add"
                        className="primary-button"
                    >
                        + Add Category
                    </Link>
                )}
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Category Summary */}
            <div className="category-summary">
                <div className="summary-card">
                    <strong>{categories.length}</strong>
                    <span>Total Categories</span>
                </div>

                <div className="summary-card">
                    <strong>{parentCategories.length}</strong>
                    <span>Main Categories</span>
                </div>

                <div className="summary-card">
                    <strong>
                        {categories.length - parentCategories.length}
                    </strong>
                    <span>Subcategories</span>
                </div>
            </div>

            {/* Category Listing */}
            {parentCategories.length === 0 ? (
                <div className="empty-state">
                    <h3>No categories available</h3>
                    <p>
                        Categories will appear here once
                        they have been added.
                    </p>
                </div>
            ) : (
                <div className="category-grid">

                    {parentCategories.map(category => {
                        const children = getChildren(category._id);

                        return (
                            <section
                                className="category-card"
                                key={category._id}
                            >

                                {/* Main Category */}
                                <Link href={`/categories/${category._id}`}>
                                    {category.category_image ? (
                                        <img
                                            src={category.category_image}
                                            alt={category.category_name}
                                            className="category-image"
                                        />
                                    ) : (
                                        <div className="category-image-placeholder">
                                            No image
                                        </div>
                                    )}

                                    <div className="category-card-content">
                                        <h3>
                                            {category.category_name}
                                        </h3>

                                        <p>
                                            {children.length} subcategories
                                        </p>

                                        <span
                                            className={
                                                category.is_active
                                                    ? "status-active"
                                                    : "status-inactive"
                                            }
                                        >
                                            {category.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </div>
                                </Link>

                                {/* Main Category Actions */}
                                {isAdmin && (
                                    <div className="category-actions">
                                        <Link
                                            href={`/categories/${category._id}/edit`}
                                            className="secondary-button"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            type="button"
                                            className="danger-button"
                                            onClick={() =>
                                                handleDelete(category)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                )}

                                {/* Subcategories */}
                                {children.length > 0 && (
                                    <div className="subcategory-list">
                                        <strong>Subcategories</strong>

                                        {children.map(child => (
                                            <div
                                                className="subcategory-item"
                                                key={child._id}
                                            >
                                                <Link
                                                    href={`/categories/${child._id}`}
                                                >
                                                    {child.category_name}
                                                </Link>

                                                {/* Subcategory Actions */}
                                                {isAdmin && (
                                                    <div className="subcategory-actions">
                                                        <Link
                                                            href={`/categories/${child._id}/edit`}
                                                            className="secondary-button"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            className="danger-button"
                                                            onClick={() =>
                                                                handleDelete(child)
                                                            }
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                            </section>
                        );
                    })}

                </div>
            )}
        </main>
    );
}
