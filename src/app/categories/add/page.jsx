
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    addCategory,
    getAllCategories
} from "../../lib/categoryApi";

export default function AddCategoryPage() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [categoryName, setCategoryName] = useState("");
    const [parentCategory, setParentCategory] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await getAllCategories();

                setCategories(
                    data.filter((category) => !category.parent_category)
                );
            } catch (err) {
                setError(err.message);
            }
        };

        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!categoryName.trim()) {
            setError("Please enter category name");
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("category_name", categoryName);
            formData.append("parent_category", parentCategory || "null");
            formData.append("is_active", String(isActive));

            if (image) {
                formData.append("category_image", image);
            }

            await addCategory(formData);

            alert("Category added successfully");

            router.push("/categories");
            router.refresh();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>

            <h1>Add New Category</h1>
            <p>Create a main category or a subcategory.</p>

            {error && <p style={styles.error}>{error}</p>}

            <form onSubmit={handleSubmit} style={styles.form}>

                <label>Category Name</label>

                <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Enter category name"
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

                <label>Category Image</label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                    style={styles.input}
                />

                {image && (
                    <p>Selected: {image.name}</p>
                )}

                <label>Category Status</label>

                <select
                    value={String(isActive)}
                    onChange={(e) => setIsActive(e.target.value === "true")}
                    style={styles.input}
                >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                </select>

                <div style={styles.buttons}>
                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.submit}
                    >
                        {loading ? "Adding..." : "Add Category"}
                    </button>

                    <Link href="/categories" style={styles.cancel}>
                        Cancel
                    </Link>
                </div>

            </form>
        </div>
    );
}

const styles = {
    container: {
        maxWidth: "650px",
        margin: "40px auto",
        padding: "25px",
        background: "white",
        border: "1px solid #ddd",
        borderRadius: "8px"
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
    buttons: {
        display: "flex",
        gap: "12px",
        marginTop: "15px"
    },
    submit: {
        background: "#16a34a",
        color: "white",
        border: "none",
        padding: "11px 18px",
        borderRadius: "5px",
        cursor: "pointer"
    },
    cancel: {
        background: "#ddd",
        color: "#222",
        padding: "11px 18px",
        borderRadius: "5px",
        textDecoration: "none"
    },
    error: {
        color: "red"
    }
};
