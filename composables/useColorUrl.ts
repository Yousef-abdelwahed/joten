/**
 * Color detail URLs: /colors/{id}/{slug}
 * Data is always fetched by id; slug is for SEO/canonical URLs only.
 * Prefer backend `seo_url` when present; otherwise slugify the color name.
 */

import { slugifyProductName } from "./useProductUrl";

type ColorUrlSource = {
  id?: string | number | null;
  seo_url?: string | null;
  slug?: string | null;
  name?: string | null;
  title?: string | null;
  nameAr?: string | null;
  nameEn?: string | null;
} | null | undefined;

const normalizeSeoSegment = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";

  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const pathname = new URL(trimmed).pathname;
      const segment = pathname.split("/").filter(Boolean).pop() || "";
      return decodeURIComponent(segment);
    }
  } catch {
    // Fall through and treat as a plain slug/name.
  }

  const pathParts = trimmed.split("/").filter(Boolean);
  return pathParts.length ? pathParts[pathParts.length - 1] : trimmed;
};

export const slugifyColorName = (
  name: string | null | undefined = "",
) => slugifyProductName(name) || "color";

export const getColorSlug = (color: ColorUrlSource) => {
  const seoUrl =
    color?.seo_url != null ? normalizeSeoSegment(String(color.seo_url)) : "";
  if (seoUrl) {
    return slugifyColorName(seoUrl);
  }

  const apiSlug =
    color?.slug != null ? normalizeSeoSegment(String(color.slug)) : "";
  if (apiSlug) {
    return slugifyColorName(apiSlug);
  }

  return slugifyColorName(
    color?.name || color?.title || color?.nameAr || color?.nameEn || "",
  );
};

export const getColorPath = (
  color: ColorUrlSource,
  fallbackId?: string | number | null,
) => {
  const id = color?.id ?? fallbackId;
  if (id == null || id === "") {
    return "/colors";
  }

  return `/colors/${id}/${getColorSlug(color)}`;
};

export const getColorPathById = (
  id: string | number | null | undefined,
  slugOrName?: string | null,
) => {
  if (id == null || id === "") {
    return "/colors";
  }

  return `/colors/${id}/${slugifyColorName(slugOrName || "color")}`;
};

export const useColorUrl = () => {
  return {
    slugifyColorName,
    getColorSlug,
    getColorPath,
    getColorPathById,
  };
};
