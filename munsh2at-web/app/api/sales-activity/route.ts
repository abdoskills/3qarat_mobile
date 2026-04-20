import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await fetch(`${API_BASE_URL}/api/sales-activity`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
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
        message: text || "The backend returned an unexpected response while tracking activity.",
      },
      { status: response.status },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error
          ? error.message
          : "Could not reach the backend while tracking activity.",
      },
      { status: 502 },
    );
  }
}
