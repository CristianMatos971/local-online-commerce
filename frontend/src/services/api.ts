const BASE_URL = "http://localhost:8080";

export async function apiRequest<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const token = localStorage.getItem('@LocalCommerce:token');

    const headers: HeadersInit = {
        ...(options?.body instanceof FormData
            ? {}
            : { "Content-Type": "application/json" }),
        ...options?.headers,
    };

    // Inputs token it it exists
    if (token) {
        (headers as any)["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        localStorage.removeItem('@LocalCommerce:token');
        localStorage.removeItem('@LocalCommerce:user');

        if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login?expired=true';
        }
    }

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Erro na requisição";
        try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorMessage;
        } catch {
            errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
    }

    const contentType = response.headers.get("content-type");
    if (response.status === 204 || !contentType || !contentType.includes("application/json")) {
        return null as T;
    }

    return response.json();
}