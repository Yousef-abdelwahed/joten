import { computed } from "vue";
import { useCookie } from "#app";
import { resolveRequestLang, useRequestLocale } from "~/composables/useRequestLocale";
import { useGuestUser } from "~/composables/useGuestUser";

const readToken = () => {
  try {
    return useCookie("token").value || null;
  } catch {
    return null;
  }
};

const readGuestId = () => {
  try {
    return useCookie("guest_id").value || null;
  } catch {
    return null;
  }
};

/** True when authenticated — guest_id must not be sent. */
export const isAuthenticatedRequest = () => Boolean(readToken());

/**
 * Lang + optional Bearer. Never includes guest_id (cart APIs need it in body/query).
 */
export const useAuthOrGuestHeaders = (extra = {}) => {
  const locale = useRequestLocale();
  const tokenCookie = useCookie("token");

  return computed(() => {
    const headers = {
      lang: locale.value || resolveRequestLang(),
      ...extra,
    };

    if (tokenCookie.value && !headers.Authorization) {
      headers.Authorization = `Bearer ${tokenCookie.value}`;
    }

    return headers;
  });
};

/**
 * Append guest_id to FormData only for unauthenticated requests.
 * Returns whether guest_id was appended.
 */
export const appendGuestIdToFormData = (formData, guestId = null) => {
  if (!formData || typeof formData.append !== "function") return false;
  if (isAuthenticatedRequest()) return false;

  const id = guestId || readGuestId();
  if (!id) return false;

  formData.append("guest_id", id);
  return true;
};

/**
 * Append guest_id query param for GETs/mutations when guest.
 */
export const withGuestIdQuery = (url, guestId = null) => {
  if (!url || isAuthenticatedRequest()) return url;

  const id = guestId || readGuestId();
  if (!id) return url;

  const separator = String(url).includes("?") ? "&" : "?";
  return `${url}${separator}guest_id=${encodeURIComponent(id)}`;
};

/**
 * Ensure guest id exists for guest mutations; returns id or null.
 */
export const ensureGuestIdForRequest = async () => {
  if (isAuthenticatedRequest()) return null;
  const { getGuestId } = useGuestUser();
  return getGuestId();
};
