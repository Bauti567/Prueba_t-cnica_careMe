import { getUsuarioFromRequest } from "@/lib/auth";
import { emptyResponse, errorResponse, getBearerToken, jsonResponse } from "@/lib/http";
import { actualizarPerfil } from "@/lib/profile";

export async function OPTIONS() {
  return emptyResponse();
}

export async function PATCH(request: Request) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    const token = getBearerToken(request) ?? "";
    const body = (await request.json()) as { nombre?: unknown; email?: unknown };
    const data = await actualizarPerfil(usuario, token, body);
    return jsonResponse({ data });
  } catch (error) {
    return errorResponse(error);
  }
}
