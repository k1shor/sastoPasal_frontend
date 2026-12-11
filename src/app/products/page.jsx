
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import { getActiveProducts } from "@/app/lib/productApi";
import { getAllCategories } from "@/app/lib/categoryApi";
import { getCurrentUser, getAuthToken } from "@/app/lib/auth";
import { addToCart } from "@/app/lib/cartApi";

export default function ProductsPage() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Customer cart states
    const [isCustomer, setIsCustomer] = useState(false);
    const [addingProductId, setAddingProductId] = useState(null);
    const [cartMessages, setCartMessages] = useState({});
    const [cartErrors, setCartErrors] = useState({});

    // Search and filter states
    const [keyword, setKeyword] = useState("");
    const [appliedKeyword, setAppliedKeyword] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCondition, setSelectedCondition] = useState("");

    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [appliedMinPrice, setAppliedMinPrice] = useState(null);
    const [appliedMaxPrice, setAppliedMaxPrice] = useState(null);

    const [sortBy, setSortBy] = useState("");

    // Check whether the logged-in user is a customer
    useEffect(() => {
        const user = getCurrentUser();
        const token = getAuthToken();

        setIsCustomer(
            Boolean(user && token && Number(user.role) === 0)
        );
    }, []);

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

    // Add product to customer cart
    async function handleAddToCart(productId) {

        try {

            setAddingProductId(productId);

            setCartMessages(prev => ({
                ...prev,
                [productId]: ""
            }));

            setCartErrors(prev => ({
                ...prev,
                [productId]: ""
            }));

            const data = await addToCart(productId, 1);

            setCartMessages(prev => ({
                ...prev,
                [productId]:
                    data.message || "Product added to cart successfully!"
            }));

        } catch (error) {

            setCartErrors(prev => ({
                ...prev,
                [productId]: error.message
            }));

        } finally {

            setAddingProductId(null);

        }
    }

    // Handle product search
    function handleSearch() {
        setAppliedKeyword(keyword.trim().toLowerCase());
    }

    // Handle price filtering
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

    // Clear all search and filters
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
    }

    // Filter products
    const filteredProducts = products.filter(product => {

        const productName =
            product.product_name?.toLowerCase() || "";

        const productBrand =
            product.product_brand?.toLowerCase() || "";

        const matchesSearch =
            !appliedKeyword ||
            productName.includes(appliedKeyword) ||
            productBrand.includes(appliedKeyword);

        // Get parent category ID
        const categoryId =
            product.category?._id || product.category;

        // Get subcategory ID
        const subCategoryId =
            product.subCategory?._id || product.subCategory;

        // Match either parent category or subcategory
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

            {/* Page heading */}
            <header className="product-browse-header">

                <h1>Browse Products</h1>

                <p>
                    Explore new and used products available at Sasto Pasal.
                </p>

            </header>

            {/* Error message */}
            {error && (
                <p className="product-browse-error">
                    {error}
                </p>
            )}

            {/* Search and filter section */}
            <section className="product-browse-filters">

                {/* Search products */}
                <div className="product-filter-group">

                    <h2>Search Products</h2>

                    <div className="product-filter-controls">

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
                            type="button"
                            onClick={handleSearch}
                            className="primary-button product-filter-button"
                            disabled={loading}
                        >
                            Search
                        </button>

                    </div>

                </div>

                {/* Filter by category */}
                <div className="product-filter-group">

                    <h2>Filter by Category</h2>

                    <select
                        value={selectedCategory}
                        onChange={(event) =>
                            setSelectedCategory(event.target.value)
                        }
                        className="product-filter-select"
                    >

                        <option value="">
                            All Categories
                        </option>

                        {categories.map(category => (

                            <option
                                key={category._id}
                                value={category._id}
                            >
                                {category.category_name}
                            </option>

                        ))}

                    </select>

                </div>

                {/* Filter by condition */}
                <div className="product-filter-group">

                    <h2>Filter by Condition</h2>

                    <select
                        value={selectedCondition}
                        onChange={(event) =>
                            setSelectedCondition(event.target.value)
                        }
                        className="product-filter-select"
                    >

                        <option value="">
                            All Conditions
                        </option>

                        <option value="New">
                            New
                        </option>

                        <option value="Used">
                            Used
                        </option>

                    </select>

                </div>

                {/* Filter by price */}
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

                {/* Sort products */}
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

                            <option value="">
                                Default
                            </option>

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

            {/* Product listing */}
            <section className="product-browse-list">

                <h2>All Products</h2>

                {!loading && !error && sortedProducts.length === 0 ? (

                    <div className="product-browse-empty">

                        <h3>No products found</h3>

                        <p>
                            Try changing your search or filters.
                        </p>

                    </div>

                ) : (

                    <>

                        {!loading && (
                            <p>
                                Showing {sortedProducts.length} products
                            </p>
                        )}

                        <div className="category-grid">

                            {sortedProducts.map(product => (

                                <section
                                    className="category-card"
                                    key={product._id}
                                >

                                    <Link
                                        href={`/products/${product._id}`}
                                        className="product-public-card-link"
                                    >

                                        {product.product_image?.[0] ? (

                                            <img
                                                src={product.product_image[0]}
                                                alt={product.product_name}
                                                className="category-image"
                                                loading="lazy"
                                            />

                                        ) : (

                                            <div className="category-image-placeholder">
                                                No image
                                            </div>

                                        )}

                                        <div className="category-card-content">

                                            <h3>
                                                {product.product_name}
                                            </h3>

                                            <p>
                                                Rs. {product.product_price}
                                            </p>

                                            <p>
                                                Brand: {product.product_brand}
                                            </p>

                                            <p>
                                                Condition: {product.product_condition}
                                            </p>

                                            <p>
                                                Stock: {product.count_in_stock}
                                            </p>

                                        </div>

                                    </Link>

                                    {/* Add to Cart - Customer only */}
                                    {isCustomer && (

                                        <div className="add-to-cart-btn">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAddToCart(product._id)
                                                }
                                                disabled={
                                                    addingProductId === product._id ||
                                                    product.count_in_stock < 1
                                                }
                                                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-semibold transition w-full"
                                            >
                                                {addingProductId === product._id
                                                    ? "Adding..."
                                                    : product.count_in_stock < 1
                                                    ? "Out of Stock"
                                                    : "Add to Cart"}
                                            </button>

                                            {cartMessages[product._id] && (
                                                <p className="text-green-600 text-sm mt-2">
                                                    {cartMessages[product._id]}
                                                </p>
                                            )}

                                            {cartErrors[product._id] && (
                                                <p className="text-red-600 text-sm mt-2">
                                                    {cartErrors[product._id]}
                                                </p>
                                            )}

                                        </div>

                                    )}

                                </section>

                            ))}

                        </div>

                    </>

                )}

            </section>

        </main>
    );
}
