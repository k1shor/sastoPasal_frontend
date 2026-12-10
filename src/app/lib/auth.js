
export const saveUserSession = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
};

export const getCurrentUser = () => {
    if (typeof window === "undefined") return null;

    try {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    } catch {
        localStorage.removeItem("user");
        return null;
    }
};

export const getAuthToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
};

export const getDashboardPath = (role) => {
    switch (Number(role)) {
        case 0:
            return "/customer/dashboard";
        case 1:
            return "/admin/dashboard";
        case 2:
            return "/seller/dashboard";
        default:
            return "/login";
    }
};

export const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
};
