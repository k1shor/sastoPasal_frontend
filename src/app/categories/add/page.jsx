
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import RoleGuard from "../../components/RoleGuard";
import { getAllCategories, addCategory } from "../../lib/categoryApi";

const ADMIN_ROLES = [1];

function AddCategoryForm() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [categoryName, setCategoryName] = useState("");
    const [parentCategory, setParentCategory] = useState("");
    const [isActive, setIsActive] = useState("true");
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        getAllCategories()
            .then(data => {
                setCategories(
                    data.filter(category => !category.parent_category)
                );
            })
            .catch(err => setError(err.message));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            const formData = new FormData();
            formData.append("category_name", categoryName.trim());
            formData.append("parent_category", parentCategory || "null");
            formData.append("is_active", isActive);

            if (image) {
                formData.append("category_image", image);
            }

            await addCategory(formData);

            router.push("/categories");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="management-page">
            <div className="form-card">
                <h1>Add Category</h1>
                <p>Create a main category or a subcategory.</p>

                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleSubmit} className="management-form">
                    <label>Category Name</label>
                    <input
                        value={categoryName}
                        onChange={e => setCategoryName(e.target.value)}
                        placeholder="e.g. Electronics"
                        required
                    />

                    <label>Parent Category</label>
                    <select
                        value={parentCategory}
                        onChange={e => setParentCategory(e.target.value)}
                    >
                        <option value="">None — Main Category</option>
                        {categories.map(category => (
                            <option key={category._id} value={category._id}>
                                {category.category_name}
                            </option>
                        ))}
                    </select>

                    <label>Category Image</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={e => setImage(e.target.files?.[0] || null)}
                    />

                    {image && (
                        <p className="helper-text">
                            Selected image: {image.name}
                        </p>
                    )}

                    <label>Category Status</label>
                    <select
                        value={isActive}
                        onChange={e => setIsActive(e.target.value)}
                    >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            {loading ? "Adding..." : "Add Category"}
                        </button>

                        <Link href="/categories" className="secondary-button">
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function AddCategoryPage() {
    return (
        <RoleGuard allowedRoles={ADMIN_ROLES}>
            <AddCategoryForm />
        </RoleGuard>
    );
}
