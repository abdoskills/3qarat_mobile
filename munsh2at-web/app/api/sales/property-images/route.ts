import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { API_BASE_URL } from "@/lib/api-config";

export async function POST(request: Request) {
  const token = (await cookies()).get("sales_workspace_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const response = await fetch(`${API_BASE_URL}/api/sales-property-images`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const payload = await response.json().catch(() => null);

  return NextResponse.json(payload ?? {}, { status: response.status });
}
