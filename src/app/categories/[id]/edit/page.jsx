
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import RoleGuard from "../../../components/RoleGuard";
import {
    getAllCategories,
    getCategoryDetails,
    updateCategory
} from "../../../lib/categoryApi";

const ADMIN_ROLES = [1];

function EditCategoryForm() {
    const { id } = useParams();
    const router = useRouter();

    const [categoryName, setCategoryName] = useState("");
    const [parentCategory, setParentCategory] = useState("");
    const [isActive, setIsActive] = useState("true");
    const [categories, setCategories] = useState([]);
    const [image, setImage] = useState(null);
    const [currentImage, setCurrentImage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                const [details, allCategories] = await Promise.all([
                    getCategoryDetails(id),
                    getAllCategories()
                ]);

                const category = details.category;
                const parent = category.parent_category;

                setCategoryName(category.category_name || "");
                setParentCategory(
                    parent
                        ? (typeof parent === "object" ? parent._id : parent)
                        : ""
                );
                setIsActive(String(category.is_active));
                setCurrentImage(category.category_image || "");

                setCategories(
                    allCategories.filter(item =>
                        !item.parent_category && item._id !== id
                    )
                );
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (id) loadData();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const formData = new FormData();

            formData.append("category_name", categoryName.trim());
            formData.append("parent_category", parentCategory || "null");
            formData.append("is_active", isActive);

            if (image) {
                formData.append("category_image", image);
            }

            await updateCategory(id, formData);

            router.push(`/categories/${id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <p>Loading category...</p>;

    return (
        <main className="management-page">
            <div className="form-card">
                <h1>Edit Category</h1>
                <p>Update category information.</p>

                {error && <p className="error-message">{error}</p>}

                {currentImage && (
                    <img
                        src={currentImage}
                        alt="Current category"
                        className="edit-preview"
                    />
                )}

                <form onSubmit={handleSubmit} className="management-form">
                    <label>Category Name</label>
                    <input
                        value={categoryName}
                        onChange={e => setCategoryName(e.target.value)}
                        required
                    />

                    <label>Parent Category</label>
                    <select
                        value={parentCategory}
                        onChange={e => setParentCategory(e.target.value)}
                    >
                        <option value="">None — Main Category</option>
                        {categories.map(item => (
                            <option key={item._id} value={item._id}>
                                {item.category_name}
                            </option>
                        ))}
                    </select>

                    <label>Replace Category Image</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={e => setImage(e.target.files?.[0] || null)}
                    />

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
                            className="primary-button"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                        <Link
                            href={`/categories/${id}`}
                            className="secondary-button"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function EditCategoryPage() {
    return (
        <RoleGuard allowedRoles={ADMIN_ROLES}>
            <EditCategoryForm />
        </RoleGuard>
    );
}
