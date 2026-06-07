import { NextRequest, NextResponse } from "next/server";
import { verifyToken, JwtPayload } from "./auth";

export type AuthResult =
  | { success: true; user: JwtPayload }
  | { success: false; response: NextResponse };

function extractToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7);
}

export function requireAuth(request: NextRequest): AuthResult {
  const token = extractToken(request);
  if (!token) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  try {
    const user = verifyToken(token);
    return { success: true, user };
  } catch {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      ),
    };
  }
}

export function requireAdmin(request: NextRequest): AuthResult {
  const auth = requireAuth(request);
  if (!auth.success) return auth;

  if (auth.user.role !== "ADMIN") {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Admin access required" },
        { status: 403 }
      ),
    };
  }

  return auth;
}

export function requireAssistant(request: NextRequest): AuthResult {
  const auth = requireAuth(request);
  if (!auth.success) return auth;

  if (auth.user.role !== "ASSISTANT") {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Assistant access required" },
        { status: 403 }
      ),
    };
  }

  return auth;
}
