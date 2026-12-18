import { getUsuarioFromRequest } from "@/lib/auth";
import { emptyResponse, errorResponse, jsonResponse } from "@/lib/http";

export async function OPTIONS() {
  return emptyResponse();
}

export async function GET(request: Request) {
  try {
    const usuario = await getUsuarioFromRequest(request);
    return jsonResponse({ usuario });
  } catch (error) {
    return errorResponse(error);
  }
}
