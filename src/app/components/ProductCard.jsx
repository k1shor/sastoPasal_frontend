
"use client";

import Link from "next/link";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product, showWishlist = true }) {

    const firstImage = product.product_image?.[0];

    return (
        <div className="product-card-content">

            <Link href={`/products/${product._id}`}>

                {firstImage ? (
                    <img
                        src={firstImage}
                        alt={product.product_name}
                        className="category-image"
                    />
                ) : (
                    <div className="category-image-placeholder">
                        No image
                    </div>
                )}

                <div className="category-card-content">

                    <h3>{product.product_name}</h3>

                    <p>Rs. {product.product_price}</p>

                    <p>Condition: {product.product_condition}</p>

                    <p>Brand: {product.product_brand}</p>

                    <p>Stock: {product.count_in_stock}</p>

                </div>

            </Link>

            {/* Wishlist is displayed only to customers */}
            {showWishlist && (
                <WishlistButton productId={product._id} />
            )}

        </div>
    );
}
