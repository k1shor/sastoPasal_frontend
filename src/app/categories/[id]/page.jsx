
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getCategoryDetails } from "../../lib/categoryApi";
import { getCurrentUser } from "../../lib/auth";

export default function CategoryDetailsPage() {
    const { id } = useParams();

    const [category, setCategory] = useState(null);
    const [children, setChildren] = useState([]);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const user = getCurrentUser();
        setRole(user ? Number(user.role) : null);

        const loadDetails = async () => {
            try {
                const data = await getCategoryDetails(id);
                setCategory(data.category);
                setChildren(data.children || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (id) loadDetails();
    }, [id]);

    if (loading) {
        return <main className="management-page">Loading category...</main>;
    }

    if (error || !category) {
        return (
            <main className="management-page">
                <p className="error-message">{error || "Category not found."}</p>
                <Link href="/categories" className="secondary-button">
                    Back to Categories
                </Link>
            </main>
        );
    }

    const parent = category.parent_category;
    const isAdmin = role === 1;

    return (
        <main className="management-page">
            <Link href="/categories" className="back-link">
                ← Back to Categories
            </Link>

            <section className="detail-card">
                {category.category_image ? (
                    <img
                        src={category.category_image}
                        alt={category.category_name}
                        className="detail-image"
                    />
                ) : (
                    <div className="detail-image-placeholder">
                        No category image
                    </div>
                )}

                <div className="detail-content">
                    <span className={
                        category.is_active
                            ? "status-active"
                            : "status-inactive"
                    }>
                        {category.is_active ? "Active" : "Inactive"}
                    </span>

                    <h1>{category.category_name}</h1>

                    <p>
                        Parent Category:{" "}
                        {parent?.category_name || "Main Category"}
                    </p>

                    <p>
                        Created:{" "}
                        {category.createdAt
                            ? new Date(category.createdAt).toLocaleDateString()
                            : "Not available"}
                    </p>

                    {isAdmin && (
                        <Link
                            href={`/categories/${category._id}/edit`}
                            className="primary-button"
                        >
                            Edit Category
                        </Link>
                    )}
                </div>
            </section>

            <section className="subcategory-section">
                <h2>Subcategories</h2>

                {children.length === 0 ? (
                    <p>No subcategories available.</p>
                ) : (
                    <div className="subcategory-grid">
                        {children.map(child => (
                            <Link
                                key={child._id}
                                href={`/categories/${child._id}`}
                                className="subcategory-card"
                            >
                                <h3>{child.category_name}</h3>
                                <span>
                                    {child.is_active ? "Active" : "Inactive"}
                                </span>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
