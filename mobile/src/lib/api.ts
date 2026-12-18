import { getToken } from "./session";
import type { Solicitud, TipoServicio, UsuarioSesion } from "./types";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  const payload = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(payload.error || "No se pudo completar la operación.");
  }
  return payload;
}

export async function login(email: string, password: string) {
  return request<{ token: string; usuario: UsuarioSesion }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function listarSolicitudes() {
  return request<{ data: Solicitud[] }>("/api/solicitudes");
}

export async function crearSolicitud(tipo_servicio: TipoServicio, descripcion: string) {
  return request<{ data: Solicitud }>("/api/solicitudes", {
    method: "POST",
    body: JSON.stringify({ tipo_servicio, descripcion }),
  });
}

export async function actualizarPerfil(nombre: string, email: string) {
  return request<{ data: UsuarioSesion }>("/api/auth/perfil", {
    method: "PATCH",
    body: JSON.stringify({ nombre, email }),
  });
}

export async function cambiarPassword(password_actual: string, password_nueva: string) {
  return request<{ ok: boolean }>("/api/auth/password", {
    method: "PATCH",
    body: JSON.stringify({ password_actual, password_nueva }),
  });
}
