import { getUsuarioFromRequest } from "@/lib/auth";
import { emptyResponse, errorResponse, getBearerToken, jsonResponse } from "@/lib/http";
import { actualizarEstado } from "@/lib/store";

export async function OPTIONS() {
  return emptyResponse();
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    const token = getBearerToken(request) ?? "";
    const { id } = await context.params;
    const body = (await request.json()) as { estado?: unknown };
    const solicitud = await actualizarEstado(usuario, token, id, body.estado);
    return jsonResponse({ data: solicitud });
  } catch (error) {
    return errorResponse(error);
  }
}
