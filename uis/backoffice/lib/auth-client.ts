"use client";

export const TOKEN_KEY = "nexova_access_token";

export function getAuthToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function saveAuthToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function apiErrorMessage(response: Response, fallback: string, knownBody?: unknown): Promise<string> {
  if (response.status >= 500) return fallback;
  const body: unknown = knownBody ?? (response.bodyUsed ? null : await response.clone().json().catch(() => null));
  if (body && typeof body === "object" && "detail" in body) {
    const detail = body.detail;
    if (typeof detail === "string" && detail.trim() && !/internal server error|traceback|exception|http\s*\d{3}|\b(401|403|404|500|502|503)\b/i.test(detail)) return detail.trim();
    if (Array.isArray(detail)) {
      const messages = detail.flatMap((item) => item && typeof item === "object" && "msg" in item && typeof item.msg === "string" ? [item.msg.replace(/^value error,\s*/i, "").trim()] : []).filter(Boolean);
      if (messages.length) return `Revisa los datos: ${messages.join("; ")}`;
    }
  }
  return fallback;
}

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const token = getAuthToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(input, { ...init, headers, cache: "no-store" });
  if (response.status === 401) {
    clearAuthToken();
    window.dispatchEvent(new Event("nexova:unauthorized"));
  }
  return response;
}
