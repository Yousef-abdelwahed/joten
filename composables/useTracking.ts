export type TrackingCustomData = {
  content_name?: string;
  content_ids?: Array<string | number>;
  content_type?: string;
  content_category?: string;
  value?: number;
  currency?: string;
  num_items?: number;
  order_id?: string | number;
  contents?: Array<Record<string, unknown>>;
};

const META_PIXEL_ID = "1066579622596823";

const createEventId = () => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const pushDataLayer = (payload: Record<string, unknown>) => {
  if (!process.client) return;
  const w = window as Window & { dataLayer?: Record<string, unknown>[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(payload);
};

const trackMetaBrowser = (
  eventName: string,
  customData: TrackingCustomData = {},
  eventId: string,
) => {
  if (!process.client) return;
  const w = window as Window & {
    fbq?: (...args: unknown[]) => void;
  };
  if (typeof w.fbq !== "function") return;
  w.fbq("track", eventName, customData, { eventID: eventId });
};

const sendMetaCapi = async (
  eventName: string,
  customData: TrackingCustomData = {},
  eventId: string,
  eventSourceUrl?: string,
) => {
  if (!process.client) return;
  try {
    const runtimeConfig = useRuntimeConfig();
    const apiBase =
      runtimeConfig.public.apiBase ||
      process.env.NUXT_PUBLIC_API_BASE ||
      "https://dashboard.arabianpaints.sa/api/";
    const conversionsUrl = apiBase
      ? `${apiBase.replace(/\/$/, "")}/meta/conversions`
      : "/meta/conversions";
    const body = {
      event_name: eventName,
      event_id: eventId,
      event_source_url: eventSourceUrl || window.location.href,
      custom_data: customData,
      event_time: Math.floor(Date.now() / 1000),
    };
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const token = useCookie("token").value;
    if (token) headers.Authorization = `Bearer ${token}`;
    const lang = localStorage.getItem("locale") || "ar";
    headers.lang = lang;
    await fetch(conversionsUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {
    // Tracking must never break UX
  }
};

/** Conversion events worth sending to Meta CAPI. PageView is browser-pixel only. */
const CAPI_EVENTS = new Set([
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
]);

const recentCapiKeys = new Map<string, number>();
const CAPI_DEDUPE_MS = 2000;

const shouldSendCapi = (eventName: string, eventSourceUrl: string) => {
  if (!CAPI_EVENTS.has(eventName)) return false;
  const key = `${eventName}|${eventSourceUrl}`;
  const now = Date.now();
  const last = recentCapiKeys.get(key) || 0;
  if (now - last < CAPI_DEDUPE_MS) return false;
  recentCapiKeys.set(key, now);
  return true;
};

export const useTracking = () => {
  const trackEvent = async (
    eventName: string,
    customData: TrackingCustomData = {},
    dataLayerEvent?: string,
    options: { browser?: boolean; capi?: boolean } = {},
  ) => {
    const eventId = createEventId();
    const eventSourceUrl = process.client ? window.location.href : "";
    pushDataLayer({
      event: dataLayerEvent || eventName,
      event_id: eventId,
      ...customData,
    });
    if (options.browser !== false) {
      trackMetaBrowser(eventName, customData, eventId);
    }
    // Skip PageView CAPI — head pixel already tracks it; avoid spam on every route/refresh.
    const sendCapi =
      options.capi !== false && shouldSendCapi(eventName, eventSourceUrl);
    if (sendCapi) {
      await sendMetaCapi(eventName, customData, eventId, eventSourceUrl);
    }
    return eventId;
  };

  const trackPageView = async () =>
    trackEvent("PageView", {}, "page_view", { capi: false });

  const trackViewContent = async (data: TrackingCustomData) =>
    trackEvent(
      "ViewContent",
      { content_type: "product", ...data },
      "view_item",
    );

  const trackAddToCart = async (data: TrackingCustomData) =>
    trackEvent(
      "AddToCart",
      { content_type: "product", ...data },
      "add_to_cart",
    );

  const trackInitiateCheckout = async (data: TrackingCustomData) =>
    trackEvent("InitiateCheckout", data, "begin_checkout");

  const trackPurchase = async (data: TrackingCustomData) =>
    trackEvent("Purchase", data, "purchase");

  return {
    META_PIXEL_ID,
    trackEvent,
    trackPageView,
    trackViewContent,
    trackAddToCart,
    trackInitiateCheckout,
    trackPurchase,
  };
};
