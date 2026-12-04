"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiErrorMessage, apiFetch, saveAuthToken } from "@/lib/auth-client";

type Props = { mode: "login" | "register" };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const registering = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setFieldErrors({});
    try {
      if (registering) {
        let response: Response;
        let body: Record<string, unknown> | null;
        try {
          response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.email, password: form.password }) });
          body = await response.json().catch(() => null);
        } catch {
          setError("No se pudo crear la cuenta porque no hay conexión con el servidor. Comprueba la conexión e inténtalo de nuevo.");
          return;
        }
        if (!response.ok) {
          if (response.status === 422 && Array.isArray(body?.detail)) {
            const nextErrors: { email?: string; password?: string } = {};
            for (const item of body.detail) {
              const field: unknown = Array.isArray(item?.loc) ? item.loc[item.loc.length - 1] : undefined;
              if ((field === "email" || field === "password") && typeof item?.msg === "string") {
                const key = field as "email" | "password";
                nextErrors[key] = key === "password" && item.msg.includes("at least 8") ? "La contraseña debe tener al menos 8 caracteres." : key === "email" ? "Ingresa un correo electrónico válido." : item.msg;
              }
            }
            setFieldErrors(nextErrors);
            if (!Object.keys(nextErrors).length) setError("Revisa los datos del formulario.");
          } else setError(await apiErrorMessage(response, "No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.", body));
          return;
        }
      }

      let login: Response;
      let session: Record<string, unknown> | null;
      try {
        login = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.email, password: form.password }) });
        session = await login.json().catch(() => null);
      } catch {
        setError(registering
          ? "La cuenta pudo crearse, pero no se pudo iniciar sesión por un problema de conexión. Ve al login e inténtalo de nuevo."
          : "No se pudo iniciar sesión por un problema de conexión. Comprueba tu conexión e inténtalo de nuevo.");
        return;
      }
      if (!login.ok) {
        if (login.status === 401 && !registering) throw new Error("Correo o contraseña incorrectos. Comprueba los datos e inténtalo de nuevo.");
        const fallback = registering
          ? "La cuenta se creó, pero no se pudo iniciar sesión. Intenta acceder con el formulario de login."
          : "No se pudo iniciar sesión. Revisa tus datos e inténtalo de nuevo.";
        throw new Error(await apiErrorMessage(login, fallback, session));
      }
      if (typeof session?.access_token !== "string") throw new Error("El servidor no pudo completar el inicio de sesión. Inténtalo de nuevo.");
      saveAuthToken(session.access_token);

      if (registering) {
        const profile = Object.fromEntries(Object.entries({ name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() }).filter(([, value]) => value));
        if (Object.keys(profile).length) {
          try {
            const saved = await apiFetch("/api/profiles/me", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
            if (!saved.ok) throw new Error("La cuenta ya está creada e iniciada, pero no se guardaron los datos de perfil. Puedes completarlos en Mi perfil.");
          } catch {
            setError("La cuenta ya está creada e iniciada, pero no se pudo guardar el perfil. Inténtalo desde Mi perfil.");
            return;
          }
        }
      }
      router.replace("/"); router.refresh();
    } catch (cause) {
      const message = cause instanceof TypeError
        ? "No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo."
        : cause instanceof Error ? cause.message : "No se pudo completar la solicitud. Inténtalo de nuevo.";
      setError(message);
    } finally { setBusy(false); }
  }

  return <main className="shell auth-shell"><section className="panel auth-panel">
    <p className="eyebrow">NEXOVA / TALENT OPERATIONS</p>
    <h1>{registering ? "Crear cuenta" : "Iniciar sesión"}</h1>
    <p className="auth-description">{registering ? "Crea tu acceso y completa tus datos de perfil." : "Accede al pipeline de candidaturas."}</p>
    <form onSubmit={submit}>
      {registering && <div className="auth-fields">
        <label>Nombre (opcional)<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Teléfono (opcional)<input type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>Dirección (opcional)<input autoComplete="street-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
      </div>}
      <div className="auth-fields">
        <label>Correo electrónico<input type="email" autoComplete="email" required aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "register-email-error" : undefined} value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setFieldErrors({ ...fieldErrors, email: undefined }); }} />{fieldErrors.email && <small id="register-email-error" className="form-error">{fieldErrors.email}</small>}</label>
        <label>Contraseña<input type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 8 : undefined} required aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "register-password-error" : undefined} value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setFieldErrors({ ...fieldErrors, password: undefined }); }} />{fieldErrors.password ? <small id="register-password-error" className="form-error">{fieldErrors.password}</small> : registering && <small>Mínimo 8 caracteres.</small>}</label>
      </div>
      {error && <p className="form-error" role="alert">{error} {error.includes("Mi perfil") && <Link href="/account/profile">Ir a Mi perfil</Link>}</p>}
      <div className="form-actions"><button className="button button-primary" disabled={busy}>{busy ? "Procesando…" : registering ? "Crear cuenta e iniciar sesión" : "Iniciar sesión"}</button></div>
    </form>
    <p className="auth-switch">{registering ? "¿Ya tienes cuenta? " : "¿Necesitas una cuenta? "}<Link href={registering ? "/login" : "/register"}>{registering ? "Inicia sesión" : "Regístrate"}</Link></p>
    {!registering && <p className="auth-switch"><Link href="/forgot-password">¿Olvidaste tu contraseña?</Link></p>}
  </section></main>;
}
