
"use client";

import { useCallback, useEffect, useState } from "react";

import {
    getProductReviews,
    createReview,
    deleteReview
} from "../../lib/reviewApi";

export default function ReviewSection({
    productId,
    currentUserId,
    userRole
}) {
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadReviews = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getProductReviews(productId);
            setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load reviews.");
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        if (productId) {
            loadReviews();
        }
    }, [productId, loadReviews]);

    const alreadyReviewed = reviews.some(
        (review) =>
            review.user?._id?.toString() === currentUserId?.toString()
    );

    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, review) => total + Number(review.rating),
                0
            ) / reviews.length
        ).toFixed(1)
        : "0.0";

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!currentUserId) {
            setError("Please log in to write a review.");
            return;
        }

        if (!comment.trim()) {
            setError("Please enter a review comment.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const data = await createReview({
                productId,
                rating: Number(rating),
                comment: comment.trim()
            });

            setSuccess(data.message || "Review added successfully.");
            setComment("");
            setRating(5);

            await loadReviews();
        } catch (err) {
            setError(err.message || "Unable to submit review.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (reviewId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(reviewId);
            setError("");
            setSuccess("");

            const data = await deleteReview(reviewId);

            setSuccess(data.message || "Review deleted successfully.");

            setReviews((previous) =>
                previous.filter((review) => review._id !== reviewId)
            );
        } catch (err) {
            setError(err.message || "Unable to delete review.");
        } finally {
            setDeletingId(null);
        }
    };

    const canDelete = (review) => {
        const isOwner =
            review.user?._id?.toString() === currentUserId?.toString();

        const isAdmin = Number(userRole) === 2;

        return Boolean(currentUserId && (isOwner || isAdmin));
    };

    return (
        <section className="review-section">
            <div className="review-heading">
                <h2>Customer Reviews</h2>
                <p>See what customers think about this product.</p>
            </div>

            <div className="review-summary">
                <div className="review-average">
                    <strong>{averageRating}</strong>
                    <span>★★★★★</span>
                    <small>{reviews.length} review(s)</small>
                </div>
            </div>

            {error && (
                <div className="form-error">{error}</div>
            )}

            {success && (
                <div className="form-success">{success}</div>
            )}

            {!currentUserId ? (
                <p className="review-login-message">
                    Please log in to write a review.
                </p>
            ) : alreadyReviewed ? (
                <p className="review-login-message">
                    You have already reviewed this product.
                </p>
            ) : (
                <form
                    className="review-form"
                    onSubmit={handleSubmit}
                >
                    <h3>Write a Review</h3>

                    <label htmlFor="review-rating">
                        Your Rating
                    </label>

                    <select
                        id="review-rating"
                        value={rating}
                        onChange={(event) =>
                            setRating(Number(event.target.value))
                        }
                    >
                        <option value={5}>5 - Excellent</option>
                        <option value={4}>4 - Very Good</option>
                        <option value={3}>3 - Good</option>
                        <option value={2}>2 - Fair</option>
                        <option value={1}>1 - Poor</option>
                    </select>

                    <label htmlFor="review-comment">
                        Your Comment
                    </label>

                    <textarea
                        id="review-comment"
                        value={comment}
                        onChange={(event) =>
                            setComment(event.target.value)
                        }
                        placeholder="Share your experience with this product..."
                        rows={4}
                        required
                    />

                    <button
                        type="submit"
                        className="review-submit-btn"
                        disabled={submitting}
                    >
                        {submitting ? "Submitting..." : "Submit Review"}
                    </button>
                </form>
            )}

            <div className="review-list">
                <h3>All Reviews ({reviews.length})</h3>

                {loading ? (
                    <p>Loading reviews...</p>
                ) : reviews.length === 0 ? (
                    <p className="no-reviews">
                        No reviews yet. Be the first to review this product!
                    </p>
                ) : (
                    reviews.map((review) => (
                        <article
                            className="review-card"
                            key={review._id}
                        >
                            <div className="review-card-header">
                                <div>
                                    <strong>
                                        {review.user?.username || "Customer"}
                                    </strong>

                                    <div className="review-stars">
                                        {"★".repeat(Number(review.rating))}
                                        {"☆".repeat(
                                            5 - Number(review.rating)
                                        )}
                                    </div>
                                </div>

                                <small>
                                    {new Date(
                                        review.createdAt
                                    ).toLocaleDateString()}
                                </small>
                            </div>

                            <p>{review.comment}</p>

                            {canDelete(review) && (
                                <button
                                    type="button"
                                    className="review-delete-btn"
                                    onClick={() =>
                                        handleDelete(review._id)
                                    }
                                    disabled={deletingId === review._id}
                                >
                                    {deletingId === review._id
                                        ? "Deleting..."
                                        : "Delete Review"}
                                </button>
                            )}
                        </article>
                    ))
                )}
            </div>
        </section>
    );
}
