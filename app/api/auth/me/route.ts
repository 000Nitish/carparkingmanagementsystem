import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/middleware";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (!auth.success) return auth.response;

  return NextResponse.json({
    success: true,
    data: {
      id: auth.user.userId,
      name: auth.user.name,
      email: auth.user.email,
      role: auth.user.role,
    },
  });
}
