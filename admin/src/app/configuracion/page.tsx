"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { apiFetch, getStoredUser, saveSession, getToken } from "@/lib/client-auth";
import type { UsuarioSesion } from "@/lib/types";

export default function ConfiguracionPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const current = getStoredUser();
    if (!current || current.rol !== "administrador") {
      router.replace("/login");
      return;
    }
    setUsuario(current);
    setNombre(current.nombre);
    setEmail(current.email);
  }, [router]);

  async function guardarDatos(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const result = await apiFetch<{ data: UsuarioSesion }>("/api/auth/perfil", {
        method: "PATCH",
        body: JSON.stringify({ nombre, email }),
      });
      const token = getToken();
      if (token) saveSession(token, result.data);
      setUsuario(result.data);
      setMessage("Datos personales actualizados.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar el perfil.");
    } finally {
      setSaving(false);
    }
  }

  async function guardarPassword(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await apiFetch("/api/auth/password", {
        method: "PATCH",
        body: JSON.stringify({
          password_actual: passwordActual,
          password_nueva: passwordNueva,
        }),
      });
      setPasswordActual("");
      setPasswordNueva("");
      setMessage("Contraseña actualizada. Úsala en el próximo inicio de sesión.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la contraseña.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Configuración" usuario={usuario}>
      <p className="mb-4 text-sm text-[#404E7C]">
        Actualiza tu nombre, correo y contraseña. El apartamento no se edita desde aquí.
      </p>
      {error ? <p className="mb-3 text-sm text-red-700">{error}</p> : null}
      {message ? <p className="mb-3 text-sm font-medium text-[#251F47]">{message}</p> : null}

      <form onSubmit={guardarDatos} className="mb-6 rounded-2xl bg-white p-6 ring-1 ring-[#404E7C]/15">
        <h2 className="text-lg font-semibold">Datos personales</h2>
        <label className="mt-4 block text-sm font-medium">
          Nombre
          <input
            className="mt-1 w-full rounded-lg border border-[#71B48D] px-3 py-2"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            required
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Correo
          <input
            className="mt-1 w-full rounded-lg border border-[#71B48D] px-3 py-2"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-lg bg-[#251F47] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Guardar datos
        </button>
      </form>

      <form onSubmit={guardarPassword} className="rounded-2xl bg-white p-6 ring-1 ring-[#404E7C]/15">
        <h2 className="text-lg font-semibold">Contraseña</h2>
        <label className="mt-4 block text-sm font-medium">
          Contraseña actual
          <input
            className="mt-1 w-full rounded-lg border border-[#71B48D] px-3 py-2"
            type="password"
            value={passwordActual}
            onChange={(event) => setPasswordActual(event.target.value)}
            required
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Nueva contraseña
          <input
            className="mt-1 w-full rounded-lg border border-[#71B48D] px-3 py-2"
            type="password"
            value={passwordNueva}
            onChange={(event) => setPasswordNueva(event.target.value)}
            minLength={8}
            required
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-lg bg-[#71B48D] px-4 py-2 text-sm font-semibold text-[#260F26] disabled:opacity-60"
        >
          Actualizar contraseña
        </button>
      </form>
    </AppShell>
  );
}
