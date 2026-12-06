
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CategoryCard from "../components/CategoryCard";
import { getAllCategories } from "../lib/categoryApi";

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await getAllCategories();
            setCategories(data);
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleDelete = (id) => {
        setCategories((previous) =>
            previous.filter((category) => category._id !== id)
        );
    };

    const parentCategories = categories.filter(
        (category) => !category.parent_category
    );

    const subCategories = categories.filter(
        (category) => category.parent_category
    );

    if (loading) {
        return <p style={{ padding: "30px" }}>Loading categories...</p>;
    }

    return (
        <div style={styles.container}>

            <div style={styles.header}>
                <div>
                    <h1>Category Management</h1>
                    <p>Manage your Sasto Pasal product categories.</p>
                </div>

                <Link href="/categories/add" style={styles.addButton}>
                    + Add Category
                </Link>
            </div>

            {error && (
                <p style={styles.error}>{error}</p>
            )}

            <div style={styles.summary}>
                <div style={styles.summaryCard}>
                    <h2>{categories.length}</h2>
                    <p>Total Categories</p>
                </div>

                <div style={styles.summaryCard}>
                    <h2>{parentCategories.length}</h2>
                    <p>Main Categories</p>
                </div>

                <div style={styles.summaryCard}>
                    <h2>{subCategories.length}</h2>
                    <p>Subcategories</p>
                </div>
            </div>

            <h2>All Categories</h2>

            {categories.length === 0 ? (
                <p>No categories found. Add your first category.</p>
            ) : (
                <div style={styles.grid}>
                    {categories.map((category) => (
                        <CategoryCard
                            key={category._id}
                            category={category}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

        </div>
    );
}

const styles = {
    container: {
        padding: "30px",
        maxWidth: "1200px",
        margin: "auto"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "25px"
    },
    addButton: {
        background: "#16a34a",
        color: "white",
        padding: "10px 18px",
        borderRadius: "5px",
        textDecoration: "none"
    },
    summary: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: "15px",
        marginBottom: "30px"
    },
    summaryCard: {
        padding: "18px",
        background: "#f3f4f6",
        borderRadius: "8px"
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: "20px"
    },
    error: {
        color: "red"
    }
};
