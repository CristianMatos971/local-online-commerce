const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function apiRequest<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const token = localStorage.getItem('@LocalCommerce:token');

    const headers = new Headers(options?.headers);

    if (!(options?.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }


    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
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

        const contentType = response.headers.get("content-type") || "";
        const text = await response.text();

        if (!text) return null as T;

        if (contentType.includes("application/json")) {
            return JSON.parse(text) as T;
        }

        // Se backend/proxy devolver HTML/texto em vez de JSON
        throw new Error("Resposta inválida do servidor (esperado JSON).");

    } catch (error: unknown) {
        if (error instanceof Error && error.message === 'Failed to fetch') {
            throw new Error("Não foi possível conectar ao servidor. Verifique sua internet.");
        }
        throw error;
    }
}