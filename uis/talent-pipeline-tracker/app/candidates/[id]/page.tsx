"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { CandidateForm } from "@/components/CandidateForm";
import { SessionNav } from "@/components/session-nav";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { candidateName, candidatePosition, stages, stageLabels, statuses, statusLabels, type Candidate, type Note, type Stage, type Status } from "@/types";

export default function CandidateDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notesError, setNotesError] = useState("");
  const [actionError, setActionError] = useState("");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editing, setEditing] = useState(false);
  const [savingWorkflow, setSavingWorkflow] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<number | null>(null);

  const loadCandidate = useCallback(async () => {
    try {
      setCandidate(await api.getCandidate(id));
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : "No se pudo cargar la candidatura. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadNotes = useCallback(async () => {
    try {
      setNotes(await api.getNotes(id));
    } catch (cause) {
      setNotesError(cause instanceof Error ? cause.message : "No se pudieron cargar las notas. Inténtalo de nuevo.");
    } finally {
      setNotesLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCandidate();
      void loadNotes();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCandidate, loadNotes]);

  function retryCandidateLoad() {
    setLoading(true);
    setLoadError("");
    void loadCandidate();
  }

  function retryNotesLoad() {
    setNotesLoading(true);
    setNotesError("");
    void loadNotes();
  }

  async function update(field: "status" | "stage", value: Status | Stage) {
    if (!candidate || savingWorkflow) return;
    setSavingWorkflow(true);
    setActionError("");
    setFeedback("");
    try {
      setCandidate(await api.updateCandidate(candidate.id, { [field]: value }));
      setFeedback("Cambio guardado correctamente.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "No se guardó el cambio.";
      setActionError(`${message} Selecciona de nuevo el estado o la etapa para reintentarlo.`);
    } finally {
      setSavingWorkflow(false);
    }
  }

  async function addNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim() || savingNote) return;
    setSavingNote(true);
    setActionError("");
    setFeedback("");
    try {
      const created = await api.addNote(id, note.trim());
      setNotes((current) => [created, ...current]);
      setNote("");
      setFeedback("Nota añadida.");
    } catch (cause) {
      setActionError(cause instanceof Error ? `${cause.message} El texto sigue en el campo para que puedas reintentarlo.` : "No se pudo añadir la nota. El texto sigue en el campo para que puedas reintentarlo.");
    } finally {
      setSavingNote(false);
    }
  }

  async function removeNote(noteId: number) {
    if (deletingNoteId !== null) return;
    setDeletingNoteId(noteId);
    setActionError("");
    setFeedback("");
    try {
      await api.removeNote(id, noteId);
      setNotes((current) => current.filter((item) => item.id !== noteId));
      setFeedback("Nota eliminada.");
    } catch (cause) {
      setActionError(cause instanceof Error ? `${cause.message} Puedes volver a intentarlo con el botón Eliminar.` : "No se pudo eliminar la nota. Puedes volver a intentarlo.");
    } finally {
      setDeletingNoteId(null);
    }
  }

  if (loading) return <main className="shell"><div className="state" role="status">Cargando candidatura…</div></main>;
  if (loadError || !candidate) return <main className="shell"><Link className="back-link" href="/">← Volver al listado</Link><div className="state state-error" role="alert">{loadError || "No se encontró la candidatura."}</div><button className="button button-primary" onClick={retryCandidateLoad}>Reintentar carga</button></main>;

  return <main className="shell">
    <div className="detail-nav"><Link className="back-link" href="/">← Volver al listado</Link><SessionNav /></div>
    <header className="detail-header"><div><p className="eyebrow">CANDIDATURA #{candidate.id}</p><h1>{candidateName(candidate)}</h1><p className="detail-subtitle">{candidatePosition(candidate)} · {candidate.email}</p></div><div className="detail-badges"><StatusBadge value={candidate.status} /><StatusBadge value={candidate.stage} kind="stage" /></div></header>
    {actionError && <p className="form-error" role="alert">{actionError}</p>}
    {feedback && <p className="feedback" role="status">{feedback}</p>}
    <div className="detail-grid">
      <section className="panel">
        <div className="section-heading"><div><p className="eyebrow">DATOS DEL PERFIL</p><h2>Información completa</h2></div><button className="button button-quiet" onClick={() => setEditing((value) => !value)}>{editing ? "Cerrar edición" : "Editar datos"}</button></div>
        {editing ? <CandidateForm candidate={candidate} onDone={(updated) => { setCandidate(updated); setEditing(false); setFeedback("Candidatura actualizada correctamente."); setActionError(""); }} onCancel={() => setEditing(false)} /> : <dl className="profile-grid">
          <div><dt>Nombre</dt><dd>{candidateName(candidate)}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${candidate.email}`}>{candidate.email}</a></dd></div>
          <div><dt>Teléfono</dt><dd>{candidate.phone || "No indicado"}</dd></div><div><dt>Puesto</dt><dd>{candidatePosition(candidate)}</dd></div>
          <div><dt>LinkedIn</dt><dd>{(candidate.linkedin || candidate.linkedin_url) ? <a href={candidate.linkedin || candidate.linkedin_url} target="_blank" rel="noreferrer">Abrir perfil</a> : "No indicado"}</dd></div>
          <div><dt>CV</dt><dd>{(candidate.resume_url || candidate.cv_url) ? <a href={candidate.resume_url || candidate.cv_url} target="_blank" rel="noreferrer">Abrir CV</a> : "No indicado"}</dd></div>
          <div><dt>Experiencia</dt><dd>{candidate.years_experience ?? 0} años</dd></div><div><dt>Fecha de aplicación</dt><dd>{candidate.applied_at || candidate.created_at ? new Date(candidate.applied_at || candidate.created_at || "").toLocaleDateString("es-ES") : "No indicada"}</dd></div>
        </dl>}
      </section>
      <aside className="panel workflow"><p className="eyebrow">WORKFLOW</p><h2>Actualizar proceso</h2><label>Estado<select disabled={savingWorkflow} value={candidate.status} onChange={(event) => void update("status", event.target.value as Status)}>{statuses.map((value) => <option value={value} key={value}>{statusLabels[value]}</option>)}</select></label><label>Etapa<select disabled={savingWorkflow} value={candidate.stage} onChange={(event) => void update("stage", event.target.value as Stage)}>{stages.map((value) => <option value={value} key={value}>{stageLabels[value]}</option>)}</select></label>{savingWorkflow && <p role="status" className="state">Guardando cambio…</p>}</aside>
    </div>
    <section className="panel notes">
      <div className="section-heading"><div><p className="eyebrow">SEGUIMIENTO INTERNO</p><h2>Notas del proceso</h2></div><span className="note-count">{notes.length} notas</span></div>
      <form className="note-form" onSubmit={addNote}><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Añade contexto de una llamada o entrevista…" aria-label="Nueva nota" /><button className="button button-primary" disabled={savingNote || !note.trim()}>{savingNote ? "Guardando nota…" : "Añadir nota"}</button></form>
      {notesLoading ? <div className="state" role="status">Cargando notas…</div> : notesError ? <div className="state state-error" role="alert">{notesError}<div><button className="button button-primary" onClick={retryNotesLoad}>Reintentar carga de notas</button></div></div> : notes.length === 0 ? <div className="state">Todavía no hay notas para esta candidatura.</div> : <div className="notes-list">{notes.map((item) => <article className="note" key={item.id}><div><p>{item.content}</p><small>{item.created_at ? new Date(item.created_at).toLocaleString("es-ES") : "Nota interna"}</small></div><button type="button" className="button button-danger" disabled={deletingNoteId !== null} onClick={() => void removeNote(item.id)}>{deletingNoteId === item.id ? "Eliminando…" : "Eliminar"}</button></article>)}</div>}
    </section>
  </main>;
}
