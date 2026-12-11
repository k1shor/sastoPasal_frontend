
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import DashboardSidebar from "@/app/components/DashboardSidebar";

import {
    getCurrentUser,
    getDashboardPath
} from "@/app/lib/auth";

import { getMyReviews } from "@/app/lib/reviewApi";

export default function CustomerReviewsPage() {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReviews = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyReviews();

            setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load your reviews.");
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

        if (Number(currentUser.role) !== 0) {
            router.replace(getDashboardPath(currentUser.role));
            return;
        }

        setUser(currentUser);
        loadReviews();
    }, [router, loadReviews]);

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
                            SASTO PASAL / CUSTOMER / REVIEWS
                        </span>

                        <h1>My Reviews</h1>

                        <p>
                            View the reviews you have submitted
                            for products.
                        </p>
                    </div>
                </header>

                <section className="dashboard-intro">
                    <h2>Your Product Reviews</h2>

                    <p>
                        You have submitted {reviews.length} review(s).
                    </p>
                </section>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p>Loading your reviews...</p>
                ) : reviews.length === 0 ? (
                    <div className="review-empty-state">
                        <h3>No Reviews Yet</h3>

                        <p>
                            You have not reviewed any products yet.
                            Browse products and share your experience.
                        </p>

                        <Link
                            href="/products"
                            className="review-action-link"
                        >
                            Browse Products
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
