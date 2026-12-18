import { getUsuarioFromRequest } from "@/lib/auth";
import { emptyResponse, errorResponse, getBearerToken, jsonResponse } from "@/lib/http";
import { cambiarPassword } from "@/lib/profile";

export async function OPTIONS() {
  return emptyResponse();
}

export async function PATCH(request: Request) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    const token = getBearerToken(request) ?? "";
    const body = (await request.json()) as {
      password_actual?: unknown;
      password_nueva?: unknown;
    };
    await cambiarPassword(usuario, token, body.password_actual, body.password_nueva);
    return jsonResponse({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
