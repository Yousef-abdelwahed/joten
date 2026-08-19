export type MyFatoorahSessionPayload = {
  sessionId: string;
  orderId: string | number | null;
  brandId: string | number | null;
  countryCode: string;
  currencyCode: string;
  amount: string;
  /** True when using local static demo (backend session not ready yet). */
  isStaticDemo: boolean;
};

/** Static demo values until backend returns real session fields. */
export const MYFATOORAH_STATIC_DEMO = {
  session_id: "",
  country_code: "SAU",
  currency_code: "SAR",
  amount: "10.000",
  order_id: "demo-order",
} as const;

const pickString = (...values: unknown[]) => {
  for (const value of values) {
    if (value === undefined || value === null || value === "") continue;
    return String(value);
  }
  return "";
};

const formatAmount = (value: unknown) => {
  const raw = pickString(value);
  if (!raw) return "";
  const numeric = Number(String(raw).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(numeric)) return raw;
  // Keep backend precision when provided; otherwise 3 decimals (MF common).
  return String(raw).includes(".") ? String(numeric) : numeric.toFixed(3);
};

/**
 * Prefer real API fields; fall back to static demo so UI can be developed now.
 * Backend v2 example:
 * { session_id, country_code, currency_code, amount }
 */
export const resolveMyFatoorahSession = (
  payload: Record<string, unknown> | null | undefined,
  fallbackAmount = "",
  extras: { brandId?: string | number | null } = {},
): MyFatoorahSessionPayload => {
  const data = payload && typeof payload === "object" ? payload : {};

  const liveSessionId = pickString(
    data.session_id,
    data.sessionId,
    data.SessionId,
  );

  const sessionId = liveSessionId || MYFATOORAH_STATIC_DEMO.session_id;

  const orderId =
    pickString(
      data.order_id,
      data.orderId,
      data.id,
      data.service_request_id,
      !liveSessionId ? MYFATOORAH_STATIC_DEMO.order_id : "",
    ) || null;

  const brandId =
    pickString(data.brand_id, data.brandId, extras.brandId) || null;

  const countryCode =
    pickString(
      data.country_code,
      data.countryCode,
      data.CountryCode,
      MYFATOORAH_STATIC_DEMO.country_code,
    ) || "SAU";

  const currencyCode =
    pickString(
      data.currency_code,
      data.currencyCode,
      data.CurrencyIso,
      MYFATOORAH_STATIC_DEMO.currency_code,
    ) || "SAR";

  const amount =
    formatAmount(
      pickString(
        data.amount,
        data.total,
        data.final_total,
        fallbackAmount,
        MYFATOORAH_STATIC_DEMO.amount,
      ),
    ) || "10.000";

  return {
    sessionId,
    orderId,
    brandId,
    countryCode,
    currencyCode,
    amount,
    isStaticDemo: !liveSessionId,
  };
};

/** Preview session shown when a card brand is selected (before pay-cart). */
export const buildPreviewMyFatoorahSession = (
  fallbackAmount = "",
  extras: {
    brandId?: string | number | null;
    orderId?: string | number | null;
  } = {},
): MyFatoorahSessionPayload => ({
  sessionId: "",
  orderId: extras.orderId ?? null,
  brandId: extras.brandId ?? null,
  countryCode: MYFATOORAH_STATIC_DEMO.country_code,
  currencyCode: MYFATOORAH_STATIC_DEMO.currency_code,
  amount:
    formatAmount(fallbackAmount) || MYFATOORAH_STATIC_DEMO.amount,
  isStaticDemo: true,
});
