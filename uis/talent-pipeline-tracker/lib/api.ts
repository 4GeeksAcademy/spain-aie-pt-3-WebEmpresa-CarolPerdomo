import type { Candidate, CandidatePayload, Note } from "@/types";
import { apiErrorMessage, apiFetch } from "@/lib/auth-client";
const API_URL = "/api/talent";

async function getErrorMessage(response: Response): Promise<string> {
  if (response.status === 404) return "No se encontró la candidatura solicitada. Actualiza el listado e inténtalo de nuevo.";
  const fallback = response.status >= 500
    ? "El servicio de candidaturas no está disponible. Inténtalo de nuevo."
    : "No se pudo completar la operación. Revisa los datos e inténtalo de nuevo.";
  return apiErrorMessage(response, fallback);
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await apiFetch(`${API_URL}${path}`, { ...options, headers: { "Content-Type": "application/json", ...options?.headers } });
  } catch {
    throw new Error("No se pudo conectar con el servicio de candidaturas. Comprueba tu conexión e inténtalo de nuevo.");
  }
  if (!response.ok) throw new Error(await getErrorMessage(response));
  if (response.status === 204) return undefined as T;
  try {
    return await response.json() as T;
  } catch {
    throw new Error("El servicio de candidaturas devolvió una respuesta no válida. Inténtalo de nuevo.");
  }
}
function unwrap<T>(value: T | { records?: T; data?: T; notes?: T }): T {
  if (value && typeof value === "object") { const wrapped = value as { records?: T; data?: T; notes?: T }; return (wrapped.records || wrapped.data || wrapped.notes || value) as T; }
  return value as T;
}
export const api = {
  async getCandidates() { return unwrap(await request<Candidate[] | { records: Candidate[] }>("/records")) || []; },
  async getCandidate(id: string) { return unwrap(await request<Candidate | { data: Candidate }>(`/records/${id}`)); },
  updateCandidate(id: number, payload: Partial<CandidatePayload>) { return request<Candidate>(`/records/${id}`, { method: "PATCH", body: JSON.stringify(payload) }); },
  replaceCandidate(id: number, payload: CandidatePayload) { return request<Candidate>(`/records/${id}`, { method: "PUT", body: JSON.stringify(payload) }); },
  createCandidate(payload: CandidatePayload) { return request<Candidate>("/records", { method: "POST", body: JSON.stringify(payload) }); },
  async getNotes(id: string) { return unwrap(await request<Note[] | { notes: Note[] }>(`/records/${id}/notes`)) || []; },
  addNote(id: string, content: string) { return request<Note>(`/records/${id}/notes`, { method: "POST", body: JSON.stringify({ content }) }); },
  removeNote(id: string, noteId: number) { return request<void>(`/records/${id}/notes/${noteId}`, { method: "DELETE" }); },
};
