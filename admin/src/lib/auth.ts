import { createHmac, timingSafeEqual } from "node:crypto";
import { AppError } from "./errors";
import { findDemoUserByEmail, findDemoUserById, toSesion } from "./demo-users";
import { getBearerToken } from "./http";
import { isSupabaseConfigured, getUsuarioFromSupabaseToken } from "./supabase";
import type { UsuarioSesion } from "./types";

type TokenPayload = {
  sub: string;
  exp: number;
};

function getDemoSecret(): string {
  return process.env.DEMO_AUTH_SECRET || "careme-demo-local-secret";
}

function encode(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function sign(payload: string): string {
  return createHmac("sha256", getDemoSecret()).update(payload).digest("base64url");
}

export function createDemoToken(userId: string): string {
  const payload = encode(
    JSON.stringify({
      sub: userId,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    } satisfies TokenPayload),
  );
  return `${payload}.${sign(payload)}`;
}

export async function readDemoToken(token: string): Promise<UsuarioSesion> {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    throw new AppError(401, "La sesión no es válida.", "NO_AUTENTICADO");
  }

  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    throw new AppError(401, "La sesión no es válida.", "NO_AUTENTICADO");
  }

  const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenPayload;
  if (!data.sub || data.exp < Date.now()) {
    throw new AppError(401, "La sesión expiró. Vuelve a iniciar sesión.", "NO_AUTENTICADO");
  }

  const user = await findDemoUserById(data.sub);
  if (!user) {
    throw new AppError(401, "La sesión no es válida.", "NO_AUTENTICADO");
  }

  return toSesion(user);
}

export async function loginWithCredentials(email: unknown, password: unknown) {
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new AppError(400, "Debes ingresar correo y contraseña.", "CREDENCIALES_INCOMPLETAS");
  }

  if (isSupabaseConfigured()) {
    const { loginWithSupabase } = await import("./supabase");
    return loginWithSupabase(email, password);
  }

  const user = await findDemoUserByEmail(email);
  if (!user || user.password !== password) {
    throw new AppError(401, "Las credenciales ingresadas son incorrectas.", "CREDENCIALES_INVALIDAS");
  }

  return {
    token: createDemoToken(user.id),
    usuario: toSesion(user),
  };
}

export async function getUsuarioFromRequest(request: Request): Promise<UsuarioSesion> {
  const token = getBearerToken(request);
  if (!token) {
    throw new AppError(401, "Debes iniciar sesión para continuar.", "NO_AUTENTICADO");
  }

  if (isSupabaseConfigured()) {
    return getUsuarioFromSupabaseToken(token);
  }

  return readDemoToken(token);
}
