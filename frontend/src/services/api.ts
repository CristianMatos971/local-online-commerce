function resolveBaseUrl(): string {
    const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

    if (import.meta.env.PROD && !configuredApiUrl) {
        throw new Error("Configuração ausente: defina VITE_API_URL para o frontend em produção.");
    }

    return (configuredApiUrl || "http://localhost:8080").replace(/\/+$/, "");
}

const BASE_URL = resolveBaseUrl();

type ApiErrorPayload = {
    timestamp?: string;
    status?: number;
    error?: string;
    message?: string;
    path?: string;
    details?: Record<string, string>;
};

function parseApiErrorMessage(errorText: string, fallbackMessage: string): string {
    try {
        const parsed = JSON.parse(errorText) as unknown;

        if (Array.isArray(parsed) && parsed.length > 0) {
            const first = parsed[0] as { message?: string };
            return first?.message || fallbackMessage;
        }

        if (parsed && typeof parsed === "object") {
            const payload = parsed as ApiErrorPayload;

            if (payload.details && Object.keys(payload.details).length > 0) {
                return Object.values(payload.details)[0] || payload.message || fallbackMessage;
            }

            if (payload.message) {
                return payload.message;
            }
        }
    } catch {
        // If payload is not JSON, fall back to plain text/status.
    }

    return errorText || fallbackMessage;
}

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
            const errorMessage = parseApiErrorMessage(
                errorText,
                response.statusText || "Ocorreu um erro inesperado."
            );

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