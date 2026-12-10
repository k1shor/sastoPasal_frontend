
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, getAuthToken, getDashboardPath } from "../lib/auth";

export default function RoleGuard({ allowedRoles, children }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = getAuthToken();
        const user = getCurrentUser();

        if (!token || !user) {
            router.replace("/login");
            return;
        }

        if (!allowedRoles.includes(Number(user.role))) {
            router.replace(getDashboardPath(user.role));
            return;
        }

        setAuthorized(true);
    }, [router, allowedRoles]);

    if (!authorized) {
        return <p className="page-loading">Checking access...</p>;
    }

    return children;
}
