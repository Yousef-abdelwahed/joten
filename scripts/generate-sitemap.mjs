/**
 * Static sitemap generator with slug cache + rate-limit friendly API calls.
 * Run: node scripts/generate-sitemap.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITEMAP_PATH = path.join(ROOT, "public", "sitemap.xml");
const CACHE_PATH = path.join(__dirname, ".sitemap-slug-cache.json");
const BASE_URL = "https://arabianpaints.sa";
const API_BASE = "https://dashboard.arabianpaints.sa/api/";
const LASTMOD = "2026-08-17";
const LOCALES = ["ar", "en"];
const REQUEST_DELAY_MS = 1200;
const RETRY_DELAY_MS = 12000;
const MAX_RETRIES = 5;

const slugify = (name = "") => {
  const slug = String(name || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "product";
};

const normalizeSeoSegment = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const segment =
        new URL(trimmed).pathname.split("/").filter(Boolean).pop() || "";
      return decodeURIComponent(segment);
    }
  } catch {
    // ignore
  }
  const pathParts = trimmed.split("/").filter(Boolean);
  return pathParts.length ? pathParts[pathParts.length - 1] : trimmed;
};

const getSlug = (item, fallback = "product") => {
  const seo = item?.seo_url != null ? normalizeSeoSegment(item.seo_url) : "";
  if (seo) return slugify(seo);
  const apiSlug = item?.slug != null ? normalizeSeoSegment(item.slug) : "";
  if (apiSlug) return slugify(apiSlug);
  return slugify(item?.name || item?.title || fallback);
};

const STATIC_PAGES = [
  { path: "", priority: "1.0", changefreq: "monthly" },
  { path: "about-site", priority: "0.7", changefreq: "monthly" },
  { path: "articles", priority: "0.7", changefreq: "monthly" },
  { path: "services", priority: "0.8", changefreq: "monthly" },
  { path: "services/book-service", priority: "0.7", changefreq: "monthly" },
  { path: "best-selling-color", priority: "0.9", changefreq: "monthly" },
  { path: "categories", priority: "0.9", changefreq: "monthly" },
  { path: "colors", priority: "0.9", changefreq: "monthly" },
  { path: "colors/trending", priority: "0.8", changefreq: "weekly" },
  { path: "colors/catalogs", priority: "0.8", changefreq: "weekly" },
  { path: "contact-us", priority: "0.7", changefreq: "monthly" },
  { path: "faq", priority: "0.7", changefreq: "monthly" },
  { path: "our-works", priority: "0.7", changefreq: "monthly" },
  { path: "products", priority: "0.9", changefreq: "monthly" },
  { path: "products/jotun-experts", priority: "0.8", changefreq: "monthly" },
  { path: "terms", priority: "0.7", changefreq: "monthly" },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const loadCache = () => {
  if (!fs.existsSync(CACHE_PATH)) {
    return { products: { ar: {}, en: {} }, colors: {} };
  }
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch {
    return { products: { ar: {}, en: {} }, colors: {} };
  }
};

const saveCache = (cache) => {
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), "utf8");
};

const apiFetch = async (endpoint, lang) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      lang,
      Accept: "application/json",
    },
  });
  const json = await response.json();
  if (
    json?.key === "exception" &&
    String(json?.msg || "").includes("Too Many Attempts")
  ) {
    throw new Error("RATE_LIMIT");
  }
  if (json?.key !== "success") {
    throw new Error(json?.msg || `HTTP ${response.status}`);
  }
  return json.data;
};

const fetchProductSlug = async (id, lang, cache) => {
  if (cache.products[lang][id]) {
    return cache.products[lang][id];
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const data = await apiFetch(`product-details/${id}`, lang);
      const product = data?.product || data;
      const slug = getSlug(product, "product");
      cache.products[lang][id] = slug;
      saveCache(cache);
      return slug;
    } catch (error) {
      if (error.message === "RATE_LIMIT" && attempt < MAX_RETRIES) {
        console.warn(
          `Rate limited on product ${id} (${lang}), retry ${attempt}/${MAX_RETRIES}...`,
        );
        await sleep(RETRY_DELAY_MS);
        continue;
      }
      console.warn(`Product ${id} (${lang}): ${error.message}`);
      return cache.products[lang][id] || "product";
    } finally {
      await sleep(REQUEST_DELAY_MS);
    }
  }

  return cache.products[lang][id] || "product";
};

const parseExistingSitemap = () => {
  const xml = fs.readFileSync(SITEMAP_PATH, "utf8");
  const categoryIds = new Set();
  const subcategoryIds = new Set();
  const productIds = new Set();

  for (const match of xml.matchAll(
    /<loc>https:\/\/arabianpaints\.sa\/(?:ar|en)\/([^<]+)<\/loc>/g,
  )) {
    const segment = match[1];
    if (/^category\/(\d+)$/.test(segment))
      categoryIds.add(segment.split("/")[1]);
    if (/^subcategory\/(\d+)$/.test(segment))
      subcategoryIds.add(segment.split("/")[1]);
    if (/^products\/(\d+)(?:\/|$)/.test(segment))
      productIds.add(segment.split("/")[1]);
  }

  return {
    categoryIds: [...categoryIds].sort((a, b) => Number(a) - Number(b)),
    subcategoryIds: [...subcategoryIds].sort((a, b) => Number(a) - Number(b)),
    productIds: [...productIds].sort((a, b) => Number(a) - Number(b)),
  };
};

const buildUrlEntry = (loc, priority, changefreq) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

const run = async () => {
  const cache = loadCache();
  const { categoryIds, subcategoryIds, productIds } = parseExistingSitemap();

  const colorsPayload = await apiFetch("all-colors", "ar");
  const colors = Array.isArray(colorsPayload)
    ? colorsPayload
    : colorsPayload?.colors || [];
  for (const color of colors) {
    cache.colors[color.id] = getSlug(color, "color");
  }
  saveCache(cache);

  for (const locale of LOCALES) {
    for (const id of productIds) {
      await fetchProductSlug(id, locale, cache);
    }
  }

  const entries = [];

  for (const locale of LOCALES) {
    for (const page of STATIC_PAGES) {
      const pathSuffix = page.path ? `/${page.path}` : "";
      entries.push(
        buildUrlEntry(
          `${BASE_URL}/${locale}${pathSuffix}`,
          page.priority,
          page.changefreq,
        ),
      );
    }

    for (const id of categoryIds) {
      entries.push(
        buildUrlEntry(`${BASE_URL}/${locale}/category/${id}`, "0.8", "weekly"),
      );
    }

    for (const id of subcategoryIds) {
      entries.push(
        buildUrlEntry(
          `${BASE_URL}/${locale}/subcategory/${id}`,
          "0.8",
          "weekly",
        ),
      );
    }

    for (const color of colors) {
      const slug = cache.colors[color.id] || getSlug(color, "color");
      entries.push(
        buildUrlEntry(
          `${BASE_URL}/${locale}/colors/${color.id}/${slug}`,
          "0.8",
          "weekly",
        ),
      );
    }

    for (const id of productIds) {
      const slug = cache.products[locale][id] || "product";
      entries.push(
        buildUrlEntry(
          `${BASE_URL}/${locale}/products/${id}/${slug}`,
          "0.8",
          "weekly",
        ),
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;

  fs.writeFileSync(SITEMAP_PATH, xml, "utf8");

  const fallbackCount = entries.filter((entry) =>
    entry.includes("/product</loc>"),
  ).length;
  console.log(`Wrote ${entries.length} URLs to ${SITEMAP_PATH}`);
  console.log(`Product slug fallbacks remaining: ${fallbackCount}`);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
