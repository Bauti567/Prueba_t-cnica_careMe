import { getUsuarioFromRequest } from "@/lib/auth";
import { emptyResponse, errorResponse, getBearerToken, jsonResponse } from "@/lib/http";
import { obtenerSolicitud } from "@/lib/store";

export async function OPTIONS() {
  return emptyResponse();
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    const token = getBearerToken(request) ?? "";
    const { id } = await context.params;
    const solicitud = await obtenerSolicitud(usuario, token, id);
    return jsonResponse({ data: solicitud });
  } catch (error) {
    return errorResponse(error);
  }
}
