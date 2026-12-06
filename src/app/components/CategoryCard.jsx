
import Link from "next/link";
import DeleteCategoryButton from "./DeleteCategoryButton";

export default function CategoryCard({ category, onDelete }) {
    return (
        <div style={styles.card}>

            {category.category_image ? (
                <img
                    src={category.category_image}
                    alt={category.category_name}
                    style={styles.image}
                />
            ) : (
                <div style={styles.noImage}>
                    No Image
                </div>
            )}

            <div style={styles.content}>

                <h3>{category.category_name}</h3>

                <p>
                    Parent:{" "}
                    {category.parent_category?.category_name || "Main Category"}
                </p>

                <p>
                    Status:{" "}
                    <span style={{
                        color: category.is_active ? "green" : "red"
                    }}>
                        {category.is_active ? "Active" : "Inactive"}
                    </span>
                </p>

                <div style={styles.buttons}>

                    <Link
                        href={`/categories/${category._id}`}
                        style={styles.button}
                    >
                        View
                    </Link>

                    <Link
                        href={`/categories/${category._id}/edit`}
                        style={styles.editButton}
                    >
                        Edit
                    </Link>

                    <DeleteCategoryButton
                        categoryId={category._id}
                        onDelete={onDelete}
                    />

                </div>
            </div>
        </div>
    );
}

const styles = {
    card: {
        border: "1px solid #ddd",
        borderRadius: "8px",
        overflow: "hidden",
        background: "white"
    },
    image: {
        width: "100%",
        height: "160px",
        objectFit: "cover"
    },
    noImage: {
        height: "160px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#eee",
        color: "#666"
    },
    content: {
        padding: "15px"
    },
    buttons: {
        display: "flex",
        gap: "8px",
        flexWrap: "wrap",
        marginTop: "15px"
    },
    button: {
        background: "#2563eb",
        color: "white",
        padding: "7px 12px",
        textDecoration: "none",
        borderRadius: "4px"
    },
    editButton: {
        background: "#16a34a",
        color: "white",
        padding: "7px 12px",
        textDecoration: "none",
        borderRadius: "4px"
    }
};
