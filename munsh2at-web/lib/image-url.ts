import { API_BASE_URL } from "@/lib/api-config";
import { Property } from "@/types/api";

export const PROPERTY_PLACEHOLDER_IMAGE = "/property-placeholder.svg";

function joinWithApiBase(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedPath.startsWith("/storage/") ? normalizedPath : `${API_BASE_URL}${normalizedPath}`;
}

function shouldUseApiBase(hostname: string): boolean {
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname.endsWith(".local");
}

export function normalizeImageUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    return null;
  }

  if (
    trimmedUrl.startsWith("http://") ||
    trimmedUrl.startsWith("https://")
  ) {
    try {
      const parsedUrl = new URL(trimmedUrl);

      if (shouldUseApiBase(parsedUrl.hostname) && parsedUrl.pathname.startsWith("/storage/")) {
        return parsedUrl.pathname;
      }
    } catch {
      return trimmedUrl;
    }

    return trimmedUrl;
  }

  if (
    trimmedUrl.startsWith("data:") ||
    trimmedUrl.startsWith("blob:")
  ) {
    return trimmedUrl;
  }

  if (trimmedUrl.startsWith("//")) {
    return `https:${trimmedUrl}`;
  }

  return joinWithApiBase(trimmedUrl);
}

export function normalizeImageUrls(urls: string[] | null | undefined): string[] {
  if (!Array.isArray(urls)) {
    return [];
  }

  return urls
    .map((url) => normalizeImageUrl(url))
    .filter((url): url is string => Boolean(url));
}

export function isOptimizerSafeImageUrl(url: string | null | undefined): boolean {
  if (!url) {
    return true;
  }

  try {
    const parsedUrl = new URL(url, "http://localhost");
    return !shouldUseApiBase(parsedUrl.hostname);
  } catch {
    return true;
  }
}

export function normalizePropertyImages(property: Property): Property {
  const imageUrls = normalizeImageUrls(property.image_urls);
  const coverImage = normalizeImageUrl(property.cover_image) ?? imageUrls[0] ?? null;

  return {
    ...property,
    cover_image: coverImage,
    image_urls: imageUrls,
  };
}
