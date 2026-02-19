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
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

        if (response.status === 401) {
            window.dispatchEvent(new Event('auth-logout'));
        }

        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = "Ocorreu um erro inesperado.";

            try {
                const errorJson = JSON.parse(errorText);
                if (Array.isArray(errorJson) && errorJson.length > 0) {
                    errorMessage = errorJson[0].message;
                }
                else if (errorJson.message) {
                    errorMessage = errorJson.message;
                }
            } catch {
                errorMessage = errorText || response.statusText || errorMessage;
            }

            throw new Error(errorMessage);
        }

        if (response.status === 204) return null as T;

        const text = await response.text();
        return text ? JSON.parse(text) : null as T;

    } catch (error: any) {
        if (error.message === 'Failed to fetch') {
            throw new Error("Não foi possível conectar ao servidor. Verifique sua internet.");
        }
        throw error;
    }
}