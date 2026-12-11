
import Link from "next/link";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product }) {

    // Get the first product image
    const firstImage = product.product_image?.[0];

    return (
        <section className="category-card">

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

                    <p>
                        Rs. {product.product_price}
                    </p>

                    <p>
                        Condition: {product.product_condition}
                    </p>

                    <p>
                        Brand: {product.product_brand}
                    </p>

                    <p>
                        Stock: {product.count_in_stock}
                    </p>

                </div>

            </Link>

            {/* Wishlist button outside the Link */}
            <WishlistButton productId={product._id} />

        </section>
    );
}
