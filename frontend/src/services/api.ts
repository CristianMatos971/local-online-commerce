// services/api.ts

// In the future, this will come from import.meta.env.VITE_API_URL
const BASE_URL = "http://localhost:8080/api";

export async function apiRequest<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            // If it's not FormData (upload), we set JSON headers
            ...(options?.body instanceof FormData
                ? {}
                : { "Content-Type": "application/json" }),
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Something went wrong with the request");
    }

    if (response.status === 204) {
        return null as T;
    }

    return response.json();
}