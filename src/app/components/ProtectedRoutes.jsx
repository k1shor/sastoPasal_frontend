
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    getCurrentUser,
    getDashboardPath,
    getAuthToken
} from "../lib/auth";

export default function ProtectedRoutes({
    children,
    allowedRoles = []
}) {
    const router = useRouter();

    const [authorized, setAuthorized] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const token = getAuthToken();
        const user = getCurrentUser();

        if (!token || !user) {
            router.replace("/login");
            return;
        }

        const role = Number(user.role);

        if (!allowedRoles.map(Number).includes(role)) {
            router.replace(getDashboardPath(role));
            return;
        }

        setAuthorized(true);
        setChecking(false);

    }, [router, allowedRoles]);

    if (checking || !authorized) {
        return (
            <div className="loading-screen">
                <p>Verifying account permissions...</p>
            </div>
        );
    }

    return children;
}
