const BASE_URL = "http://localhost:8080";

export async function apiRequest<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const token = localStorage.getItem('@LocalCommerce:token');

    const headers: HeadersInit = {
        ...options?.headers,
    };

    if (!(options?.body instanceof FormData)) {
        (headers as any)["Content-Type"] = "application/json";
    }


    if (token) {
        (headers as any)["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        // expired or invalid token
        window.dispatchEvent(new Event('auth-logout'));
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    if (response.status === 403) {
        throw new Error("Você não tem permissão para realizar esta ação.");
    }

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Erro na requisição";
        try {
            const errorJson = JSON.parse(errorText);

            //if is an array, is a message from exception handler
            if (Array.isArray(errorJson) && errorJson.length > 0) {
                errorMessage = errorJson[0].message;
            } else {
                errorMessage = errorJson.message || errorMessage;
            }
        } catch {
            errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
    }

    if (response.status === 204) return null as T;

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
        return null as T;
    }

    return response.json();
}