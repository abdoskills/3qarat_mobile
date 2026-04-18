import { Property, LeadResponse } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:8000";
const READ_REQUEST_TIMEOUT_MS = 2500;
const WRITE_REQUEST_TIMEOUT_MS = 8000;
const REVALIDATE_SECONDS = 300;

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs: number,
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function getProperties(): Promise<Property[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/properties`, {
    next: { revalidate: REVALIDATE_SECONDS },
  }, READ_REQUEST_TIMEOUT_MS);

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error("Failed to load properties.");
  }

  return response.json();
}

export async function getProperty(id: string): Promise<Property | null> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/properties/${id}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  }, READ_REQUEST_TIMEOUT_MS);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load property details.");
  }

  return response.json();
}

export async function createLead(payload: {
  client_name: string;
  client_phone: string;
  client_note?: string;
  property_id: number;
}): Promise<{ message: string; lead: LeadResponse }> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || body?.errors?.property_id?.[0] || "Failed to submit inquiry.");
  }

  return body;
}

export { API_BASE_URL, REVALIDATE_SECONDS };
