
"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "../components/ProductCard";

import { getActiveProducts } from "@/app/lib/productApi";
import { getAllCategories } from "@/app/lib/categoryApi";

import { getCurrentUser, getAuthToken } from "@/app/lib/auth";
import { addToCart } from "@/app/lib/cartApi";

import WishlistButton from "../components/WishlistButton";

function ProductsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const urlSearch = searchParams.get("search") || "";

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Customer cart states
    const [isCustomer, setIsCustomer] = useState(false);
    const [addingProductId, setAddingProductId] = useState(null);
    const [cartMessages, setCartMessages] = useState({});
    const [cartErrors, setCartErrors] = useState({});

    // Search
    const [keyword, setKeyword] = useState(urlSearch);
    const [appliedKeyword, setAppliedKeyword] = useState(
        urlSearch.trim().toLowerCase()
    );

    // Category and condition filters
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCondition, setSelectedCondition] = useState("");

    // Price filters
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [appliedMinPrice, setAppliedMinPrice] = useState(null);
    const [appliedMaxPrice, setAppliedMaxPrice] = useState(null);

    // Sorting
    const [sortBy, setSortBy] = useState("");

    // Check logged-in customer
    useEffect(() => {
        const user = getCurrentUser();
        const token = getAuthToken();

        setIsCustomer(
            Boolean(user && token && Number(user.role) === 0)
        );
    }, []);

    // Fetch products and categories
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
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.message || "Failed to load products."
                    );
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

    // Apply search received from navigation bar
    useEffect(() => {
        const searchTerm = urlSearch.trim();

        setKeyword(searchTerm);
        setAppliedKeyword(searchTerm.toLowerCase());
    }, [urlSearch]);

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

        } catch (err) {
            setCartErrors(prev => ({
                ...prev,
                [productId]:
                    err.message || "Could not add product to cart."
            }));

        } finally {
            setAddingProductId(null);
        }
    }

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

    // Apply price filter
    function handleFilter() {
        if (
            minPrice === "" ||
            maxPrice === "" ||
            Number(minPrice) < 0 ||
            Number(maxPrice) < 0 ||
            Number(minPrice) > Number(maxPrice)
        ) {
            setError(
                "Please enter a valid minimum and maximum price."
            );
            return;
        }

        setError("");
        setAppliedMinPrice(Number(minPrice));
        setAppliedMaxPrice(Number(maxPrice));
    }

    // Clear all filters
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

    // Sort products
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

            {error && (
                <p className="product-browse-error">
                    {error}
                </p>
            )}

            {/* Product filters */}
            <section className="product-browse-filters">

                {/* Search */}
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
                            onChange={event =>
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

                {/* Category */}
                <div className="product-filter-group">
                    <h2>Filter by Category</h2>

                    <select
                        value={selectedCategory}
                        onChange={event =>
                            setSelectedCategory(event.target.value)
                        }
                        className="product-filter-select"
                    >
                        <option value="">All Categories</option>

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

                {/* Condition */}
                <div className="product-filter-group">
                    <h2>Filter by Condition</h2>

                    <select
                        value={selectedCondition}
                        onChange={event =>
                            setSelectedCondition(event.target.value)
                        }
                        className="product-filter-select"
                    >
                        <option value="">All Conditions</option>
                        <option value="New">New</option>
                        <option value="Used">Used</option>
                    </select>
                </div>

                {/* Price */}
                <div className="product-filter-group">
                    <h2>Filter by Price</h2>

                    <div className="product-filter-controls">
                        <input
                            type="number"
                            placeholder="Minimum Price"
                            value={minPrice}
                            onChange={event =>
                                setMinPrice(event.target.value)
                            }
                            min="0"
                            className="product-filter-input"
                        />

                        <input
                            type="number"
                            placeholder="Maximum Price"
                            value={maxPrice}
                            onChange={event =>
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

                {/* Sorting */}
                <div className="product-filter-group">
                    <h2>Sort Products</h2>

                    <div className="product-filter-controls">
                        <select
                            value={sortBy}
                            onChange={event =>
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

            {/* Product listing */}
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
                            <p>
                                Showing {sortedProducts.length} products
                            </p>
                        )}

                        <div className="category-grid">

                            
                {sortedProducts.map((product) => (
                    <section className="category-card" key={product._id}>

                        <ProductCard
                            product={product}
                            showWishlist={false}
                        />

                        {isCustomer && (
                            <div className="product-actions-row">

                                {/* Wishlist - 25% */}
                                <div className="wishlist-action-slot">
                                    <WishlistButton productId={product._id} />
                                </div>

                                {/* Add to Cart - 75% */}
                                <div className="cart-action-slot">
                                    <button
                                        type="button"
                                        onClick={() => handleAddToCart(product._id)}
                                        disabled={
                                            addingProductId === product._id ||
                                            product.count_in_stock < 1
                                        }
                                        className="cart-action-button"
                                    >
                                        {addingProductId === product._id
                                            ? "Adding..."
                                            : product.count_in_stock < 1
                                            ? "Out of Stock"
                                            : "🛒 Add to Cart"}
                                    </button>
                                </div>

                                {cartMessages[product._id] && (
                                    <p className="cart-action-success">
                                        {cartMessages[product._id]}
                                    </p>
                                )}

                                {cartErrors[product._id] && (
                                    <p className="cart-action-error">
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

// Suspense boundary for useSearchParams
export default function ProductsPage() {
    return (
        <Suspense fallback={
            <main className="product-browse-page">
                Loading products...
            </main>
        }>
            <ProductsContent />
        </Suspense>
    );
}
