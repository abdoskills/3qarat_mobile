import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api";

export async function POST(request: Request) {
  const body = await request.json();
  const response = await fetch(`${API_BASE_URL}/api/sales-auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    return NextResponse.json({
      message: payload?.message ?? "فشل تسجيل الدخول.",
    }, { status: response.status });
  }

  const cookieStore = await cookies();
  cookieStore.set("sales_workspace_token", payload.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: false,
  });

  return NextResponse.json({
    user: payload.user,
  });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("sales_workspace_token");

  return NextResponse.json({
    message: "تم تسجيل الخروج.",
  });
}
