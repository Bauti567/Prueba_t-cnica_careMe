import { NextResponse } from "next/server";
import { isAppError } from "./errors";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function jsonResponse(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

export function emptyResponse(status = 204): NextResponse {
  return new NextResponse(null, { status, headers: CORS_HEADERS });
}

export function errorResponse(error: unknown): NextResponse {
  if (isAppError(error)) {
    return jsonResponse({ error: error.message, code: error.code }, error.status);
  }

  console.error(error);
  return jsonResponse(
    { error: "Ocurrió un error inesperado.", code: "ERROR_INTERNO" },
    500,
  );
}

export function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}
