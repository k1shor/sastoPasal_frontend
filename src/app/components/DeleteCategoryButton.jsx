
"use client";

import { deleteCategory } from "../lib/categoryApi";

export default function DeleteCategoryButton({
    categoryId,
    onDelete
}) {

    const handleDelete = async () => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmDelete) return;

        try {
            await deleteCategory(categoryId);

            alert("Category deleted successfully");

            if (onDelete) {
                onDelete(categoryId);
            }

        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <button
            onClick={handleDelete}
            style={{
                background: "#dc2626",
                color: "white",
                border: "none",
                padding: "7px 12px",
                borderRadius: "4px",
                cursor: "pointer"
            }}
        >
            Delete
        </button>
    );
}
