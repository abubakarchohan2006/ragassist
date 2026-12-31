const API_URL = process.env.NEXT_PUBLIC_API_URL;

// A 401 from these means wrong details, so we don't try to refresh
const NO_REFRESH = ["/user/login", "/user/register", "/user/refresh", "/user/logout"];

async function send(endpoint, options) {
    const isJson = options.body && !(options.body instanceof FormData);

    try {
        return await fetch(`${API_URL}${endpoint}`, {
            ...options,
            credentials: "include",
            headers: {
                ...(isJson ? { "Content-Type": "application/json" } : {}),
                ...options.headers,
            },
        });
    } catch {
        throw new Error("Cannot reach the server. Check that the backend is running.");
    }
}

export async function apiRequest(endpoint, options = {}) {
    const canRefresh = !NO_REFRESH.includes(endpoint);
    let response = await send(endpoint, options);

    // Access token expired: get a new one, then retry once
    if (response.status === 401 && canRefresh) {
        const refresh = await send("/user/refresh", { method: "POST" });
        if (refresh.ok) response = await send(endpoint, options);
    }

    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === 401 && canRefresh) {
            throw new Error("Your session has expired. Please log in again.");
        }

        const detail = data?.detail;
        const message = Array.isArray(detail)
            ? detail.map((item) => item.msg).join(", ")
            : detail;

        throw new Error(message || "Something went wrong");
    }

    return data;
}
