type MyFatoorahInitConfig = {
  sessionId: string;
  countryCode?: string;
  currencyCode?: string;
  amount?: string | number;
  callback: (response: Record<string, unknown>) => void;
  containerId: string;
  paymentOptions?: string[];
  language?: string;
  shouldHandlePaymentUrl?: boolean;
  card?: Record<string, unknown>;
  applePay?: Record<string, unknown>;
  googlePay?: Record<string, unknown>;
  stcPay?: Record<string, unknown>;
};

type MyFatoorahApi = {
  init: (config: MyFatoorahInitConfig) => void;
};

declare global {
  interface Window {
    myfatoorah?: MyFatoorahApi;
  }
}

/** v2 InitiateSession embed script (UUID session_id + countryCode). */
const DEMO_SCRIPT = "https://demo.myfatoorah.com/payment/v1/session.js";
const SA_LIVE_SCRIPT = "https://sa.myfatoorah.com/payment/v1/session.js";

let scriptPromise: Promise<void> | null = null;
let installedMyFatoorahErrorGuard = false;

const hasMyFatoorahHost = () =>
  Boolean(document.querySelector("[data-myfatoorah-host='true']"));

const isInvalidJsonMessageForMyFatoorah = (data: unknown) => {
  if (data && typeof data === "object") return true;
  return typeof data === "string" && data.trim() === "[object Object]";
};

const isKnownMyFatoorahParseNoise = (error: unknown) => {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : String((error as { message?: unknown })?.message || "");

  return (
    message.includes("[object Object]") ||
    message.includes("valid JSON") ||
    message.includes("Unterminated closing brace")
  );
};

const getScriptUrl = () => {
  const config = useRuntimeConfig();
  const custom = (config.public as Record<string, unknown>)?.myFatoorahScriptUrl;
  if (typeof custom === "string" && custom) return custom;

  const mode = String(
    (config.public as Record<string, unknown>)?.myFatoorahMode || "demo",
  ).toLowerCase();
  return mode === "live" ? SA_LIVE_SCRIPT : DEMO_SCRIPT;
};

const waitForMyFatoorah = (timeoutMs = 8000) =>
  new Promise<void>((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("MyFatoorah is only available in the browser"));
      return;
    }
    if (window.myfatoorah?.init) {
      resolve();
      return;
    }

    const started = Date.now();
    const timer = window.setInterval(() => {
      if (window.myfatoorah?.init) {
        window.clearInterval(timer);
        resolve();
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        window.clearInterval(timer);
        reject(new Error("MyFatoorah library did not become ready"));
      }
    }, 50);
  });

export const useMyFatoorahEmbedded = () => {
  const installMyFatoorahErrorGuard = () => {
    if (!process.client || installedMyFatoorahErrorGuard) return;
    installedMyFatoorahErrorGuard = true;

    window.addEventListener(
      "message",
      (event) => {
        if (
          hasMyFatoorahHost() &&
          isInvalidJsonMessageForMyFatoorah(event.data)
        ) {
          event.stopImmediatePropagation();
        }
      },
      true,
    );

    window.addEventListener(
      "error",
      (event) => {
        const isKnownMessageParseNoise =
          hasMyFatoorahHost() &&
          String(event.filename || "").includes("session.js") &&
          isKnownMyFatoorahParseNoise(event.error || event.message);

        if (isKnownMessageParseNoise) {
          event.preventDefault();
        }
      },
      true,
    );

    window.addEventListener(
      "unhandledrejection",
      (event) => {
        if (
          hasMyFatoorahHost() &&
          isKnownMyFatoorahParseNoise(event.reason)
        ) {
          event.preventDefault();
        }
      },
      true,
    );
  };

  const loadScript = async () => {
    if (!process.client) return;
    installMyFatoorahErrorGuard();
    if (window.myfatoorah?.init) return;
    if (scriptPromise) return scriptPromise;

    scriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        "script[data-myfatoorah-embedded]",
      );
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener(
          "error",
          () => reject(new Error("Failed to load MyFatoorah script")),
          { once: true },
        );
        if (window.myfatoorah?.init) resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = getScriptUrl();
      script.async = true;
      script.dataset.myfatoorahEmbedded = "true";
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Failed to load MyFatoorah script"));
      };
      document.head.appendChild(script);
    });

    await scriptPromise;
    await waitForMyFatoorah();
  };

  const initEmbedded = async (config: MyFatoorahInitConfig) => {
    await loadScript();
    if (!window.myfatoorah?.init) {
      throw new Error("MyFatoorah library is not available");
    }

    const container = document.getElementById(config.containerId);
    if (!container) {
      throw new Error(`Payment container #${config.containerId} was not found`);
    }

    // Clear only the dedicated mount node (created outside Vue's vnode tree).
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    window.myfatoorah.init(config);
  };

  return {
    loadScript,
    initEmbedded,
  };
};
