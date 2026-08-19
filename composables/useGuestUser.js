import { computed } from "vue";
import { useCookie } from "#app";
import { fetchApiData } from "~/composables/useApiFetch";

/** Module-level single-flight so concurrent inits share one get-guest-id call. */
let guestInitPromise = null;

const getGuestIdCookie = () =>
  useCookie("guest_id", {
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

const getTokenCookie = () => useCookie("token");

const extractGuestId = (payload) => {
  if (!payload || payload.key !== "success") return null;

  const data = payload.data;
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data && typeof data === "object") {
    const candidate =
      data.guest_id || data.guestId || data.uuid || data.id || null;
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
};

export const useGuestUser = () => {
  const guestIdCookie = getGuestIdCookie();
  const tokenCookie = getTokenCookie();

  const guestId = computed(() => guestIdCookie.value || null);

  const hasGuestId = () => Boolean(guestIdCookie.value);

  const clearGuestId = () => {
    guestIdCookie.value = null;
    guestInitPromise = null;
  };

  const isAuthenticated = () => Boolean(tokenCookie.value);

  const initializeGuest = async () => {
    if (isAuthenticated()) {
      return guestIdCookie.value || null;
    }

    if (guestIdCookie.value) {
      return guestIdCookie.value;
    }

    if (guestInitPromise) {
      return guestInitPromise;
    }

    guestInitPromise = (async () => {
      try {
        const { data, error } = await fetchApiData("get-guest-id");
        if (error) {
          console.error("Failed to fetch guest id:", error);
          return null;
        }

        const id = extractGuestId(data);
        if (id) {
          guestIdCookie.value = id;
          return id;
        }

        console.error("get-guest-id returned unexpected payload:", data);
        return null;
      } catch (error) {
        console.error("initializeGuest error:", error);
        return null;
      } finally {
        guestInitPromise = null;
      }
    })();

    return guestInitPromise;
  };

  const getGuestId = async () => {
    if (isAuthenticated()) return null;
    if (guestIdCookie.value) return guestIdCookie.value;
    return initializeGuest();
  };

  return {
    guestId,
    initializeGuest,
    getGuestId,
    clearGuestId,
    hasGuestId,
  };
};
