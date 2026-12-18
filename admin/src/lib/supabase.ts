import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "./errors";
import type { UsuarioSesion } from "./types";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new AppError(500, `Falta la variable de entorno ${name}.`, "CONFIG_INCOMPLETA");
  }
  return value;
}

export function createAnonClient(): SupabaseClient {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export function createUserClient(accessToken: string): SupabaseClient {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    },
  );
}

export async function loginWithSupabase(email: string, password: string) {
  const client = createAnonClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.session || !data.user) {
    throw new AppError(401, "Las credenciales ingresadas son incorrectas.", "CREDENCIALES_INVALIDAS");
  }

  const usuario = await loadPerfil(client, data.user.id, data.user.email ?? email);
  return { token: data.session.access_token, usuario };
}

export async function getUsuarioFromSupabaseToken(token: string): Promise<UsuarioSesion> {
  const client = createUserClient(token);
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    throw new AppError(401, "La sesión no es válida.", "NO_AUTENTICADO");
  }
  return loadPerfil(client, data.user.id, data.user.email ?? "");
}

async function loadPerfil(
  client: SupabaseClient,
  userId: string,
  email: string,
): Promise<UsuarioSesion> {
  const { data, error } = await client
    .from("perfiles")
    .select("id, rol, nombre, apartamento")
    .eq("id", userId)
    .single();

  if (error || !data) {
    throw new AppError(403, "El usuario no tiene un perfil asignado.", "SIN_PERMISO");
  }

  return {
    id: data.id,
    email,
    rol: data.rol,
    nombre: data.nombre,
    apartamento: data.apartamento,
  };
}
