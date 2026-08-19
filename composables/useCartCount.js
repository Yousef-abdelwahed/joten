import { storeToRefs } from "pinia";
import { useCookie } from "#app";
import { fetchApiData } from "~/composables/useApiFetch";
import { resolveRequestLang } from "~/composables/useRequestLocale";
import { useGuestUser } from "~/composables/useGuestUser";
import { withGuestIdQuery } from "~/composables/useRequestIdentity";

const CART_PAGE_ONE_TTL_MS = 4000;

/** Dedupe concurrent /cart?page=1 requests across header, app, and product cards. */
let inflightCartPageOne = null;
let cachedCartPageOne = { key: "", payload: null, at: 0 };

const getCartPageOneCacheKey = (token, guestId, lang) =>
  `${token || "guest"}:${guestId || ""}:${lang}`;

export const invalidateCartPageOneCache = () => {
  cachedCartPageOne = { key: "", payload: null, at: 0 };
  inflightCartPageOne = null;
};

/**
 * Shared GET cart?page=1 fetch used by badge sync and product "added" state.
 */
export const fetchCartPageOne = async ({ force = false } = {}) => {
  const tokenCookie = useCookie("token");
  const { getGuestId, initializeGuest } = useGuestUser();
  const runtimeConfig = useRuntimeConfig();
  const apiBase =
    runtimeConfig.public.apiBase ||
    process.env.NUXT_PUBLIC_API_BASE ||
    "https://dashboard.arabianpaints.sa/api/";
  const lang = resolveRequestLang();

  let guestId = "";
  if (!tokenCookie.value) {
    await initializeGuest();
    guestId = (await getGuestId()) || "";
    if (!guestId) {
      return { data: null, error: null };
    }
  }

  const cacheKey = getCartPageOneCacheKey(tokenCookie.value, guestId, lang);

  if (
    !force &&
    cachedCartPageOne.key === cacheKey &&
    Date.now() - cachedCartPageOne.at < CART_PAGE_ONE_TTL_MS
  ) {
    return cachedCartPageOne.payload;
  }

  if (!force && inflightCartPageOne?.key === cacheKey) {
    return inflightCartPageOne.promise;
  }

  const headers = { lang };
  let url = "cart?page=1";

  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  } else {
    url = withGuestIdQuery(url, guestId);
  }

  const promise = fetchApiData(url, {
    headers,
    baseURL: apiBase,
  })
    .then((payload) => {
      cachedCartPageOne = {
        key: cacheKey,
        payload,
        at: Date.now(),
      };
      return payload;
    })
    .finally(() => {
      if (inflightCartPageOne?.key === cacheKey) {
        inflightCartPageOne = null;
      }
    });

  inflightCartPageOne = { key: cacheKey, promise };
  return promise;
};

/**
 * Sync header cart badge from GET /cart for auth users and guests.
 */
export const useCartCount = () => {
  const store = useAuthStore();
  const { cartVal } = storeToRefs(store);

  const syncCartCountFromApi = async ({ force = false } = {}) => {
    const { data, error } = await fetchCartPageOne({ force });

    if (!data && !error) {
      cartVal.value = 0;
      return 0;
    }

    if (error || data?.key !== "success") {
      return Number(cartVal.value) || 0;
    }

    const count =
      data?.data?.products?.pagination?.total_items ??
      data?.data?.products?.data?.length ??
      0;

    cartVal.value = Number(count) || 0;
    return cartVal.value;
  };

  return {
    cartVal,
    syncCartCountFromApi,
    fetchCartPageOne,
    invalidateCartPageOneCache,
  };
};
