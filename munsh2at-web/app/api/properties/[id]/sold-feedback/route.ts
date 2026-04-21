import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api-config";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const response = await fetch(`${API_BASE_URL}/api/properties/${id}/sold-feedback`, {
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
        message: text || "The backend returned an unexpected response while saving the rating.",
      },
      { status: response.status },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error
          ? error.message
          : "Could not reach the backend while saving the rating.",
      },
      { status: 502 },
    );
  }
}
