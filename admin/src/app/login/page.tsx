"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { saveSession } from "@/lib/client-auth";
import type { UsuarioSesion } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@careme.local");
  const [password, setPassword] = useState("Careme123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json()) as {
        token?: string;
        usuario?: UsuarioSesion;
        error?: string;
      };

      if (!response.ok || !payload.token || !payload.usuario) {
        throw new Error(payload.error || "Las credenciales ingresadas son incorrectas.");
      }

      if (payload.usuario.rol !== "administrador") {
        throw new Error("Esta plataforma es solo para administradores.");
      }

      saveSession(payload.token, payload.usuario);
      router.replace("/solicitudes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7F3] px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-[#404E7C]/15"
      >
        <p className="text-sm font-semibold text-[#71B48D]">CareMe</p>
        <h1 className="mt-2 text-2xl font-semibold text-[#260F26]">Plataforma administrativa</h1>
        <p className="mt-2 text-sm text-[#404E7C]">
          Ingresa con una cuenta de administrador para gestionar las solicitudes.
        </p>

        <label className="mt-6 block text-sm font-medium text-[#260F26]">
          Correo
          <input
            className="mt-1 w-full rounded-lg border border-[#71B48D] px-3 py-2"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="mt-4 block text-sm font-medium text-[#260F26]">
          Contraseña
          <input
            className="mt-1 w-full rounded-lg border border-[#71B48D] px-3 py-2"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[#251F47] px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Ingresando..." : "Iniciar sesión"}
        </button>

        <p className="mt-4 text-xs text-[#404E7C]">Demo: admin@careme.local / Careme123!</p>
      </form>
    </main>
  );
}
