
import Link from "next/link";
import ProductDetailsActions from "@/app/components/ProductDetailsActions";
import ReviewSection from "@/app/components/ReviewSection";

// Get one product from the backend using its ID
async function getProduct(id) {

    try {
        const response = await fetch(
            `http://localhost:5000/api/product/${id}`
        );

        if (!response.ok) {
            return null;
        }

        return await response.json();

    } catch (error) {
        console.error("Failed to fetch product:", error);
        return null;
    }
}

export default async function ProductDetailsPage({ params }) {

    const { id } = await params;

    const product = await getProduct(id);

    // Check whether the product exists
    if (!product) {
        return (
            <main className="product-details-page">
                <section className="product-details-error">
                    <h1>Product Not Found</h1>

                    <p>
                        This product does not exist or has been deleted.
                    </p>

                    <Link href="/products" className="back-link">
                        Back to Products
                    </Link>
                </section>
            </main>
        );
    }

    // Get all product images
    const images = Array.isArray(product.product_image)
        ? product.product_image
        : [];

    return (

        <main className="product-details-page">

            {/* Back to products */}
            <Link href="/products" className="back-link">
                ← Back to Products
            </Link>

            {/* Page heading */}
            <header className="product-details-header">
                <h1>Product Details</h1>

                <p>
                    View complete information about this product.
                </p>
            </header>

            <section className="product-details-layout">

                {/* Product Images */}
                <div className="product-details-gallery">

                    {images.length > 0 ? (

                        images.map((image, index) => (

                            <img
                                key={`${product._id}-${index}`}
                                src={image}
                                alt={`${product.product_name} image ${index + 1}`}
                                className={`product-details-image ${
                                    images.length === 1 ? "single" : ""
                                }`}
                            />

                        ))

                    ) : (

                        <div className="product-details-no-image">
                            No Product Image Available
                        </div>

                    )}

                </div>

                {/* Product Information */}
                <div className="product-details-content">

                    <h2 className="product-details-name">
                        {product.product_name}
                    </h2>

                    <p className="product-details-price">
                        Rs. {product.product_price}
                    </p>

                    <p className="product-details-description">
                        {product.product_description}
                    </p>

                    {/* General Product Information */}
                    <div className="product-details-meta">

                        <div className="product-detail-field">
                            <span>Brand</span>
                            <strong>
                                {product.product_brand || "Not Available"}
                            </strong>
                        </div>

                        <div className="product-detail-field">
                            <span>Category</span>
                            <strong>
                                {product.category?.category_name || "Not Available"}
                            </strong>
                        </div>

                        <div className="product-detail-field">
                            <span>Subcategory</span>
                            <strong>
                                {product.subCategory?.category_name || "Not Available"}
                            </strong>
                        </div>

                        <div className="product-detail-field">
                            <span>Condition</span>
                            <strong>
                                {product.product_condition}
                            </strong>
                        </div>

                        <div className="product-detail-field">
                            <span>Available Stock</span>
                            <strong>
                                {product.count_in_stock}
                            </strong>
                        </div>

                        <div className="product-detail-field">
                            <span>Rating</span>
                            <strong>
                                {product.rating ?? "Not Available"}
                            </strong>
                        </div>

                        <div className="product-detail-field">
                            <span>Product Status</span>
                            <strong>
                                {product.product_status}
                            </strong>
                        </div>

                    </div>

                    {/* Additional Details for Used Products */}
                    {product.product_condition === "Used" && (

                        <section className="product-used-details">

                            <h2>Used Product Details</h2>

                            <div className="product-details-meta">

                                <div className="product-detail-field">
                                    <span>Used Condition</span>
                                    <strong>
                                        {product.usedCondition || "Not Available"}
                                    </strong>
                                </div>

                                <div className="product-detail-field">
                                    <span>Product Age</span>
                                    <strong>
                                        {product.productAge ?? "Not Available"} years
                                    </strong>
                                </div>

                                <div className="product-detail-field">
                                    <span>Defects</span>
                                    <strong>
                                        {product.defects || "None"}
                                    </strong>
                                </div>

                                <div className="product-detail-field">
                                    <span>Repair History</span>
                                    <strong>
                                        {product.repairHistory || "None"}
                                    </strong>
                                </div>

                                <div className="product-detail-field">
                                    <span>Accessories</span>
                                    <strong>
                                        {product.accessories || "None"}
                                    </strong>
                                </div>

                            </div>

                        </section>
                    )}

                    {/* Role-based Product Management Actions */}
                    <ProductDetailsActions
                        productId={String(product._id)}
                        productSellerId={product.product_seller}
                    />

                </div>

            </section>

              {/* Customer Reviews */}
            <ReviewSection
                productId={String(product._id)}
            />

        </main>
    );
}