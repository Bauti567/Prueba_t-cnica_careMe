import AsyncStorage from "@react-native-async-storage/async-storage";
import type { UsuarioSesion } from "./types";

const TOKEN_KEY = "careme.mobile.token";
const USER_KEY = "careme.mobile.usuario";

export async function saveSession(token: string, usuario: UsuarioSesion): Promise<void> {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(usuario)],
  ]);
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function updateStoredUser(usuario: UsuarioSesion): Promise<void> {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export async function getStoredUser(): Promise<UsuarioSesion | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UsuarioSesion;
  } catch {
    return null;
  }
}
