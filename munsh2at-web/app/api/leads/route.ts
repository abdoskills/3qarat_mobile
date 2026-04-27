import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { API_BASE_URL } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = (await cookies()).get("client_account_token")?.value;
    const response = await fetch(`${API_BASE_URL}/api/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const payload = await response.json().catch(() => null);

    if (payload !== null) {
      return NextResponse.json(payload, { status: response.status });
    }

    const text = await response.text().catch(() => "");

    return NextResponse.json(
      {
        message: text || "رجع الخادم استجابة غير متوقعة أثناء إنشاء الاستفسار.",
      },
      { status: response.status },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error
          ? error.message
          : "تعذر الاتصال بالخادم أثناء إنشاء الاستفسار.",
      },
      { status: 502 },
    );
  }
}
