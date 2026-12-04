import dynamic from "next/dynamic";
import { Sidebar } from "@/components/sidebar";

const IncidentAnalysis = dynamic(
  () => import("@/components/incident-analysis").then((mod) => ({ default: mod.IncidentAnalysis })),
  { loading: () => <div className="flex items-center justify-center min-h-screen">Cargando...</div> }
);

export default function IncidentsPage() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <Sidebar active="incidencias" />
      <IncidentAnalysis />
    </div>
  );
}