"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { apiFetch, getStoredUser } from "@/lib/client-auth";
import { siguienteEstadoPermitido } from "@/lib/business";
import {
  ETIQUETAS_ESTADO,
  ETIQUETAS_TIPO,
  type EstadoSolicitud,
  type Solicitud,
  type UsuarioSesion,
} from "@/lib/types";

const FILTROS: Array<{ id: "todas" | EstadoSolicitud; label: string }> = [
  { id: "todas", label: "Todas" },
  { id: "pendiente", label: "Pendientes" },
  { id: "en_proceso", label: "En proceso" },
  { id: "finalizada", label: "Finalizadas" },
];

function accionLabel(estado: EstadoSolicitud): string | null {
  const siguiente = siguienteEstadoPermitido(estado);
  if (siguiente === "en_proceso") return "Iniciar proceso";
  if (siguiente === "finalizada") return "Finalizar";
  return null;
}

export default function SolicitudesPage() {
  const router = useRouter();
  const [filtro, setFiltro] = useState<"todas" | EstadoSolicitud>("todas");
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [pendiente, setPendiente] = useState<Solicitud | null>(null);
  const [confirming, setConfirming] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = filtro === "todas" ? "" : `?estado=${filtro}`;
      const payload = await apiFetch<{ data: Solicitud[] }>(`/api/solicitudes${query}`);
      setSolicitudes(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Se presentó un error al consultar la información.");
    } finally {
      setLoading(false);
    }
  }, [filtro]);

  useEffect(() => {
    const current = getStoredUser();
    if (!current || current.rol !== "administrador") {
      router.replace("/login");
      return;
    }
    setUsuario(current);
  }, [router]);

  useEffect(() => {
    if (!usuario || usuario.rol !== "administrador") return;
    void cargar();
  }, [cargar, usuario]);

  async function confirmarCambio() {
    if (!pendiente) return;
    const siguiente = siguienteEstadoPermitido(pendiente.estado);
    if (!siguiente) return;

    setConfirming(true);
    setActionError("");
    try {
      await apiFetch(`/api/solicitudes/${pendiente.id}/estado`, {
        method: "PATCH",
        body: JSON.stringify({ estado: siguiente }),
      });
      setPendiente(null);
      await cargar();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Se presentó un error al actualizar una solicitud.");
      setPendiente(null);
    } finally {
      setConfirming(false);
    }
  }

  const siguiente = pendiente ? siguienteEstadoPermitido(pendiente.estado) : null;

  return (
    <AppShell title="Solicitudes de mantenimiento" usuario={usuario}>
      <p className="mb-4 text-sm text-[#404E7C]">
        {usuario ? `${usuario.nombre} · administrador` : "Cargando sesión..."}
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTROS.map((item) => (
          <button
            key={item.id}
            onClick={() => setFiltro(item.id)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              filtro === item.id
                ? "bg-[#251F47] text-white"
                : "bg-white text-[#404E7C] ring-1 ring-[#404E7C]/20"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {actionError ? <p className="mb-4 text-sm text-red-700">{actionError}</p> : null}
      {loading ? <p className="text-[#404E7C]">Consultando solicitudes...</p> : null}
      {error ? <p className="text-red-700">{error}</p> : null}

      {!loading && !error && solicitudes.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-[#404E7C] ring-1 ring-[#404E7C]/15">
          {filtro === "todas"
            ? "No existen solicitudes registradas."
            : "No existen solicitudes que coincidan con el filtro seleccionado."}
        </div>
      ) : null}

      {!loading && !error && solicitudes.length > 0 ? (
        <div className="grid gap-4">
          {solicitudes.map((solicitud) => {
            const label = accionLabel(solicitud.estado);
            return (
              <article key={solicitud.id} className="rounded-xl bg-white p-5 ring-1 ring-[#404E7C]/15">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#404E7C]">{solicitud.id}</p>
                    <h2 className="mt-1 text-lg font-semibold">{ETIQUETAS_TIPO[solicitud.tipo_servicio]}</h2>
                    <p className="text-sm text-[#404E7C]">
                      {solicitud.residente_nombre} · Apto {solicitud.apartamento}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#86CB92]/40 px-3 py-1 text-sm font-medium text-[#260F26]">
                    {ETIQUETAS_ESTADO[solicitud.estado]}
                  </span>
                </div>
                <p className="mt-3 text-sm">{solicitud.descripcion}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#404E7C]">
                    Creada: {new Date(solicitud.fecha_creacion).toLocaleString("es-CO")}
                  </p>
                  {label ? (
                    <button
                      onClick={() => setPendiente(solicitud)}
                      className="rounded-lg bg-[#71B48D] px-3 py-1.5 text-sm font-semibold text-[#260F26]"
                    >
                      {label}
                    </button>
                  ) : (
                    <span className="text-sm text-[#404E7C]">Sin cambios</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {pendiente && siguiente ? (
        <ConfirmDialog
          title={siguiente === "en_proceso" ? "Iniciar proceso" : "Finalizar solicitud"}
          message={
            siguiente === "en_proceso"
              ? `¿Confirmas que quieres iniciar el proceso de la solicitud de ${pendiente.residente_nombre}? Pasará de Pendiente a En proceso.`
              : `¿Confirmas que quieres finalizar la solicitud de ${pendiente.residente_nombre}? Una solicitud finalizada no se puede volver a cambiar.`
          }
          confirmLabel={siguiente === "en_proceso" ? "Iniciar proceso" : "Finalizar"}
          loading={confirming}
          onCancel={() => setPendiente(null)}
          onConfirm={() => void confirmarCambio()}
        />
      ) : null}
    </AppShell>
  );
}
