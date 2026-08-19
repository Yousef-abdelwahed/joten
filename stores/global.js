import { defineStore } from "pinia";

const ADVERTISEMENT_CACHE_MS = 5 * 60 * 1000;
let pendingAdvertisementRequest = null;
let pendingAdvertisementLocale = null;

const getCurrentLang = () => {
  if (process.client) {
    return localStorage.getItem("locale") || useCookie("lang").value || "ar";
  }

  return useCookie("lang").value || "ar";
};

/** Host root for public advertisement (no `/api` prefix). */
const getAdvertisementUrl = () => {
  const config = useRuntimeConfig();
  const apiBase =
    config.public.apiBase || "https://dashboard.arabianpaints.sa/api/";
  const rootBase = String(apiBase).replace(/\/api\/?$/i, "/");
  return `${rootBase.replace(/\/?$/, "/")}advertisement`;
};

const parseAdvertisementPayload = (res) => {
  const body = res?.data;
  if (!body || typeof body !== "object") return null;
  if (body.key === "success" && body.data) return body.data;
  if (body.logo || body.logo_2 || body.advertisement) return body;
  return null;
};

export const useGlobalStore = defineStore("global", {
  state: () => ({
    advertisement: null,
    advertisementFetchedAt: null,
    advertisementLocale: null,
    userType: "",
  }),
  getters: {
    /** Brand logo URL from GET /advertisement (`data.logo`). */
    siteLogo(state) {
      return state.advertisement?.logo || state.advertisement?.logo_2 || "";
    },
    /**
     * Content/page logo from GET /advertisement (`data.logo_2`).
     * Prefer this on light cards (terms, about) where the white header logo is invisible.
     */
    siteLogoSecondary(state) {
      return state.advertisement?.logo_2 || state.advertisement?.logo || "";
    },
  },
  actions: {
    async fetchAdvertisement({ force = false } = {}) {
      const now = Date.now();
      const lang = getCurrentLang();
      const hasFreshAdvertisement =
        this.advertisement &&
        this.advertisementFetchedAt &&
        this.advertisementLocale === lang &&
        now - this.advertisementFetchedAt < ADVERTISEMENT_CACHE_MS;

      if (!force && hasFreshAdvertisement) {
        return this.advertisement;
      }

      if (
        !force &&
        pendingAdvertisementRequest &&
        pendingAdvertisementLocale === lang
      ) {
        return pendingAdvertisementRequest;
      }

      const api = useApi();
      const headers = { lang };
      pendingAdvertisementLocale = lang;
      pendingAdvertisementRequest = (async () => {
        const storeAdvertisement = (payload) => {
          if (!payload) return null;
          this.advertisement = payload;
          this.advertisementFetchedAt = Date.now();
          this.advertisementLocale = lang;
          return this.advertisement;
        };

        // Root `/advertisement` is cross-origin in the browser and often lacks CORS.
        // SSR can call it directly; client uses `/api/advertisement` only.
        if (import.meta.server) {
          try {
            const rootRes = await api.get(getAdvertisementUrl(), { headers });
            const stored = storeAdvertisement(
              parseAdvertisementPayload(rootRes),
            );
            if (stored) return stored;
          } catch (_) {
            // Root path may not be available; try API path next.
          }
        }

        const apiRes = await api.get("advertisement", { headers });
        return storeAdvertisement(parseAdvertisementPayload(apiRes));
      })().finally(() => {
        pendingAdvertisementRequest = null;
        pendingAdvertisementLocale = null;
      });

      return pendingAdvertisementRequest;
    },
  },
  persist: {
    storage: piniaPluginPersistedstate.cookies({
      sameSite: "strict",
    }),
  },
});
