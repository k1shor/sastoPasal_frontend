
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getCategoryDetails } from "../../lib/categoryApi";

export default function CategoryDetailsPage() {
    const { id } = useParams();

    const [category, setCategory] = useState(null);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await getCategoryDetails(id);

                setCategory(data.category);
                setChildren(data.children);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchDetails();
    }, [id]);

    if (loading) {
        return <p style={{ padding: "30px" }}>Loading...</p>;
    }

    if (error || !category) {
        return (
            <div style={{ padding: "30px" }}>
                <p style={{ color: "red" }}>
                    {error || "Category not found"}
                </p>
                <Link href="/categories">Back to Categories</Link>
            </div>
        );
    }

    return (
        <div style={styles.container}>

            <Link href="/categories" style={styles.back}>
                ← Back to Categories
            </Link>

            <h1>Category Details</h1>

            <div style={styles.card}>

                {category.category_image && (
                    <img
                        src={category.category_image}
                        alt={category.category_name}
                        style={styles.image}
                    />
                )}

                <h2>{category.category_name}</h2>

                <p>
                    <strong>Category ID:</strong> {category._id}
                </p>

                <p>
                    <strong>Parent Category:</strong>{" "}
                    {category.parent_category?.category_name || "Main Category"}
                </p>

                <p>
                    <strong>Status:</strong>{" "}
                    {category.is_active ? "Active" : "Inactive"}
                </p>

                <p>
                    <strong>Created:</strong>{" "}
                    {new Date(category.createdAt).toLocaleDateString()}
                </p>

                <Link
                    href={`/categories/${category._id}/edit`}
                    style={styles.edit}
                >
                    Edit Category
                </Link>

            </div>

            <h2>Subcategories ({children.length})</h2>

            {children.length === 0 ? (
                <p>No subcategories available.</p>
            ) : (
                <div style={styles.grid}>
                    {children.map((child) => (
                        <div key={child._id} style={styles.childCard}>

                            <h3>{child.category_name}</h3>

                            <p>
                                Status: {child.is_active ? "Active" : "Inactive"}
                            </p>

                            <Link href={`/categories/${child._id}`}>
                                View Details
                            </Link>

                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}

const styles = {
    container: {
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "25px"
    },
    back: {
        color: "#2563eb",
        textDecoration: "none"
    },
    card: {
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        margin: "20px 0"
    },
    image: {
        width: "200px",
        height: "160px",
        objectFit: "cover",
        borderRadius: "8px"
    },
    edit: {
        display: "inline-block",
        background: "#16a34a",
        color: "white",
        padding: "9px 15px",
        borderRadius: "5px",
        textDecoration: "none",
        marginTop: "10px"
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "15px"
    },
    childCard: {
        padding: "15px",
        border: "1px solid #ddd",
        borderRadius: "8px"
    }
};
