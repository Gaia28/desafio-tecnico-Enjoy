import type { ApiError } from "@/types/api.types";

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    return (error as ApiError).message || fallback;
  }
  return fallback;
}
