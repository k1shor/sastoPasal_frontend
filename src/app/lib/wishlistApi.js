
import { userRequest } from "./userApi";

// Get the logged-in user's wishlist
export const getMyWishlist = () =>
    userRequest("/wishlist");

// Add a product to the wishlist
export const addToWishlist = (productId) =>
    userRequest("/wishlist/add", {
        method: "POST",
        body: JSON.stringify({ productId })
    });

// Remove a product from the wishlist
export const removeFromWishlist = (productId) =>
    userRequest(`/wishlist/remove/${productId}`, {
        method: "DELETE"
    });
