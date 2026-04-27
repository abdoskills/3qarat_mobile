import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api-config";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await fetch(`${API_BASE_URL}/api/client-auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json({
        message:
          payload?.message ??
          payload?.errors?.email?.[0] ??
          payload?.errors?.phone?.[0] ??
          "تعذر إنشاء الحساب.",
      }, { status: response.status });
    }

    const cookieStore = await cookies();
    cookieStore.set("client_account_token", payload.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: false,
    });

    return NextResponse.json({
      user: payload.user,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      message: error instanceof Error && error.message.includes("fetch failed")
        ? "تعذر الاتصال بالخادم. تأكد أن Laravel يعمل على المنفذ 8000."
        : "تعذر إنشاء الحساب.",
    }, { status: 502 });
  }
}
