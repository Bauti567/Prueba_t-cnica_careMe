import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { AppError } from "./errors";
import {
  assertAdministrador,
  assertResidente,
  puedeVerSolicitud,
  validarNuevaSolicitud,
  validarTransicionEstado,
} from "./business";
import { isSupabaseConfigured, createUserClient } from "./supabase";
import type {
  CrearSolicitudInput,
  EstadoSolicitud,
  Solicitud,
  UsuarioSesion,
} from "./types";

type DemoDb = { solicitudes: Solicitud[] };

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "solicitudes.json");

function nowIso(): string {
  return new Date().toISOString();
}

function seedSolicitudes(): Solicitud[] {
  const created = nowIso();
  return [
    {
      id: "sol-001",
      residente_id: "user-residente-1",
      residente_nombre: "Ana Pérez",
      apartamento: "301",
      tipo_servicio: "plomeria",
      descripcion: "Fuga constante en el lavaplatos de la cocina.",
      estado: "pendiente",
      fecha_creacion: created,
      fecha_actualizacion: created,
    },
    {
      id: "sol-002",
      residente_id: "user-residente-2",
      residente_nombre: "Luis Gómez",
      apartamento: "502",
      tipo_servicio: "electricidad",
      descripcion: "El interruptor del pasillo no enciende la luz.",
      estado: "en_proceso",
      fecha_creacion: created,
      fecha_actualizacion: created,
    },
  ];
}

async function readDemoDb(): Promise<DemoDb> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as DemoDb;
  } catch {
    const initial = { solicitudes: seedSolicitudes() };
    await writeDemoDb(initial);
    return initial;
  }
}

async function writeDemoDb(db: DemoDb): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(db, null, 2), "utf8");
}

function mapSupabaseRow(row: Record<string, unknown>): Solicitud {
  const perfil = row.perfiles as { nombre?: string } | null;
  return {
    id: String(row.id),
    residente_id: String(row.residente_id),
    residente_nombre: perfil?.nombre ?? "Residente",
    apartamento: String(row.apartamento),
    tipo_servicio: row.tipo_servicio as Solicitud["tipo_servicio"],
    descripcion: String(row.descripcion),
    estado: row.estado as Solicitud["estado"],
    fecha_creacion: String(row.fecha_creacion),
    fecha_actualizacion: String(row.fecha_actualizacion),
  };
}

export async function listarSolicitudes(
  usuario: UsuarioSesion,
  token: string,
  estado?: string | null,
): Promise<Solicitud[]> {
  if (isSupabaseConfigured()) {
    const client = createUserClient(token);
    let query = client
      .from("solicitudes")
      .select("*, perfiles!solicitudes_residente_id_fkey(nombre)")
      .order("fecha_creacion", { ascending: false });

    if (usuario.rol === "residente") {
      query = query.eq("residente_id", usuario.id);
    }
    if (estado) {
      query = query.eq("estado", estado);
    }

    const { data, error } = await query;
    if (error) {
      throw new AppError(500, "No se pudieron consultar las solicitudes.", "ERROR_CONSULTA");
    }
    return (data ?? []).map((row) => mapSupabaseRow(row as Record<string, unknown>));
  }

  const db = await readDemoDb();
  return db.solicitudes
    .filter((item) => puedeVerSolicitud(usuario, item.residente_id))
    .filter((item) => (estado ? item.estado === estado : true))
    .sort((a, b) => b.fecha_creacion.localeCompare(a.fecha_creacion));
}

export async function obtenerSolicitud(
  usuario: UsuarioSesion,
  token: string,
  id: string,
): Promise<Solicitud> {
  const solicitudes = await listarSolicitudes(usuario, token);
  const found = solicitudes.find((item) => item.id === id);
  if (!found) {
    const exists = await existeSolicitud(token, id);
    if (!exists) {
      throw new AppError(404, "La solicitud no existe.", "NO_ENCONTRADA");
    }
    throw new AppError(403, "No puedes consultar esta solicitud.", "SIN_PERMISO");
  }
  return found;
}

async function existeSolicitud(token: string, id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const client = createUserClient(token);
    const { data } = await client.from("solicitudes").select("id").eq("id", id).maybeSingle();
    return Boolean(data);
  }
  const db = await readDemoDb();
  return db.solicitudes.some((item) => item.id === id);
}

export async function crearSolicitud(
  usuario: UsuarioSesion,
  token: string,
  input: CrearSolicitudInput,
): Promise<Solicitud> {
  assertResidente(usuario);
  const datos = validarNuevaSolicitud(input);

  if (!usuario.apartamento) {
    throw new AppError(400, "El residente no tiene un apartamento asociado.", "PERFIL_INCOMPLETO");
  }

  if (isSupabaseConfigured()) {
    const client = createUserClient(token);
    const { data, error } = await client
      .from("solicitudes")
      .insert({
        residente_id: usuario.id,
        apartamento: usuario.apartamento,
        tipo_servicio: datos.tipo_servicio,
        descripcion: datos.descripcion,
        estado: "pendiente",
      })
      .select("*, perfiles!solicitudes_residente_id_fkey(nombre)")
      .single();

    if (error || !data) {
      throw new AppError(500, "No se pudo registrar la solicitud.", "ERROR_REGISTRO");
    }
    return mapSupabaseRow(data as Record<string, unknown>);
  }

  const db = await readDemoDb();
  const created = nowIso();
  const solicitud: Solicitud = {
    id: randomUUID(),
    residente_id: usuario.id,
    residente_nombre: usuario.nombre,
    apartamento: usuario.apartamento,
    tipo_servicio: datos.tipo_servicio,
    descripcion: datos.descripcion,
    estado: "pendiente",
    fecha_creacion: created,
    fecha_actualizacion: created,
  };
  db.solicitudes.unshift(solicitud);
  await writeDemoDb(db);
  return solicitud;
}

export async function actualizarEstado(
  usuario: UsuarioSesion,
  token: string,
  id: string,
  estadoNuevo: unknown,
): Promise<Solicitud> {
  assertAdministrador(usuario);
  const actual = await obtenerSolicitud(usuario, token, id);
  const estado = validarTransicionEstado(actual.estado, estadoNuevo);

  if (isSupabaseConfigured()) {
    const client = createUserClient(token);
    const { data, error } = await client
      .from("solicitudes")
      .update({ estado })
      .eq("id", id)
      .select("*, perfiles!solicitudes_residente_id_fkey(nombre)")
      .single();

    if (error || !data) {
      throw new AppError(500, "No se pudo actualizar la solicitud.", "ERROR_ACTUALIZACION");
    }
    return mapSupabaseRow(data as Record<string, unknown>);
  }

  const db = await readDemoDb();
  const index = db.solicitudes.findIndex((item) => item.id === id);
  if (index < 0) {
    throw new AppError(404, "La solicitud no existe.", "NO_ENCONTRADA");
  }

  db.solicitudes[index] = {
    ...db.solicitudes[index],
    estado: estado as EstadoSolicitud,
    fecha_actualizacion: nowIso(),
  };
  await writeDemoDb(db);
  return db.solicitudes[index];
}
