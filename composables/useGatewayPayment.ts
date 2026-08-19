/**
 * Opens MyFatoorah / Tabby / Tamara hosted checkout.
 * Their hosted pages usually block iframes (X-Frame-Options), so we use a popup
 * (or same-tab fallback) — same pattern as order-details pay flow.
 */
export const useGatewayPayment = () => {
  let paymentWindow: Window | null = null;

  const openPaymentWindow = () => {
    if (!import.meta.client) return null;
    paymentWindow = window.open("about:blank", "_blank");
    return paymentWindow;
  };

  const navigatePaymentWindow = (
    url: string,
    preOpened: Window | null = paymentWindow,
  ) => {
    if (!import.meta.client || !url) return false;

    const win = preOpened && !preOpened.closed ? preOpened : paymentWindow;
    if (win && !win.closed) {
      try {
        win.location.href = url;
        win.focus();
        paymentWindow = win;
        return true;
      } catch (_) {
        // fall through to same-tab redirect
      }
    }

    window.location.assign(url);
    return false;
  };

  const closePaymentWindow = () => {
    if (!import.meta.client) return;
    try {
      paymentWindow?.close();
    } catch (_) {}
    paymentWindow = null;
  };

  const getPaymentRedirectUrl = (payload: unknown) => {
    const pickUrl = (value: unknown): string => {
      if (!value) return "";
      if (typeof value === "string") {
        const trimmed = value.trim();
        return /^https?:\/\//i.test(trimmed) ? trimmed : "";
      }
      if (typeof value !== "object") return "";
      const record = value as Record<string, unknown>;
      const nested =
        record.data && typeof record.data === "object" && !Array.isArray(record.data)
          ? (record.data as Record<string, unknown>)
          : null;
      const source = nested || record;
      const candidates = [
        source.url,
        source.redirect_url,
        source.payment_url,
        source.PaymentURL,
        source.checkout_url,
        source.web_url,
        source.paymentUrl,
      ];
      for (const candidate of candidates) {
        const url = pickUrl(candidate);
        if (url) return url;
      }
      return "";
    };

    return pickUrl(payload);
  };

  return {
    openPaymentWindow,
    navigatePaymentWindow,
    closePaymentWindow,
    getPaymentRedirectUrl,
  };
};
