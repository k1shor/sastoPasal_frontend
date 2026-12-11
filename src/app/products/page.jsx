
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "../components/ProductCard";

import { getActiveProducts } from "@/app/lib/productApi";
import { getAllCategories } from "@/app/lib/categoryApi";

export default function ProductsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const urlSearch = searchParams.get("search") || "";

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [keyword, setKeyword] = useState(urlSearch);
    const [appliedKeyword, setAppliedKeyword] = useState(
        urlSearch.trim().toLowerCase()
    );

    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCondition, setSelectedCondition] = useState("");

    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [appliedMinPrice, setAppliedMinPrice] = useState(null);
    const [appliedMaxPrice, setAppliedMaxPrice] = useState(null);

    const [sortBy, setSortBy] = useState("");

    // Fetch active products and categories
    useEffect(() => {
        let isMounted = true;

        async function fetchProducts() {
            try {
                const [productData, categoryData] = await Promise.all([
                    getActiveProducts(),
                    getAllCategories()
                ]);

                if (isMounted) {
                    setProducts(
                        Array.isArray(productData) ? productData : []
                    );

                    setCategories(
                        Array.isArray(categoryData) ? categoryData : []
                    );

                    setError("");
                }
            } catch (error) {
                if (isMounted) {
                    setError(error.message || "Failed to load products.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    // Apply searches received from the navigation bar
    useEffect(() => {
        const searchTerm = urlSearch.trim();

        setKeyword(searchTerm);
        setAppliedKeyword(searchTerm.toLowerCase());
    }, [urlSearch]);

    // Search products
    function handleSearch(event) {
        event?.preventDefault();

        const searchTerm = keyword.trim();

        setAppliedKeyword(searchTerm.toLowerCase());

        if (searchTerm) {
            router.replace(
                `/products?search=${encodeURIComponent(searchTerm)}`
            );
        } else {
            router.replace("/products");
        }
    }

    // Filter by price
    function handleFilter() {
        if (
            minPrice === "" ||
            maxPrice === "" ||
            Number(minPrice) < 0 ||
            Number(maxPrice) < 0 ||
            Number(minPrice) > Number(maxPrice)
        ) {
            setError("Please enter a valid minimum and maximum price.");
            return;
        }

        setError("");
        setAppliedMinPrice(Number(minPrice));
        setAppliedMaxPrice(Number(maxPrice));
    }

    // Clear all searches and filters
    function handleGetAllProducts() {
        setKeyword("");
        setAppliedKeyword("");

        setSelectedCategory("");
        setSelectedCondition("");

        setMinPrice("");
        setMaxPrice("");

        setAppliedMinPrice(null);
        setAppliedMaxPrice(null);

        setSortBy("");
        setError("");

        router.replace("/products");
    }

    // Apply all filters
    const filteredProducts = products.filter((product) => {
        const productName =
            product.product_name?.toLowerCase() || "";

        const productBrand =
            product.product_brand?.toLowerCase() || "";

        const matchesSearch =
            !appliedKeyword ||
            productName.includes(appliedKeyword) ||
            productBrand.includes(appliedKeyword);

        const categoryId =
            product.category?._id || product.category;

        const subCategoryId =
            product.subCategory?._id || product.subCategory;

        const matchesCategory =
            !selectedCategory ||
            String(categoryId) === String(selectedCategory) ||
            String(subCategoryId) === String(selectedCategory);

        const matchesCondition =
            !selectedCondition ||
            product.product_condition === selectedCondition;

        const price = Number(product.product_price);

        const matchesPrice =
            appliedMinPrice === null ||
            (
                price >= appliedMinPrice &&
                price <= appliedMaxPrice
            );

        return (
            matchesSearch &&
            matchesCategory &&
            matchesCondition &&
            matchesPrice
        );
    });

    // Sort filtered products
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === "price-low") {
            return Number(a.product_price) - Number(b.product_price);
        }

        if (sortBy === "price-high") {
            return Number(b.product_price) - Number(a.product_price);
        }

        if (sortBy === "newest") {
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        return 0;
    });

    return (
        <main className="product-browse-page">

            <header className="product-browse-header">
                <h1>Browse Products</h1>
                <p>
                    Explore new and used products available at Sasto Pasal.
                </p>
            </header>

            {error && (
                <p className="product-browse-error">{error}</p>
            )}

            <section className="product-browse-filters">

                <div className="product-filter-group">
                    <h2>Search Products</h2>

                    <form
                        className="product-filter-controls"
                        onSubmit={handleSearch}
                    >
                        <input
                            type="text"
                            placeholder="Search by product name or brand"
                            value={keyword}
                            onChange={(event) =>
                                setKeyword(event.target.value)
                            }
                            className="product-filter-input"
                        />

                        <button
                            type="submit"
                            className="primary-button product-filter-button"
                            disabled={loading}
                        >
                            Search
                        </button>
                    </form>
                </div>

                <div className="product-filter-group">
                    <h2>Filter by Category</h2>

                    <select
                        value={selectedCategory}
                        onChange={(event) =>
                            setSelectedCategory(event.target.value)
                        }
                        className="product-filter-select"
                    >
                        <option value="">All Categories</option>

                        {categories.map((category) => (
                            <option
                                key={category._id}
                                value={category._id}
                            >
                                {category.category_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="product-filter-group">
                    <h2>Filter by Condition</h2>

                    <select
                        value={selectedCondition}
                        onChange={(event) =>
                            setSelectedCondition(event.target.value)
                        }
                        className="product-filter-select"
                    >
                        <option value="">All Conditions</option>
                        <option value="New">New</option>
                        <option value="Used">Used</option>
                    </select>
                </div>

                <div className="product-filter-group">
                    <h2>Filter by Price</h2>

                    <div className="product-filter-controls">
                        <input
                            type="number"
                            placeholder="Minimum Price"
                            value={minPrice}
                            onChange={(event) =>
                                setMinPrice(event.target.value)
                            }
                            min="0"
                            className="product-filter-input"
                        />

                        <input
                            type="number"
                            placeholder="Maximum Price"
                            value={maxPrice}
                            onChange={(event) =>
                                setMaxPrice(event.target.value)
                            }
                            min="0"
                            className="product-filter-input"
                        />

                        <button
                            type="button"
                            onClick={handleFilter}
                            className="primary-button product-filter-button"
                            disabled={loading}
                        >
                            Filter
                        </button>
                    </div>
                </div>

                <div className="product-filter-group">
                    <h2>Sort Products</h2>

                    <div className="product-filter-controls">
                        <select
                            value={sortBy}
                            onChange={(event) =>
                                setSortBy(event.target.value)
                            }
                            className="product-filter-select"
                        >
                            <option value="">Default</option>
                            <option value="price-low">
                                Price: Low to High
                            </option>
                            <option value="price-high">
                                Price: High to Low
                            </option>
                            <option value="newest">
                                Newest First
                            </option>
                        </select>

                        <button
                            type="button"
                            onClick={handleGetAllProducts}
                            className="secondary-button"
                            disabled={loading}
                        >
                            Show All Products
                        </button>
                    </div>
                </div>

                {loading && (
                    <p className="product-browse-loading">
                        Loading products...
                    </p>
                )}

            </section>

            <section className="product-browse-list">
                <h2>
                    {appliedKeyword
                        ? `Search Results for "${keyword}"`
                        : "All Products"}
                </h2>

                {!loading && !error && sortedProducts.length === 0 ? (
                    <div className="product-browse-empty">
                        <h3>No products found</h3>
                        <p>Try changing your search or filters.</p>
                    </div>
                ) : (
                    <>
                        {!loading && (
                            <p>Showing {sortedProducts.length} products</p>
                        )}

                        <div className="category-grid">
                            {sortedProducts.map((product) => (
                                <ProductCard
                                    key={product._id}
                                    product={product}
                                />
                            ))}
                        </div>
                    </>
                )}
            </section>

        </main>
    );
}
