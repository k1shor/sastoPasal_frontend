
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import DashboardSidebar from "@/app/components/DashboardSidebar";

import {
    getCurrentUser,
    getDashboardPath
} from "@/app/lib/auth";

import { getSellerProductReviews } from "@/app/lib/reviewApi";

export default function SellerReviewsPage() {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReviews = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getSellerProductReviews();

            setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.message || "Unable to load product reviews."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const currentUser = getCurrentUser();

        if (!currentUser) {
            router.replace("/login");
            return;
        }

        if (Number(currentUser.role) !== 2) {
            router.replace(getDashboardPath(currentUser.role));
            return;
        }

        setUser(currentUser);
        loadReviews();
    }, [router, loadReviews]);

    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, review) =>
                    total + Number(review.rating),
                0
            ) / reviews.length
        ).toFixed(1)
        : "0.0";

    if (!user) {
        return (
            <div className="loading-screen">
                Loading reviews...
            </div>
        );
    }

    return (
        <div className="dashboard-layout">

            <DashboardSidebar role={user.role} />

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <span className="dashboard-label">
                            SASTO PASAL / SELLER / REVIEWS
                        </span>

                        <h1>My Product Reviews</h1>

                        <p>
                            See customer feedback on your products.
                        </p>
                    </div>
                </header>

                <section className="dashboard-intro">
                    <h2>Customer Feedback</h2>

                    <p>
                        Reviews received across your product listings.
                    </p>
                </section>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <section className="seller-review-summary">
                        <div className="seller-review-stat">
                            <strong>{reviews.length}</strong>
                            <span>Total Reviews</span>
                        </div>

                        <div className="seller-review-stat">
                            <strong>{averageRating}</strong>
                            <span>Average Rating</span>
                        </div>
                    </section>
                )}

                {loading ? (
                    <p>Loading customer reviews...</p>
                ) : reviews.length === 0 ? (
                    <div className="review-empty-state">
                        <h3>No Customer Reviews Yet</h3>

                        <p>
                            When customers review your products,
                            their feedback will appear here.
                        </p>

                        <Link
                            href="/seller/products"
                            className="review-action-link"
                        >
                            View My Products
                        </Link>
                    </div>
                ) : (
                    <section className="my-reviews-list">

                        {reviews.map((review) => (
                            <article
                                className="my-review-card"
                                key={review._id}
                            >
                                <div className="my-review-product">

                                    {review.product?.product_image?.[0] ? (
                                        <img
                                            src={review.product.product_image[0]}
                                            alt={review.product.product_name}
                                        />
                                    ) : (
                                        <div className="review-image-placeholder">
                                            No Image
                                        </div>
                                    )}

                                    <div>
                                        <h3>
                                            {review.product?.product_name ||
                                                "Product no longer available"}
                                        </h3>

                                        {review.product && (
                                            <p>
                                                Rs. {Number(
                                                    review.product.product_price
                                                ).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="seller-review-customer">
                                    <strong>
                                        Customer:{" "}
                                        {review.user?.username || "Customer"}
                                    </strong>
                                </div>

                                <div className="my-review-rating">
                                    <span className="review-stars">
                                        {"★".repeat(Number(review.rating))}
                                        {"☆".repeat(
                                            5 - Number(review.rating)
                                        )}
                                    </span>

                                    <strong>
                                        {review.rating}/5
                                    </strong>
                                </div>

                                <p className="my-review-comment">
                                    {review.comment}
                                </p>

                                <small>
                                    Reviewed on:{" "}
                                    {new Date(
                                        review.createdAt
                                    ).toLocaleDateString()}
                                </small>

                                {review.product && (
                                    <Link
                                        href={`/products/${review.product._id}`}
                                        className="review-product-link"
                                    >
                                        View Product
                                    </Link>
                                )}
                            </article>
                        ))}

                    </section>
                )}

            </main>
        </div>
    );
}
