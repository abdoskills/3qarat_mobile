import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api-config";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value ?? cookieStore.get("admin_workspace_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const incomingFormData = await request.formData();
  const upstreamFormData = new FormData();

  for (const [key, value] of incomingFormData.entries()) {
    if (value instanceof File) {
      const fieldName = key === "images" ? "images[]" : key;
      upstreamFormData.append(fieldName, value, value.name);
      continue;
    }

    upstreamFormData.append(key, value);
  }

  const response = await fetch(`${API_BASE_URL}/api/sales-property-images`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: upstreamFormData,
  });

  const rawBody = await response.text();
  let payload: Record<string, unknown> | null = null;

  try {
    payload = rawBody ? JSON.parse(rawBody) as Record<string, unknown> : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    return NextResponse.json({
      message:
        (typeof payload?.message === "string" && payload.message) ||
        rawBody ||
        `Image upload failed (HTTP ${response.status}).`,
    }, { status: response.status });
  }

  if (!Array.isArray(payload?.image_urls)) {
    return NextResponse.json({
      message: "Image upload succeeded, but the API did not return image URLs.",
      details: rawBody || null,
    }, { status: 502 });
  }

  return NextResponse.json(payload, { status: response.status });
}
