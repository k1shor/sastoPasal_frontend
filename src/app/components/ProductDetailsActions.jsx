
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    getCurrentUser,
    getAuthToken
} from "@/app/lib/auth";

import DeleteProductButton from "@/app/components/DeleteProductButton";

export default function ProductDetailsActions({
    productId,
    productSellerId
}) {

    const router = useRouter();

    const [canManage, setCanManage] = useState(false);
    const [redirectPath, setRedirectPath] = useState("/products");

    useEffect(() => {

        const user = getCurrentUser();
        const token = getAuthToken();

        if (!user || !token) {
            return;
        }

        const isAdmin = Number(user.role) === 1;

        const sellerId =
            productSellerId &&
            typeof productSellerId === "object"
                ? productSellerId._id || productSellerId.id
                : productSellerId;

        const isProductOwner =
            Number(user.role) === 2 &&
            user.sellerStatus === "approved" &&
            String(sellerId) === String(user._id);

        if (isAdmin) {
            setCanManage(true);
            setRedirectPath("/admin/products");
        } else if (isProductOwner) {
            setCanManage(true);
            setRedirectPath("/seller/products");
        }

    }, [productSellerId]);

    if (!canManage) {
        return null;
    }

    return (
        <div className="product-details-actions">

            <Link
                href={`/products/${productId}/edit`}
                className="secondary-button"
            >
                Edit Product
            </Link>

            <DeleteProductButton
                productId={productId}
                onDeleted={() => router.push(redirectPath)}
            />

        </div>
    );
}
