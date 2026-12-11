
"use client";

import { useCallback, useEffect, useState } from "react";

import {
    getProductReviews,
    createReview,
    deleteReview
} from "../lib/reviewApi";

import { getCurrentUser } from "../lib/auth";

export default function ReviewSection({ productId }) {
    const [reviews, setReviews] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Get logged-in user from localStorage
    useEffect(() => {
        setCurrentUser(getCurrentUser());
    }, []);

    const currentUserId = currentUser?._id || currentUser?.id;
    const userRole = Number(currentUser?.role);

    // Fetch product reviews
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

    // Check whether current user has already reviewed
    const alreadyReviewed = reviews.some((review) => {
        const reviewUserId =
            review.user?._id || review.user?.id || review.user;

        return (
            reviewUserId?.toString() === currentUserId?.toString()
        );
    });

    // Calculate average rating
    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, review) =>
                    total + Number(review.rating),
                0
            ) / reviews.length
        ).toFixed(1)
        : "0.0";

    // Submit review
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

            setSuccess(
                data.message || "Review added successfully."
            );

            setComment("");
            setRating(5);

            await loadReviews();

        } catch (err) {
            setError(
                err.message || "Unable to submit review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete review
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

            setSuccess(
                data.message || "Review deleted successfully."
            );

            setReviews((previous) =>
                previous.filter(
                    (review) => review._id !== reviewId
                )
            );

        } catch (err) {
            setError(
                err.message || "Unable to delete review."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Review owner or Admin can delete
    const canDelete = (review) => {
        const reviewUserId =
            review.user?._id || review.user?.id || review.user;

        const isOwner =
            reviewUserId?.toString() === currentUserId?.toString();

        const isAdmin = userRole === 1;

        return Boolean(currentUserId && (isOwner || isAdmin));
    };

    return (
        <section className="review-section">

            <div className="review-heading">
                <h2>Customer Reviews</h2>

                <p>
                    See what customers think about this product.
                </p>
            </div>

            {/* Average rating */}
            <div className="review-summary">
                <div className="review-average">

                    <strong>{averageRating}</strong>

                    <span>
                        {"\u2605".repeat(
                            Math.round(Number(averageRating))
                        )}
                        {"\u2606".repeat(
                            5 - Math.round(Number(averageRating))
                        )}
                    </span>

                    <small>
                        {reviews.length} review(s)
                    </small>

                </div>
            </div>

            {/* Error and success messages */}
            {error && (
                <div className="form-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="form-success">
                    {success}
                </div>
            )}

            {/* Review form */}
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
                        maxLength={1000}
                        required
                    />

                    <small>
                        {comment.length}/1000 characters
                    </small>

                    <button
                        type="submit"
                        className="review-submit-btn"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Submitting..."
                            : "Submit Review"}
                    </button>
                </form>
            )}

            {/* Review list */}
            <div className="review-list">

                <h3>
                    All Reviews ({reviews.length})
                </h3>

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
                                        {"\u2605".repeat(
                                            Number(review.rating)
                                        )}
                                        {"\u2606".repeat(
                                            5 - Number(review.rating)
                                        )}
                                    </div>
                                </div>

                                <small>
                                    {review.createdAt
                                        ? new Date(
                                            review.createdAt
                                        ).toLocaleDateString()
                                        : ""}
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
                                    disabled={
                                        deletingId === review._id
                                    }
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
