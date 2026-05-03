export async function deleteProperty(id: number|string, authToken?: string): Promise<{ message: string }> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/properties/${id}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
  }, WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.message || "تعذر حذف العقار.");
  }
  return body as { message: string };
}
import { AdminUser, LeadResponse, Property, SalesActivityFeedResponse, SalesDashboardResponse, SalesMonthlySummaryResponse, SalesPropertiesListResponse, SalesWorkspaceActivity, SalesWorkspaceProperty } from "@/types/api";
import { API_BASE_URL, REVALIDATE_SECONDS } from "@/lib/api-config";
import { normalizeImageUrls, normalizePropertyImages } from "@/lib/image-url";
const READ_REQUEST_TIMEOUT_MS = 10000;
const WRITE_REQUEST_TIMEOUT_MS = 20000;
const FILE_UPLOAD_REQUEST_TIMEOUT_MS = 120000;
const ADMIN_WRITE_REQUEST_TIMEOUT_MS = 0;
const PUBLIC_READ_REVALIDATE_SECONDS = 15;

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs?: number,
) {
  if (!timeoutMs || timeoutMs <= 0) {
    return fetch(input, init);
  }

  const controller = new AbortController();
  let didTimeout = false;
  const timeout = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (
      didTimeout ||
      (error instanceof Error && (
        error.name === "AbortError" ||
        error.message.includes("aborted")
      ))
    ) {
      throw new Error("استغرق الطلب وقتًا طويلًا وتم إيقافه. حاول مرة أخرى.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getProperties(): Promise<Property[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/properties`, {
    next: { revalidate: PUBLIC_READ_REVALIDATE_SECONDS },
  }, READ_REQUEST_TIMEOUT_MS);

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error("تعذر تحميل العقارات.");
  }

  const body = await response.json();

  if (Array.isArray(body)) {
    return (body as Property[]).map(normalizePropertyImages);
  }

  if (Array.isArray(body?.data)) {
    return (body.data as Property[]).map(normalizePropertyImages);
  }

  return [];
}

export async function getProperty(id: string): Promise<Property | null> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/properties/${id}`, {
    next: { revalidate: PUBLIC_READ_REVALIDATE_SECONDS },
  }, READ_REQUEST_TIMEOUT_MS);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("تعذر تحميل تفاصيل العقار.");
  }

  const body = await response.json();

  if (body?.data && typeof body.data === "object") {
    return normalizePropertyImages(body.data as Property);
  }

  return normalizePropertyImages(body as Property);
}

export async function createLead(payload: {
  client_name: string;
  client_phone: string;
  client_note?: string;
  property_id: number;
}): Promise<{ message: string; lead: LeadResponse }> {
  const response = await fetchWithTimeout(`/api/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || body?.errors?.property_id?.[0] || "تعذر إرسال الاستفسار.");
  }

  return body;
}

export async function submitSoldLeadFeedback(
  propertyId: number,
  payload: {
    client_name: string;
    client_phone: string;
    rating: number;
    feedback?: string;
  },
): Promise<{ message: string }> {
  const response = await fetchWithTimeout(`/api/properties/${propertyId}/sold-feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || "تعذر حفظ تقييمك.");
  }

  return body as { message: string };
}

export async function getSalesDashboard(authToken?: string): Promise<SalesDashboardResponse> {
  if (!authToken) {
    throw new Error("Missing sales auth token.");
  }

  const response = await fetchWithTimeout(`${API_BASE_URL}/api/sales-dashboard`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });

  const rawBody = await response.text();
  let body: Record<string, unknown> | null = null;

  try {
    body = rawBody ? JSON.parse(rawBody) as Record<string, unknown> : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(
      (typeof body?.message === "string" && body.message) ||
      rawBody ||
      `تعذر تحميل لوحة المبيعات (HTTP ${response.status}).`,
    );
  }

  return body as SalesDashboardResponse;
}

export async function getSalesPropertiesList(authToken?: string): Promise<SalesWorkspaceProperty[]> {
  if (!authToken) {
    throw new Error("Missing sales auth token.");
  }

  const response = await fetchWithTimeout(`${API_BASE_URL}/api/sales-properties-list`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });

  const rawBody = await response.text();
  let body: SalesPropertiesListResponse | Record<string, unknown> | null = null;

  try {
    body = rawBody ? JSON.parse(rawBody) as SalesPropertiesListResponse : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(
      (typeof body === "object" && body !== null && "message" in body && typeof body.message === "string" && body.message) ||
      rawBody ||
      `تعذر تحميل عقارات المبيعات (HTTP ${response.status}).`,
    );
  }

  return Array.isArray((body as SalesPropertiesListResponse | null)?.properties)
    ? (body as SalesPropertiesListResponse).properties
    : [];
}

export async function getSalesActivityFeed(authToken?: string): Promise<SalesWorkspaceActivity[]> {
  if (!authToken) {
    throw new Error("Missing sales auth token.");
  }

  const response = await fetchWithTimeout(`${API_BASE_URL}/api/sales-activity-feed`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });

  const rawBody = await response.text();
  let body: SalesActivityFeedResponse | Record<string, unknown> | null = null;

  try {
    body = rawBody ? JSON.parse(rawBody) as SalesActivityFeedResponse : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(
      (typeof body === "object" && body !== null && "message" in body && typeof body.message === "string" && body.message) ||
      rawBody ||
      `تعذر تحميل نشاط المبيعات (HTTP ${response.status}).`,
    );
  }

  return Array.isArray((body as SalesActivityFeedResponse | null)?.property_activity)
    ? (body as SalesActivityFeedResponse).property_activity
    : [];
}

export async function getSalesMonthlySummary(authToken: string | undefined, month: string): Promise<SalesMonthlySummaryResponse> {
  if (!authToken) {
    throw new Error("Missing sales auth token.");
  }

  const response = await fetchWithTimeout(`${API_BASE_URL}/api/sales-monthly-summary?month=${encodeURIComponent(month)}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });

  const rawBody = await response.text();
  let body: Record<string, unknown> | null = null;

  try {
    body = rawBody ? JSON.parse(rawBody) as Record<string, unknown> : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(
      (typeof body?.message === "string" && body.message) ||
      rawBody ||
      `تعذر تحميل ملخص المبيعات الشهري (HTTP ${response.status}).`,
    );
  }

  return body as SalesMonthlySummaryResponse;
}

export async function trackSalesActivity(payload: {
  property_id: number;
  event_type: "property_viewed" | "inquiry_opened" | "inquiry_submitted" | "property_link_visited";
  visitor_name?: string;
  visitor_phone?: string;
  meta?: Record<string, string | number | boolean | null>;
}): Promise<void> {
  const response = await fetchWithTimeout(`/api/sales-activity`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || body?.errors?.property_id?.[0] || "تعذر تسجيل النشاط.");
  }
}

export async function createSalesProperty(payload: {
  title: string;
  price: number;
  location?: string;
  area?: string;
  bedrooms?: number;
  bathrooms?: number;
  garage?: number;
  broker_name?: string;
  broker_id?: number;
  description?: string;
  image_urls?: string[];
}): Promise<{ message: string }> {
  const response = await fetchWithTimeout(`/api/sales/properties`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || "تعذر إضافة العقار.");
  }

  return body as { message: string };
}

export async function uploadSalesPropertyImages(files: File[]): Promise<string[]> {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images[]", file);
  });

  const response = await fetchWithTimeout("/api/sales/property-images", {
    method: "POST",
    body: formData,
  }, FILE_UPLOAD_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || body?.errors?.images?.[0] || body?.errors?.["images.0"]?.[0] || "تعذر رفع الصور.");
  }

  const imageUrls = normalizeImageUrls(Array.isArray(body?.image_urls) ? body.image_urls : []);

  if (imageUrls.length === 0) {
    throw new Error("اكتمل الرفع، لكن لم ترجع روابط الصور.");
  }

  return imageUrls;
}

export async function getAdminUsers(authToken?: string): Promise<AdminUser[]> {
  if (!authToken) {
    throw new Error("Missing admin auth token.");
  }

  const response = await fetchWithTimeout(`${API_BASE_URL}/api/admin-users`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("تعذر تحميل المستخدمين.");
  }

  const body = await response.json();

  return Array.isArray(body?.users) ? body.users : [];
}

export async function createAdminUser(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: "admin" | "sales";
  is_active: boolean;
}): Promise<AdminUser> {
  const response = await fetchWithTimeout("/api/admin/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, ADMIN_WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || body?.errors?.email?.[0] || "تعذر إنشاء المستخدم.");
  }

  return body.user as AdminUser;
}

export async function updateAdminUser(
  userId: number,
  payload: {
    name: string;
    email: string;
    phone?: string;
    password?: string;
    role: "admin" | "sales";
    is_active: boolean;
  },
): Promise<AdminUser> {
  const response = await fetchWithTimeout(`/api/admin/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }, ADMIN_WRITE_REQUEST_TIMEOUT_MS);

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || body?.errors?.email?.[0] || "تعذر تحديث المستخدم.");
  }

  return body.user as AdminUser;
}

export { API_BASE_URL, REVALIDATE_SECONDS };
