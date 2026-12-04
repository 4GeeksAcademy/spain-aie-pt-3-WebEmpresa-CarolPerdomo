"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { apiFetch, getAuthToken } from "@/lib/auth-client";

const publicPaths = new Set(["/login", "/register", "/forgot-password", "/reset-password"]);

export function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isPublic = publicPaths.has(pathname);
  const [verification, setVerification] = useState<{ path: string; error?: string } | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (isPublic) return;

    let active = true;
    const onUnauthorized = () => router.replace("/login");
    window.addEventListener("nexova:unauthorized", onUnauthorized);
    const token = getAuthToken();
    if (!token) {
      router.replace("/login");
    } else {
      void apiFetch("/api/users/me").then((response) => {
        if (active && response.ok) setVerification({ path: pathname });
        else if (active && response.status !== 401) setVerification({ path: pathname, error: "No se pudo validar la sesión. Inténtalo de nuevo." });
      }).catch(() => {
        if (active) setVerification({ path: pathname, error: "No se pudo conectar con el servicio de autenticación." });
      });
    }

    return () => { active = false; window.removeEventListener("nexova:unauthorized", onUnauthorized); };
  }, [isPublic, pathname, retryCount, router]);

  if (isPublic) return <>{children}</>;
  if (verification?.path !== pathname) {
    return <main className="flex min-h-screen items-center justify-center text-sm text-muted" role="status">Verificando sesión…</main>;
  }
  if (verification.error) return <main className="flex min-h-screen items-center justify-center px-5"><section className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-800 shadow-sm"><p role="alert">{verification.error}</p><div className="mt-5 flex flex-wrap gap-3"><button type="button" className="rounded-lg bg-pine px-4 py-2.5 font-semibold text-white hover:bg-pine/90" onClick={() => { setVerification(null); setRetryCount((count) => count + 1); }}>Reintentar validación</button><Link className="rounded-lg border border-line px-4 py-2.5 font-semibold text-pine hover:bg-paper" href="/login">Volver al inicio de sesión</Link></div></section></main>;
  return <>{children}</>;
}
