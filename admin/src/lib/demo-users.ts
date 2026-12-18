import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { UsuarioSesion } from "./types";

export type DemoUserRecord = UsuarioSesion & { password: string };

const DATA_DIR = path.join(process.cwd(), ".data");
const USERS_FILE = path.join(DATA_DIR, "usuarios.json");

export const SEED_USERS: DemoUserRecord[] = [
  {
    id: "user-residente-1",
    email: "residente@careme.local",
    password: "Careme123!",
    rol: "residente",
    nombre: "Ana Pérez",
    apartamento: "301",
  },
  {
    id: "user-residente-2",
    email: "residente2@careme.local",
    password: "Careme123!",
    rol: "residente",
    nombre: "Luis Gómez",
    apartamento: "502",
  },
  {
    id: "user-admin-1",
    email: "admin@careme.local",
    password: "Careme123!",
    rol: "administrador",
    nombre: "Carlos Admin",
    apartamento: null,
  },
];

export async function readDemoUsers(): Promise<DemoUserRecord[]> {
  try {
    const raw = await readFile(USERS_FILE, "utf8");
    return JSON.parse(raw) as DemoUserRecord[];
  } catch {
    await writeDemoUsers(SEED_USERS);
    return SEED_USERS;
  }
}

export async function writeDemoUsers(users: DemoUserRecord[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function findDemoUserByEmail(email: string): Promise<DemoUserRecord | undefined> {
  const users = await readDemoUsers();
  return users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase());
}

export async function findDemoUserById(id: string): Promise<DemoUserRecord | undefined> {
  const users = await readDemoUsers();
  return users.find((user) => user.id === id);
}

export function toSesion(user: DemoUserRecord): UsuarioSesion {
  return {
    id: user.id,
    email: user.email,
    rol: user.rol,
    nombre: user.nombre,
    apartamento: user.apartamento,
  };
}
