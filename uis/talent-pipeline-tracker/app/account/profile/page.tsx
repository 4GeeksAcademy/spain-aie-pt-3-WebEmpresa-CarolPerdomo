"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/auth-client";
import { SessionNav } from "@/components/session-nav";

type Account = { email: string; profile: { name: string | null; phone: string | null; address: string | null } | null };
type Profile = { name: string | null; phone: string | null; address: string | null };

export default function AccountProfilePage() {
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile>({ name: "", phone: "", address: "" });
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [loadError, setLoadError] = useState(""); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const loadProfile = useCallback(async () => {
    try {
      const response = await apiFetch("/api/auth/me");
      if (!response.ok) throw new Error(await apiErrorMessage(response, "No se pudo cargar el perfil. Inténtalo de nuevo."));
      const account: Account | null = await response.json().catch(() => null);
      if (!account || typeof account.email !== "string") throw new Error("El servidor devolvió datos de perfil no válidos. Vuelve a intentarlo.");
      setEmail(account.email);
      setProfile({ name: account.profile?.name ?? "", phone: account.profile?.phone ?? "", address: account.profile?.address ?? "" });
    } catch (cause) {
      setLoadError(cause instanceof TypeError ? "No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo." : cause instanceof Error ? cause.message : "No se pudo cargar el perfil. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadProfile(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadProfile]);

  function retryLoadProfile() {
    setLoading(true);
    setLoadError("");
    void loadProfile();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await apiFetch("/api/profiles/me", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
      if (!response.ok) throw new Error(await apiErrorMessage(response, "No se pudo guardar el perfil. Revisa los datos e inténtalo de nuevo."));
      setNotice("Perfil actualizado.");
    } catch (cause) { setError(cause instanceof TypeError ? "No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo." : cause instanceof Error ? cause.message : "No se pudo guardar el perfil. Inténtalo de nuevo."); }
    finally { setSaving(false); }
  }

  return <main className="shell"><header className="topbar"><div><p className="eyebrow">NEXOVA / CUENTA</p><h1>Mi perfil</h1></div><SessionNav /></header><p className="back-link"><Link href="/">← Volver al pipeline</Link></p>
    {error && <p role="alert" className="form-error">{error}</p>}{notice && <p role="status" className="feedback">{notice}</p>}
    {loading ? <div className="state" role="status">Cargando perfil…</div> : loadError ? <section className="panel profile-panel"><p className="form-error" role="alert">{loadError}</p><button className="button button-primary" onClick={retryLoadProfile}>Reintentar carga del perfil</button></section> : <section className="panel profile-panel"><div><p className="eyebrow">CUENTA</p><h2>Datos personales</h2></div><form onSubmit={save}>
      <label>Correo electrónico<input value={email} readOnly /></label>
      <label>Nombre<input autoComplete="name" value={profile.name ?? ""} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
      <label>Teléfono<input type="tel" autoComplete="tel" value={profile.phone ?? ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
      <label>Dirección<input autoComplete="street-address" value={profile.address ?? ""} onChange={(e) => setProfile({ ...profile, address: e.target.value })} /></label>
      <div className="form-actions"><button className="button button-primary" disabled={saving}>{saving ? "Guardando…" : "Guardar cambios"}</button></div>
    </form></section>}
    <p className="back-link"><Link href="/account/change-password">Cambiar contraseña</Link></p>
  </main>;
}
