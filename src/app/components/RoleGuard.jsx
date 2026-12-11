
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    getCurrentUser,
    getAuthToken,
    getDashboardPath
} from "../lib/auth";

export default function RoleGuard({
    allowedRoles,
    children,
    requireApprovedSeller = false
}) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    // Keep the role dependency stable
    const allowedRoleKey = allowedRoles.map(Number).join(",");

    useEffect(() => {
        const token = getAuthToken();
        const user = getCurrentUser();

        if (!token || !user) {
            router.replace("/login");
            return;
        }

        const roles = allowedRoleKey
            .split(",")
            .map(Number);

        // Check whether the user's role is allowed
        if (!roles.includes(Number(user.role))) {
            router.replace(getDashboardPath(user.role));
            return;
        }

        // Check seller approval when required
        if (
            requireApprovedSeller &&
            Number(user.role) === 2 &&
            user.sellerStatus !== "approved"
        ) {
            router.replace(getDashboardPath(user.role));
            return;
        }

        setAuthorized(true);

    }, [router, allowedRoleKey, requireApprovedSeller]);

    if (!authorized) {
        return <p className="page-loading">Checking access...</p>;
    }

    return children;
}
