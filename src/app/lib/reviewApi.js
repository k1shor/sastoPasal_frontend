
import { userRequest } from "./userApi";

// Get reviews for a specific product
export const getProductReviews = (productId) =>
    userRequest(`/reviews/product/${productId}`);

// Create a product review
export const createReview = (reviewData) =>
    userRequest("/reviews", {
        method: "POST",
        body: JSON.stringify(reviewData)
    });

// Delete a review
export const deleteReview = (reviewId) =>
    userRequest(`/reviews/${reviewId}`, {
        method: "DELETE"
    });
