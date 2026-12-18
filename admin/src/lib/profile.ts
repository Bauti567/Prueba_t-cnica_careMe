import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { AppError } from "./errors";
import { findDemoUserByEmail, readDemoUsers, toSesion, writeDemoUsers } from "./demo-users";
import { isSupabaseConfigured, createUserClient } from "./supabase";
import type { Solicitud, UsuarioSesion } from "./types";

const SOLICITUDES_FILE = path.join(process.cwd(), ".data", "solicitudes.json");

function validarNombre(nombre: unknown): string {
  if (typeof nombre !== "string" || nombre.trim().length < 2) {
    throw new AppError(400, "El nombre debe tener al menos 2 caracteres.", "NOMBRE_INVALIDO");
  }
  return nombre.trim();
}

function validarEmail(email: unknown): string {
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new AppError(400, "El correo no es válido.", "EMAIL_INVALIDO");
  }
  return email.trim().toLowerCase();
}

function validarPasswordNueva(password: unknown): string {
  if (typeof password !== "string" || password.length < 8) {
    throw new AppError(400, "La nueva contraseña debe tener al menos 8 caracteres.", "PASSWORD_INVALIDA");
  }
  return password;
}

async function syncNombreEnSolicitudes(usuarioId: string, nombre: string): Promise<void> {
  try {
    const raw = await readFile(SOLICITUDES_FILE, "utf8");
    const db = JSON.parse(raw) as { solicitudes: Solicitud[] };
    db.solicitudes = db.solicitudes.map((item) =>
      item.residente_id === usuarioId ? { ...item, residente_nombre: nombre } : item,
    );
    await writeFile(SOLICITUDES_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Si todavía no hay archivo de solicitudes, el nombre nuevo se usará al crearlas.
  }
}

export async function actualizarPerfil(
  usuario: UsuarioSesion,
  token: string,
  input: { nombre?: unknown; email?: unknown },
): Promise<UsuarioSesion> {
  const nombre = validarNombre(input.nombre);
  const email = validarEmail(input.email);

  if (isSupabaseConfigured()) {
    const client = createUserClient(token);
    const { error: profileError } = await client
      .from("perfiles")
      .update({ nombre })
      .eq("id", usuario.id);
    if (profileError) {
      throw new AppError(500, "No se pudo actualizar el perfil.", "ERROR_PERFIL");
    }

    if (email !== usuario.email.toLowerCase()) {
      const { error: emailError } = await client.auth.updateUser({ email });
      if (emailError) {
        throw new AppError(400, "No se pudo actualizar el correo.", "EMAIL_NO_ACTUALIZADO");
      }
    }

    return { ...usuario, nombre, email };
  }

  const existing = await findDemoUserByEmail(email);
  if (existing && existing.id !== usuario.id) {
    throw new AppError(409, "Ese correo ya está en uso.", "EMAIL_EN_USO");
  }

  const users = await readDemoUsers();
  const index = users.findIndex((user) => user.id === usuario.id);
  if (index < 0) {
    throw new AppError(404, "El usuario no existe.", "NO_ENCONTRADO");
  }

  users[index] = { ...users[index], nombre, email };
  await writeDemoUsers(users);
  if (usuario.rol === "residente") {
    await syncNombreEnSolicitudes(usuario.id, nombre);
  }
  return toSesion(users[index]);
}

export async function cambiarPassword(
  usuario: UsuarioSesion,
  token: string,
  passwordActual: unknown,
  passwordNueva: unknown,
): Promise<void> {
  if (typeof passwordActual !== "string" || !passwordActual) {
    throw new AppError(400, "Debes indicar la contraseña actual.", "PASSWORD_ACTUAL_REQUERIDA");
  }
  const nueva = validarPasswordNueva(passwordNueva);
  if (nueva === passwordActual) {
    throw new AppError(400, "La nueva contraseña debe ser distinta de la actual.", "PASSWORD_IGUAL");
  }

  if (isSupabaseConfigured()) {
    const client = createUserClient(token);
    const { error: signInError } = await client.auth.signInWithPassword({
      email: usuario.email,
      password: passwordActual,
    });
    if (signInError) {
      throw new AppError(401, "La contraseña actual no coincide.", "PASSWORD_INCORRECTA");
    }
    const { error } = await client.auth.updateUser({ password: nueva });
    if (error) {
      throw new AppError(500, "No se pudo actualizar la contraseña.", "ERROR_PASSWORD");
    }
    return;
  }

  const users = await readDemoUsers();
  const index = users.findIndex((user) => user.id === usuario.id);
  if (index < 0) {
    throw new AppError(404, "El usuario no existe.", "NO_ENCONTRADO");
  }
  if (users[index].password !== passwordActual) {
    throw new AppError(401, "La contraseña actual no coincide.", "PASSWORD_INCORRECTA");
  }

  users[index] = { ...users[index], password: nueva };
  await writeDemoUsers(users);
}
