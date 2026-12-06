
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "./components/Navbar";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL

export default function Home() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setSearch(params.get("search") || "");

        const fetchProducts = async () => {
            try {
                const response = await fetch(`${API_URL}/product`);

                if (!response.ok) {
                    throw new Error("Unable to load products");
                }

                const data = await response.json();

                // Randomize product order
                const randomProducts = [...data].sort(
                    () => Math.random() - 0.5
                );

                setProducts(randomProducts);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const filteredProducts = products.filter((product) =>
        product.product_name
            ?.toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div style={styles.container}>
            <Navbar />

            <main style={styles.main}>

                <section style={styles.intro}>
                    <h1>Welcome to Sasto Pasal</h1>

                    <p>
                        Your marketplace for new and used products.
                        Discover products at affordable prices.
                    </p>

                    <Link href="/categories">
                        Explore Categories
                    </Link>
                </section>

                <section style={styles.productSection}>
                    <h2>
                        {search
                            ? `Search Results: ${search}`
                            : "Explore Products"}
                    </h2>

                    {loading && <p>Loading products...</p>}

                    {error && (
                        <p style={{ color: "red" }}>
                            {error}
                        </p>
                    )}

                    {!loading &&
                        !error &&
                        filteredProducts.length === 0 && (
                            <p>No products found.</p>
                        )}

                    <div style={styles.grid}>
                        {filteredProducts.map((product) => (
                            <Link
                                href={`/products/${product._id}`}
                                key={product._id}
                                style={styles.card}
                            >
                                {product.product_image?.[0] ? (
                                    <img
                                        src={product.product_image[0]}
                                        alt={product.product_name}
                                        style={styles.image}
                                    />
                                ) : (
                                    <div style={styles.noImage}>
                                        No Image
                                    </div>
                                )}

                                <h3>{product.product_name}</h3>

                                <p>
                                    Rs. {product.product_price}
                                </p>

                                <p>
                                    Condition: {product.product_condition}
                                </p>

                                <p>
                                    Available stock: {product.count_in_stock}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>

            </main>
        </div>
    );
}

const styles = {
    container: {
        minHeight: "100vh",
        background: "#fff",
        color: "#222"
    },
    main: {
        maxWidth: "1200px",
        margin: "auto",
        padding: "25px"
    },
    intro: {
        padding: "25px 0",
        borderBottom: "1px solid #ddd"
    },
    productSection: {
        marginTop: "30px"
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "20px",
        marginTop: "20px"
    },
    card: {
        border: "1px solid #ccc",
        padding: "12px",
        color: "#222",
        textDecoration: "none"
    },
    image: {
        width: "100%",
        height: "160px",
        objectFit: "contain"
    },
    noImage: {
        height: "160px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f5f5",
        border: "1px solid #ddd"
    }
};
