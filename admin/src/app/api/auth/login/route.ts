import { loginWithCredentials } from "@/lib/auth";
import { errorResponse, jsonResponse } from "@/lib/http";

export async function OPTIONS() {
  const { emptyResponse } = await import("@/lib/http");
  return emptyResponse();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    const result = await loginWithCredentials(body.email, body.password);
    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
