/**
 * Shared Schema.org JSON-LD builders and head injection helpers.
 */
import { useI18n } from "vue-i18n";
import type { BreadcrumbItem } from "~/composables/useBreadcrumb";
import { withLocalePath } from "~/composables/useLocalePath";

export const SITE_URL = "https://www.arabianpaints.sa";

export type JsonLdSchema = Record<string, unknown>;

export const stripJsonLdHtml = (value: unknown) =>
  String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

export const toAbsoluteUrl = (path = "", origin = SITE_URL) => {
  const value = String(path || "").trim();
  if (!value) return SITE_URL;

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  try {
    return new URL(value.startsWith("/") ? value : `/${value}`, origin).href;
  } catch {
    return SITE_URL;
  }
};

const compactSchema = (schema: JsonLdSchema) => {
  const entries = Object.entries(schema).filter(([, value]) => {
    if (value == null || value === "") return false;
    if (Array.isArray(value) && !value.length) return false;
    return true;
  });

  return Object.fromEntries(entries);
};

export const buildOrganizationJsonLd = (options: {
  name: string;
  url?: string;
  logo?: string | null;
}): JsonLdSchema =>
  compactSchema({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${options.url || SITE_URL}#organization`,
    name: options.name,
    url: options.url || SITE_URL,
    logo: options.logo ? toAbsoluteUrl(options.logo) : undefined,
  });

export const buildWebSiteJsonLd = (options: {
  name: string;
  url?: string;
  searchUrl?: string;
}): JsonLdSchema => {
  const siteUrl = options.url || SITE_URL;

  return compactSchema({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}#website`,
    name: options.name,
    url: siteUrl,
    publisher: {
      "@id": `${SITE_URL}#organization`,
    },
    potentialAction: options.searchUrl
      ? {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: options.searchUrl,
          },
          "query-input": "required name=search_term_string",
        }
      : undefined,
  });
};

export const buildBreadcrumbJsonLd = (
  items: BreadcrumbItem[] = [],
  options?: {
    origin?: string;
    currentUrl?: string;
  },
): JsonLdSchema | null => {
  if (!items.length) return null;

  const origin = options?.origin || SITE_URL;
  const currentUrl = options?.currentUrl;

  const itemListElement = items
    .map((item, index) => {
      const name = String(item.label || "").trim();
      if (!name) return null;

      const entry: Record<string, unknown> = {
        "@type": "ListItem",
        position: index + 1,
        name,
      };

      if (item.to) {
        entry.item = toAbsoluteUrl(item.to, origin);
      } else if (currentUrl) {
        entry.item = currentUrl;
      }

      return entry;
    })
    .filter(Boolean);

  if (!itemListElement.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
};

export const buildWebPageJsonLd = (options: {
  name: string;
  url: string;
  description?: string | null;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}): JsonLdSchema | null => {
  const name = String(options.name || "").trim();
  const url = String(options.url || "").trim();
  if (!name || !url) return null;

  return compactSchema({
    "@context": "https://schema.org",
    "@type": options.type || "WebPage",
    "@id": `${url}#webpage`,
    name,
    url,
    description: options.description
      ? stripJsonLdHtml(options.description)
      : undefined,
    isPartOf: {
      "@id": `${SITE_URL}#website`,
    },
  });
};

export const buildArticleJsonLd = (options: {
  headline: string;
  url: string;
  description?: string | null;
  image?: string | null;
  datePublished?: string | null;
  authorName?: string;
}): JsonLdSchema | null => {
  const headline = String(options.headline || "").trim();
  const url = String(options.url || "").trim();
  if (!headline || !url) return null;

  return compactSchema({
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline,
    url,
    description: options.description
      ? stripJsonLdHtml(options.description)
      : undefined,
    image: options.image ? [toAbsoluteUrl(options.image)] : undefined,
    datePublished: options.datePublished || undefined,
    author: options.authorName
      ? {
          "@type": "Organization",
          name: options.authorName,
        }
      : undefined,
    publisher: {
      "@id": `${SITE_URL}#organization`,
    },
    mainEntityOfPage: {
      "@id": `${url}#webpage`,
    },
  });
};

export const buildFaqPageJsonLd = (
  faqs: Array<{ question?: string | null; answer?: string | null }> = [],
  pageUrl?: string,
): JsonLdSchema | null => {
  const mainEntity = faqs
    .map((item) => {
      const question = String(item.question || "").trim();
      const answer = stripJsonLdHtml(item.answer);
      if (!question || !answer) return null;

      return {
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      };
    })
    .filter(Boolean);

  if (!mainEntity.length) return null;

  return compactSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(pageUrl ? { "@id": `${pageUrl}#faq`, url: pageUrl } : {}),
    mainEntity,
  });
};

export const buildItemListJsonLd = (options: {
  name: string;
  url: string;
  items: Array<{ name?: string | null; url?: string | null }>;
}): JsonLdSchema | null => {
  const name = String(options.name || "").trim();
  const url = String(options.url || "").trim();
  if (!name || !url) return null;

  const itemListElement = options.items
    .map((item, index) => {
      const itemName = String(item.name || "").trim();
      const itemUrl = String(item.url || "").trim();
      if (!itemName || !itemUrl) return null;

      return {
        "@type": "ListItem",
        position: index + 1,
        name: itemName,
        url: itemUrl,
      };
    })
    .filter(Boolean);

  if (!itemListElement.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url,
    itemListElement,
  };
};

export const buildColorJsonLd = (options: {
  colorUrl: string;
  name: string;
  description?: string | null;
  image?: string | null;
  sku?: string | number | null;
  storeName?: string;
}): JsonLdSchema | null => {
  const name = String(options.name || "").trim();
  const colorUrl = String(options.colorUrl || "").trim();
  if (!name || !colorUrl) return null;

  return compactSchema({
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${colorUrl}#color`,
    name,
    url: colorUrl,
    description: options.description
      ? stripJsonLdHtml(options.description)
      : undefined,
    image: options.image ? [toAbsoluteUrl(options.image)] : undefined,
    sku: options.sku != null ? String(options.sku) : undefined,
    category: "Paint Color",
    offers: options.storeName
      ? {
          "@type": "Offer",
          url: colorUrl,
          availability: "https://schema.org/InStock",
          seller: {
            "@type": "Organization",
            name: options.storeName,
          },
        }
      : undefined,
  });
};

type JsonLdEntry = {
  key: string;
  schema: JsonLdSchema | null | undefined;
};

export const useInjectJsonLd = (
  key: string,
  schema: MaybeRefOrGetter<JsonLdSchema | null | undefined>,
) => {
  useHead(() => {
    const value = toValue(schema);
    if (!value) return {};

    return {
      script: [
        {
          key: `json-ld-${key}`,
          type: "application/ld+json",
          children: JSON.stringify(value),
        },
      ],
    };
  });
};

export const useInjectJsonLdList = (
  entries: MaybeRefOrGetter<JsonLdEntry[]>,
) => {
  useHead(() => {
    const list = toValue(entries) || [];
    const scripts = list
      .filter((entry) => entry?.schema)
      .map((entry) => ({
        key: `json-ld-${entry.key}`,
        type: "application/ld+json",
        children: JSON.stringify(entry.schema),
      }));

    return scripts.length ? { script: scripts } : {};
  });
};

export const useBreadcrumbJsonLd = (
  items: MaybeRefOrGetter<BreadcrumbItem[]>,
) => {
  const requestURL = useRequestURL();
  const route = useRoute();

  useInjectJsonLd(
    "breadcrumb",
    computed(() =>
      buildBreadcrumbJsonLd(toValue(items), {
        origin: requestURL.origin,
        currentUrl: toAbsoluteUrl(route.path, requestURL.origin),
      }),
    ),
  );
};

export const useGlobalJsonLd = () => {
  const { t, locale } = useI18n({ useScope: "global" });
  const globalStore = useGlobalStore();
  const { siteLogo } = storeToRefs(globalStore);
  const requestURL = useRequestURL();

  const storeName = computed(
    () => t("ArabianCommercialPaintsCompany") || "Arabian Commercial Paints Company",
  );

  useInjectJsonLdList(
    computed(() => {
      const origin = requestURL.origin || SITE_URL;
      const localizedHome = toAbsoluteUrl(
        withLocalePath("/", locale.value),
        origin,
      );
      const searchUrl = `${toAbsoluteUrl(withLocalePath("/search", locale.value), origin)}?search={search_term_string}`;

      return [
        {
          key: "organization",
          schema: buildOrganizationJsonLd({
            name: storeName.value,
            url: origin,
            logo: siteLogo.value,
          }),
        },
        {
          key: "website",
          schema: buildWebSiteJsonLd({
            name: storeName.value,
            url: localizedHome,
            searchUrl,
          }),
        },
      ];
    }),
  );
};
