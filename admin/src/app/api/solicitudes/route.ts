import { getUsuarioFromRequest } from "@/lib/auth";
import { esEstadoSolicitud } from "@/lib/business";
import { AppError } from "@/lib/errors";
import { emptyResponse, errorResponse, getBearerToken, jsonResponse } from "@/lib/http";
import { crearSolicitud, listarSolicitudes } from "@/lib/store";

export async function OPTIONS() {
  return emptyResponse();
}

export async function GET(request: Request) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    const token = getBearerToken(request) ?? "";
    const estado = new URL(request.url).searchParams.get("estado");

    if (estado && !esEstadoSolicitud(estado)) {
      throw new AppError(400, "El estado del filtro no es válido.", "ESTADO_INVALIDO");
    }

    const data = await listarSolicitudes(usuario, token, estado);
    return jsonResponse({ data });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    const token = getBearerToken(request) ?? "";
    const body = (await request.json()) as { tipo_servicio?: unknown; descripcion?: unknown };
    const solicitud = await crearSolicitud(usuario, token, body);
    return jsonResponse({ data: solicitud }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
