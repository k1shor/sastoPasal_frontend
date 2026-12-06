
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
    getCategoryDetails,
    getAllCategories,
    updateCategory
} from "../../../lib/categoryApi";

export default function EditCategoryPage() {
    const { id } = useParams();
    const router = useRouter();

    const [categoryName, setCategoryName] = useState("");
    const [parentCategory, setParentCategory] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [currentImage, setCurrentImage] = useState("");
    const [image, setImage] = useState(null);

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [categoryData, allCategories] = await Promise.all([
                    getCategoryDetails(id),
                    getAllCategories()
                ]);

                const category = categoryData.category;

                setCategoryName(category.category_name);
                setParentCategory(
                    category.parent_category?._id || ""
                );
                setIsActive(category.is_active);
                setCurrentImage(category.category_image);

                // Exclude current category and its children
                const childIds = categoryData.children.map(
                    (child) => child._id
                );

                setCategories(
                    allCategories.filter(
                        (item) =>
                            !item.parent_category &&
                            item._id !== id &&
                            !childIds.includes(item._id)
                    )
                );

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchData();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!categoryName.trim()) {
            setError("Category name is required");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("category_name", categoryName);
            formData.append("parent_category", parentCategory || "null");
            formData.append("is_active", String(isActive));

            if (image) {
                formData.append("category_image", image);
            }

            await updateCategory(id, formData);

            alert("Category updated successfully");

            router.push(`/categories/${id}`);
            router.refresh();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p style={{ padding: "30px" }}>Loading category...</p>;
    }

    if (error && !categoryName) {
        return <p style={{ padding: "30px", color: "red" }}>{error}</p>;
    }

    return (
        <div style={styles.container}>

            <Link href={`/categories/${id}`} style={styles.back}>
                ← Back to Details
            </Link>

            <h1>Edit Category</h1>

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            <form onSubmit={handleSubmit} style={styles.form}>

                <label>Category Name</label>

                <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    required
                    style={styles.input}
                />

                <label>Parent Category</label>

                <select
                    value={parentCategory}
                    onChange={(e) => setParentCategory(e.target.value)}
                    style={styles.input}
                >
                    <option value="">None (Main Category)</option>

                    {categories.map((category) => (
                        <option
                            key={category._id}
                            value={category._id}
                        >
                            {category.category_name}
                        </option>
                    ))}
                </select>

                <label>Current Image</label>

                {currentImage ? (
                    <img
                        src={currentImage}
                        alt="Current category"
                        style={styles.image}
                    />
                ) : (
                    <p>No image uploaded</p>
                )}

                <label>Change Image</label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                    style={styles.input}
                />

                {image && <p>New image: {image.name}</p>}

                <label>Category Status</label>

                <select
                    value={String(isActive)}
                    onChange={(e) => setIsActive(e.target.value === "true")}
                    style={styles.input}
                >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                </select>

                <button
                    type="submit"
                    disabled={saving}
                    style={styles.submit}
                >
                    {saving ? "Updating..." : "Update Category"}
                </button>

            </form>
        </div>
    );
}

const styles = {
    container: {
        maxWidth: "650px",
        margin: "40px auto",
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        background: "white"
    },
    back: {
        color: "#2563eb",
        textDecoration: "none"
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        marginTop: "25px"
    },
    input: {
        padding: "11px",
        border: "1px solid #ccc",
        borderRadius: "5px"
    },
    image: {
        width: "180px",
        height: "140px",
        objectFit: "cover",
        borderRadius: "6px"
    },
    submit: {
        background: "#16a34a",
        color: "white",
        border: "none",
        padding: "12px",
        borderRadius: "5px",
        cursor: "pointer"
    }
};
