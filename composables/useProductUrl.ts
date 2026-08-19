/**
 * Product detail URLs: /products/{id}/{slug}
 * Data is always fetched by id; slug is for SEO/canonical URLs only.
 * Prefer backend `seo_url` when present; otherwise slugify the product name.
 */

type ProductUrlSource = {
  id?: string | number | null;
  seo_url?: string | null;
  slug?: string | null;
  name?: string | null;
  title?: string | null;
} | null | undefined;

const normalizeSeoSegment = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";

  // Accept full paths/URLs from API and keep the last segment only.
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

export const slugifyProductName = (name: string | null | undefined = "") => {
  const slug = String(name || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || "product";
};

export const getProductSlug = (product: ProductUrlSource) => {
  const seoUrl =
    product?.seo_url != null ? normalizeSeoSegment(String(product.seo_url)) : "";
  if (seoUrl) {
    return slugifyProductName(seoUrl);
  }

  const apiSlug =
    product?.slug != null ? normalizeSeoSegment(String(product.slug)) : "";
  if (apiSlug) {
    return slugifyProductName(apiSlug);
  }

  return slugifyProductName(product?.name || product?.title || "");
};

export const getProductPath = (
  product: ProductUrlSource,
  fallbackId?: string | number | null,
) => {
  const id = product?.id ?? fallbackId;
  if (id == null || id === "") {
    return "/products";
  }

  return `/products/${id}/${getProductSlug(product)}`;
};

export const getProductPathById = (
  id: string | number | null | undefined,
  slugOrName?: string | null,
) => {
  if (id == null || id === "") {
    return "/products";
  }

  return `/products/${id}/${slugifyProductName(slugOrName || "product")}`;
};

export const useProductUrl = () => {
  return {
    slugifyProductName,
    getProductSlug,
    getProductPath,
    getProductPathById,
  };
};
