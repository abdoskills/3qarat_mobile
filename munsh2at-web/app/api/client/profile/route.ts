import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api-config";

export async function GET() {
  const token = (await cookies()).get("client_account_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "يجب تسجيل الدخول أولًا." }, { status: 401 });
  }

  const response = await fetch(`${API_BASE_URL}/api/client-auth/profile`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const payload = await response.json().catch(() => null);

  return NextResponse.json(payload ?? {}, { status: response.status });
}
