export type EmbeddedMyFatoorahSession = {
  sessionId: string;
  orderId: string | number | null;
  brandId: string | number | null;
  countryCode: string;
  currencyCode: string;
  amount: string;
  isStaticDemo: false;
};

type NormalizeSessionOptions = {
  brandId?: string | number | null;
  orderId?: string | number | null;
  fallbackAmount?: string | number | null;
};

type PaymentPayload = Record<string, unknown> | null | undefined;

const pickString = (...values: unknown[]) => {
  for (const value of values) {
    if (value === undefined || value === null || value === "") continue;
    const normalized = String(value).trim();
    if (
      !normalized ||
      normalized.toLowerCase() === "undefined" ||
      normalized.toLowerCase() === "null"
    ) {
      continue;
    }
    return normalized;
  }
  return "";
};

const normalizeSaudiCountryCode = (value: unknown) => {
  const raw = pickString(value).replace(/^\+/, "").toUpperCase();
  if (!raw || raw === "966" || raw === "SA" || raw === "KSA") return "SAU";
  return raw === "SAU" ? raw : "SAU";
};

const normalizeSaudiCurrencyCode = (value: unknown) => {
  const raw = pickString(value).toUpperCase();
  return raw || "SAR";
};

const normalizeAmount = (value: unknown) => {
  const raw = pickString(value);
  if (!raw) return "";

  const numeric = Number(String(raw).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(numeric)) return raw;

  return String(raw).includes(".") ? String(numeric) : numeric.toFixed(3);
};

const unwrapPayload = (payload: PaymentPayload): Record<string, unknown> => {
  if (!payload || typeof payload !== "object") return {};

  const data = payload.data;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    return data as Record<string, unknown>;
  }

  return payload;
};

export const useEmbeddedMyFatoorahPayment = () => {
  const session = ref<EmbeddedMyFatoorahSession | null>(null);
  const loading = ref(false);
  const errorMessage = ref("");

  const normalizeSession = (
    payload: PaymentPayload,
    options: NormalizeSessionOptions = {},
  ): EmbeddedMyFatoorahSession | null => {
    const data = unwrapPayload(payload);
    const sessionId = pickString(
      data.session_id,
      data.sessionId,
      data.SessionId,
    );

    if (!sessionId) return null;

    return {
      sessionId,
      orderId:
        pickString(
          data.order_id,
          data.orderId,
          data.id,
          data.service_request_id,
          options.orderId,
        ) || null,
      brandId:
        pickString(data.brand_id, data.brandId, options.brandId) || null,
      countryCode: normalizeSaudiCountryCode(
        pickString(data.country_code, data.countryCode, data.CountryCode),
      ),
      currencyCode: normalizeSaudiCurrencyCode(
        pickString(data.currency_code, data.currencyCode, data.CurrencyIso),
      ),
      amount: normalizeAmount(
        pickString(
          data.amount,
          data.total,
          data.final_total,
          options.fallbackAmount,
        ),
      ),
      isStaticDemo: false,
    };
  };

  const setSessionFromResponse = (
    payload: PaymentPayload,
    options: NormalizeSessionOptions = {},
  ) => {
    const normalized = normalizeSession(payload, options);
    session.value = normalized;
    return normalized;
  };

  const clearSession = () => {
    session.value = null;
    errorMessage.value = "";
  };

  const getRedirectUrl = (payload: PaymentPayload) => {
    const data = unwrapPayload(payload);
    return pickString(
      data.redirect_url,
      data.payment_url,
      data.PaymentURL,
      data.url,
    );
  };

  const hasEmbeddedSession = (payload: PaymentPayload) =>
    Boolean(normalizeSession(payload)?.sessionId);

  return {
    session,
    loading,
    errorMessage,
    normalizeSession,
    setSessionFromResponse,
    clearSession,
    getRedirectUrl,
    hasEmbeddedSession,
  };
};
