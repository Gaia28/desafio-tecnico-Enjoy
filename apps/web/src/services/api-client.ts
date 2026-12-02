import { API_BASE_URL } from "@/lib/constants";
import type { ApiError } from "@/types/api.types";

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, string>;
}

type RawError = string | { message: string; path?: string[] };

async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, params, headers: customHeaders, ...init } = options;

  const url = new URL(endpoint, API_BASE_URL);
  if (params) {
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.set(key, value),
    );
  }

  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...customHeaders,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await response.json().catch(() => null);

  // O backend responde no envelope { success, data, error }
  if (!response.ok) {
    throw toApiError(json, response.status);
  }

  return json?.data as T;
}

function toApiError(json: unknown, statusCode: number): ApiError {
  const raw = (json as { error?: RawError[] } | null)?.error ?? [];
  const errors = raw.map((item) =>
    typeof item === "string" ? { message: item } : item,
  );

  return {
    statusCode,
    message: errors[0]?.message ?? "Erro inesperado. Tente novamente.",
    errors,
  };
}

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "POST", body }),
};
