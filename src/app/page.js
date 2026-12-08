"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/app/components/ProductCard";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    async function fetchFeaturedProducts() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/product`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        setProducts(data.slice(0, 4));
      } catch (error) {
        console.error("Error fetching featured products:", error);
      }
    }
  fetchFeaturedProducts();
}, []);

  useEffect(() => {
      async function fetchCategories() {
          try {
              const response = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL}/api/category/getallcategories`
              );

              if (!response.ok) {
                  throw new Error("Failed to fetch categories");
              }

              const data = await response.json();

              const mainCategories = data.filter(
                  (category) =>
                      category.parent_category === null &&
                      category.is_active === true
              );
              setCategories(mainCategories);

          } catch (error) {
              console.error("Error fetching categories:", error);
          }
      }
    fetchCategories();
  }, []);

    return (
         <div className="w-full">
            <section className="bg-gradient-to-r from-blue-700 to-blue-500 text-white px-8 py-24 text-center">
                <h1 className="text-4xl font-bold mb-4">
                    Welcome to Sasto Pasal
                </h1>

                <p className="text-lg mb-6">
                    Discover great products at affordable prices.
                </p>

                <Link
                    href="/products"
                    className="inline-block bg-white text-blue-600 px-6 py-3 rounded-md font-semibold hover:bg-gray-100 transition"
                >
                    Shop Now
                </Link>
            </section>


            <section className="px-8 py-12">
              <h2 className="text-3xl font-bold text-center mb-8">
                  Shop by Category
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {categories.length === 0 ? (
                    <p className="text-center text-gray-500">
                        No categories available.
                    </p>
                ) : (
                    categories.map((category) => (
                        <div
                            key={category._id}
                            className="bg-white p-8 rounded-xl text-center shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100 cursor-pointer"
                        >
                          <h3 className="text-xl font-bold text-gray-800">
                              {category.category_name}
                          </h3>
                          <p className="text-sm text-gray-500 mt-2">
                              Explore products
                          </p>
                        </div>
                    ))
                )}

              </div>
          </section>

          <section className="bg-gray-50 px-8 py-16">
            <h2 className="text-3xl font-bold text-center mb-3 text-gray-800">
                Featured Products
            </h2>

            <p className="text-center text-gray-500 mb-10">
                Check out some of our latest products.
            </p>

            {products.length === 0 ? (
                <p className="text-center text-gray-500">
                    No products available.
                </p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <ProductCard
                            key={product._id}
                            product={product}
                        />
                    ))}
                </div>
            )}

            <div className="text-center mt-8">
                <Link
                    href="/products"
                    className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                    View All Products
                </Link>
            </div>
        </section>

        <section className="px-8 py-12">
        <h2 className="text-3xl font-bold text-center mb-8">
            Explore Products
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* New Products */}
            <div className="bg-blue-50 p-10 rounded-xl text-center shadow-md hover:shadow-lg transition duration-300 border border-blue-100">
                <h3 className="text-2xl font-bold mb-3">
                    New Products
                </h3>

                <p className="text-gray-700 mb-5">
                    Explore brand-new products at affordable prices.
                </p>

                <Link
                    href="/products"
                    className="inline-block px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                    Shop New Products
                </Link>
            </div>

            {/* Used Products */}
            <div className="bg-gray-50 p-10 rounded-xl text-center shadow-md hover:shadow-lg transition duration-300 border border-gray-200">
                <h3 className="text-2xl font-bold mb-3">
                    Used Products
                </h3>

                <p className="text-gray-700 mb-5">
                    Find quality pre-owned products at great prices.
                </p>

                <Link
                    href="/products"
                    className="inline-block px-5 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-800 transition"
                >
                    Explore Used Products
                </Link>
            </div>

        </div>
    </section>
        </div>
    );
}