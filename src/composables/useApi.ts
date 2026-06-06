import { getApiBase } from "@/config";
import type { ApiEnvelope } from "@/types/api";
import { useAuth } from "./useAuth";

function authHeaders(anonymous = false): HeadersInit {
  const h: Record<string, string> = { Accept: "application/json" };
  if (anonymous) return h;
  const { getToken } = useAuth();
  const t = getToken();
  if (t) h.Authorization = "Bearer " + t;
  return h;
}

export function useApi() {
  const API = getApiBase();
  const { setToken } = useAuth();

  async function apiGet<T>(path: string) {
    const res = await fetch(API + path, {
      headers: authHeaders(),
      cache: "no-store",
    });
    let body: ApiEnvelope<T> | null = null;
    try {
      body = (await res.json()) as ApiEnvelope<T>;
    } catch {
      /* empty */
    }
    if (res.status === 401) {
      setToken(null);
      throw new Error("需要重新登录");
    }
    return { ok: res.ok, status: res.status, body };
  }

  async function apiPostJson<T, B extends object>(
    path: string,
    json: B,
    method: "POST" | "PATCH" | "PUT" = "POST",
    options?: { signal?: AbortSignal; anonymous?: boolean }
  ) {
    const res = await fetch(API + path, {
      method,
      headers: Object.assign(
        { "Content-Type": "application/json" },
        authHeaders(options?.anonymous) as Record<string, string>
      ),
      body: JSON.stringify(json),
      signal: options?.signal,
    });
    let body: ApiEnvelope<T> | null = null;
    try {
      body = (await res.json()) as ApiEnvelope<T>;
    } catch {
      /* empty */
    }
    if (res.status === 401) {
      setToken(null);
    }
    return { ok: res.ok, status: res.status, body };
  }

  async function apiDelete<T>(path: string) {
    const res = await fetch(API + path, {
      method: "DELETE",
      headers: authHeaders(),
    });
    let body: ApiEnvelope<T> | null = null;
    try {
      body = (await res.json()) as ApiEnvelope<T>;
    } catch {
      /* empty */
    }
    if (res.status === 401) {
      setToken(null);
    }
    return { ok: res.ok, status: res.status, body };
  }

  return { API, apiGet, apiPostJson, apiDelete };
}
