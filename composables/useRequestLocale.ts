import { getPathLocale } from "~/composables/useLocalePath";
import { useCookie } from "#app";
import { computed, getCurrentInstance } from "vue";
import { useRoute } from "vue-router";

const SUPPORTED = new Set(["ar", "en"]);

/** Resolve lang without requiring Vue setup (safe in Pinia actions / interceptors). */
export const resolveRequestLang = (): string => {
  if (import.meta.client && typeof window !== "undefined") {
    const pathLocale = getPathLocale(window.location.pathname);
    if (pathLocale) return pathLocale;

    const storedLocale = localStorage.getItem("locale");
    if (storedLocale && SUPPORTED.has(storedLocale)) {
      return storedLocale;
    }
  }

  try {
    const langCookie = useCookie<string | null>("lang");
    if (langCookie.value && SUPPORTED.has(langCookie.value)) {
      return langCookie.value;
    }
  } catch {
    // Cookie unavailable outside Nuxt context.
  }

  return "ar";
};

/**
 * SSR-safe active locale: URL path prefix → lang cookie → default `ar`.
 * Avoid localStorage (not available / unreliable during SSR).
 */
export const useRequestLocale = () => {
  const instance = getCurrentInstance();

  if (!instance) {
    return computed(() => resolveRequestLang());
  }

  const route = useRoute();
  const langCookie = useCookie<string | null>("lang");

  return computed(() => {
    const pathLocale = getPathLocale(route.path);
    if (pathLocale) return pathLocale;

    const cookieLocale = langCookie.value;
    if (cookieLocale && SUPPORTED.has(cookieLocale)) {
      return cookieLocale;
    }

    return resolveRequestLang();
  });
};

/** Headers for public/authenticated API GETs with stable lang. */
export const useApiLangHeaders = (extra: Record<string, string> = {}) => {
  const locale = useRequestLocale();
  const tokenCookie = useCookie<string | null>("token");

  return computed(() => {
    const headers: Record<string, string> = {
      lang: locale.value,
      ...extra,
    };

    if (tokenCookie.value && !headers.Authorization) {
      headers.Authorization = `Bearer ${tokenCookie.value}`;
    }

    return headers;
  });
};
