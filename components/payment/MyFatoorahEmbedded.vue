<template>
  <div class="mf-embedded">
    <!-- Overlays: never destroy the MyFatoorah host with v-if -->
    <div
      v-show="uiState === 'success'"
      class="mf-embedded-result mf-embedded-result--success"
    >
      <div class="mf-embedded-result-icon">
        <i class="fa-solid fa-check" aria-hidden="true"></i>
      </div>
      <h3>{{ $t("Global.payment_successfully") }}</h3>
      <p>{{ $t("Products.payment_success_redirect") }}</p>
    </div>

    <div v-show="uiState === 'confirming'" class="mf-embedded-result">
      <i
        class="fa-solid fa-spinner fa-spin mf-embedded-spinner"
        aria-hidden="true"
      ></i>
      <h3>{{ $t("Products.payment_confirming") }}</h3>
      <p>{{ $t("Products.payment_confirming_desc") }}</p>
    </div>

    <div
      v-show="uiState === 'form'"
      class="mf-embedded-form"
      :class="{
        'mf-embedded-form--ar': isArabicLocale,
        'mf-embedded-form--compact': compact,
        'mf-embedded-form--wallet': variant === 'wallet',
      }"
      :dir="isArabicLocale ? 'rtl' : 'ltr'"
    >
      <div
        v-if="!session.isStaticDemo && !compact"
        class="mf-embedded-summary"
      >
        <span>{{ $t("Global.total") }}</span>
        <strong>
          {{ session.amount }}
          <small>{{ session.currencyCode }}</small>
        </strong>
      </div>

      <p
        v-if="session.isStaticDemo && !hideDemoBadge"
        class="mf-embedded-demo-badge"
      >
        {{ $t("Products.myfatoorah_static_demo") }}
      </p>

      <slot name="before-container"></slot>

      <div v-if="loading" class="mf-embedded-loading">
        <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        <span>{{ $t("Global.waiting") }}</span>
      </div>

      <!--
        Stable host for MyFatoorah. v-once stops Vue from patching MF-injected DOM.
        Do not wrap this node in v-if that toggles after init.
      -->
      <div
        v-show="!session.isStaticDemo && !!session.sessionId"
        ref="mfHost"
        class="mf-embedded-container"
        data-myfatoorah-host="true"
        :class="{ 'is-hidden': loading }"
      ></div>

      <div v-if="session.isStaticDemo" class="mf-embedded-demo">
        <div class="mf-embedded-demo-field">
          <label>{{ $t("Products.card_holder_name") }}</label>
          <input
            type="text"
            autocomplete="cc-name"
            :placeholder="$t('Products.card_holder_placeholder')"
          />
        </div>
        <div class="mf-embedded-demo-field">
          <label>{{ $t("Products.card_number") }}</label>
          <input
            type="text"
            inputmode="numeric"
            maxlength="19"
            :value="demoCardNumber"
            @input="onDemoCardInput"
            :placeholder="$t('Products.card_number_placeholder')"
          />
        </div>
        <div class="mf-embedded-demo-row">
          <div class="mf-embedded-demo-field">
            <label>{{ $t("Products.card_expiry") }}</label>
            <input
              v-model="demoExpiry"
              type="text"
              maxlength="5"
              :placeholder="$t('Products.card_expiry_placeholder')"
            />
          </div>
          <div class="mf-embedded-demo-field">
            <label>{{ $t("Products.card_cvv") }}</label>
            <input
              v-model="demoCvv"
              type="password"
              maxlength="4"
              :placeholder="$t('Products.card_cvv_placeholder')"
            />
          </div>
        </div>
        <button
          v-if="!hidePayButton"
          type="button"
          class="custom-btn w-100 mf-embedded-pay-btn"
          :disabled="demoPaying"
          @click="submitDemoPayment"
        >
          {{ $t("Global.pay_now") }}
          <span class="spinner-border-sm" v-if="demoPaying">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
        <p v-if="!hidePayButton" class="mf-embedded-hint">
          {{ $t("Products.myfatoorah_static_demo_hint") }}
        </p>
      </div>
    </div>

    <p v-if="errorMessage" class="mf-embedded-error">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  language: {
    type: String,
    default: "ar",
  },
  containerId: {
    type: String,
    default: "myfatoorah-embedded",
  },
  confirmEndpoint: {
    type: String,
    default: "execute-payment",
  },
  confirmMethod: {
    type: String,
    default: "POST",
  },
  statusEndpoint: {
    type: String,
    default: "payment/get-payment-status",
  },
  redirectPaymentUrl: {
    type: Boolean,
    default: false,
  },
  brandPanelType: {
    type: String,
    default: "card",
  },
  paymentOptions: {
    type: Array,
    default: null,
  },
  compact: {
    type: Boolean,
    default: false,
  },
  variant: {
    type: String,
    default: "default",
  },
  hidePayButton: {
    type: Boolean,
    default: false,
  },
  hideDemoBadge: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["success", "error"]);

const { t, locale } = useI18n({ useScope: "global" });
const { initEmbedded } = useMyFatoorahEmbedded();
const { successToast } = toastMsg();

const isArabicLocale = computed(
  () => (props.language || locale.value) !== "en",
);

const mfHost = ref(null);
const errorMessage = ref("");
const loading = ref(false);
const demoPaying = ref(false);
const uiState = ref("form"); // form | confirming | success
const demoCardNumber = ref("5123 4500 0000 0008");
const demoExpiry = ref("12/34");
const demoCvv = ref("100");
let mountToken = 0;
let mfMountEl = null;

const setUiState = (next) => {
  // Defer so we never update Vue while MyFatoorah is still in its callback stack.
  window.setTimeout(() => {
    uiState.value = next;
  }, 0);
};

const onDemoCardInput = (event) => {
  const input = event.target;
  const digits = String(input.value || "")
    .replace(/\D/g, "")
    .slice(0, 16);
  demoCardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
};

const ensureMfMountNode = () => {
  if (!process.client || !mfHost.value) return null;

  if (mfMountEl && mfHost.value.contains(mfMountEl)) {
    return mfMountEl;
  }

  mfHost.value.innerHTML = "";
  mfMountEl = document.createElement("div");
  mfMountEl.id = props.containerId;
  mfMountEl.className = "mf-embedded-mount";
  mfHost.value.appendChild(mfMountEl);
  return mfMountEl;
};

/** MF RTL sometimes marks holder-name as numeric — force text + LTR typing. */
const fixCardholderNameInputs = (root) => {
  if (!process.client || !root) return;
  const inputs = root.querySelectorAll("input");
  inputs.forEach((input) => {
    const meta = [
      input.name,
      input.id,
      input.placeholder,
      input.getAttribute("aria-label"),
      input.getAttribute("data-testid"),
      input.autocomplete,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const isCardNumber =
      /card.?number|cc-number|pan|رقم/.test(meta) ||
      (input.inputMode === "numeric" && /card|رقم/.test(meta));
    const isExpiry = /expir|mm.?yy|انته/.test(meta);
    const isCvv = /cvv|cvc|security|رمز/.test(meta);
    const isName =
      /holder|cardholder|name.?on.?card|cc-name|اسم|حامل/.test(meta) ||
      input.autocomplete === "cc-name";

    // Card digits / expiry / CVV must stay LTR even when the form is RTL.
    if (isCardNumber || isExpiry || isCvv || isName) {
      input.setAttribute("dir", "ltr");
      input.style.direction = "ltr";
      input.style.textAlign = "left";
      input.style.unicodeBidi = "isolate";
      input.style.paddingLeft = "16px";
      input.style.paddingRight = "16px";
      input.style.boxSizing = "border-box";
    }

    if (!isName || isCardNumber) return;

    input.setAttribute("type", "text");
    input.setAttribute("inputmode", "text");
    input.removeAttribute("pattern");
    input.removeAttribute("min");
    input.removeAttribute("max");
    input.removeAttribute("step");
  });
};

const finishSuccessfully = (payload = {}) => {
  setUiState("success");
  errorMessage.value = "";
  successToast(t("Global.payment_successfully"));
  window.setTimeout(() => {
    emit("success", {
      isSuccess: true,
      paymentCompleted: true,
      ...payload,
      orderId: props.session.orderId,
      sessionId: props.session.sessionId,
    });
  }, 1200);
};

const failConfirm = (message) => {
  setUiState("form");
  errorMessage.value = message;
  emit("error", message);
};

const getPaymentUrlFromResponse = (payload) => {
  if (!payload || typeof payload !== "object") return "";
  const data =
    payload.data && typeof payload.data === "object" ? payload.data : payload;
  return String(
    data.payment_url || data.redirect_url || data.PaymentURL || data.url || "",
  );
};

const redirectToPaymentUrl = (rawUrl) => {
  const url = String(rawUrl || "");
  if (!url || !process.client) return false;
  window.location.assign(url);
  return true;
};

const extractStatusText = (payload) => {
  if (!payload || typeof payload !== "object") return "";
  const data =
    payload.data && typeof payload.data === "object" ? payload.data : payload;
  return String(
    data.payment_status ||
      data.PaymentStatus ||
      data.InvoiceStatus ||
      data.invoice_status ||
      data.status ||
      data.TransactionStatus ||
      "",
  ).trim();
};

const isPaidStatus = (status) => {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  if (!value) return false;
  if (
    /unpaid|not[\s_-]?paid|fail|error|cancel|expire|reject|declin|invalid/.test(
      value,
    )
  ) {
    return false;
  }
  return /^(paid|success|successful|succss|completed|captured|authorized)$/.test(
    value,
  );
};

const isFailedStatus = (status) => {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  if (!value) return false;
  return /fail|error|cancel|expire|reject|unpaid|not[\s_-]?paid|declin|invalid/.test(
    value,
  );
};

/**
 * Merchant callback / home URLs must NOT be loaded in the iframe
 * (that looks like routing to the site inside the dialog).
 */
const isMerchantSiteUrl = (rawUrl) => {
  if (!rawUrl || !process.client) return false;
  try {
    const parsed = new URL(String(rawUrl), window.location.origin);
    if (parsed.origin === window.location.origin) return true;
    return /arabianpaints|arabiantest|4hoste|elsbagh/i.test(parsed.hostname);
  } catch (_) {
    return false;
  }
};

const authHeaders = () => ({
  Authorization: `Bearer ${useCookie("token").value || ""}`,
  lang: locale.value,
  Accept: "application/json",
});

const buildApiUrl = (path) => {
  const config = useRuntimeConfig();
  if (/^https?:\/\//i.test(String(path))) {
    return String(path);
  }
  const base = String(config.public.apiBase || "").replace(/\/?$/, "/");
  return new URL(String(path).replace(/^\//, ""), base).toString();
};

/**
 * Confirm real Paid status via backend get-payment-status.
 * Never treat merchant callback URLs as payment success.
 */
const verifyPaymentStatus = async (payload = {}) => {
  setUiState("confirming");
  errorMessage.value = "";

  const brandId = props.session.brandId;
  const statusPath = brandId
    ? `${props.statusEndpoint}/${brandId}`
    : props.statusEndpoint;
  const statusUrl = new URL(buildApiUrl(statusPath));
  if (props.session.orderId) {
    statusUrl.searchParams.set("order_id", String(props.session.orderId));
  }
  if (props.session.sessionId) {
    statusUrl.searchParams.set("session_id", String(props.session.sessionId));
  }

  try {
    const response = await fetch(statusUrl.toString(), {
      method: "GET",
      headers: authHeaders(),
      credentials: "omit",
    });

    if (!response.ok) {
      throw new Error(t("Products.payment_not_verified"));
    }

    const data = await response.json();
    if (data?.key && data.key !== "success") {
      throw new Error(data?.msg || t("Products.payment_failed"));
    }

    const status = extractStatusText(data);
    if (isPaidStatus(status)) {
      finishSuccessfully({
        ...payload,
        backendConfirm: true,
        paymentStatus: status,
        backendData: data?.data || data,
      });
      return;
    }

    if (isFailedStatus(status) || !status) {
      failConfirm(
        data?.msg ||
          (status
            ? t("Products.payment_failed")
            : t("Products.payment_not_verified")),
      );
      return;
    }

    // Unknown / pending status — do not claim success
    failConfirm(t("Products.payment_not_verified"));
  } catch (err) {
    failConfirm(
      err instanceof Error ? err.message : t("Products.payment_not_verified"),
    );
  }
};

/** Redirect payment URLs in the top page; do not continue payment inside an iframe. */
const handlePaymentUrl = async (rawUrl, payload = {}) => {
  const url = String(rawUrl || "");
  if (url && !isMerchantSiteUrl(url) && redirectToPaymentUrl(url)) {
    return;
  }

  await verifyPaymentStatus({
    ...payload,
    callbackUrl: url || undefined,
  });
};

const applyExecuteResult = async (data, mfResponse = {}) => {
  const paymentUrl = getPaymentUrlFromResponse(data);
  if (paymentUrl && redirectToPaymentUrl(paymentUrl)) {
    return;
  }

  const status = extractStatusText(data);
  if (isPaidStatus(status)) {
    finishSuccessfully({
      ...mfResponse,
      backendConfirm: true,
      paymentStatus: status,
      backendData: data?.data || data,
    });
    return;
  }
  if (isFailedStatus(status)) {
    failConfirm(data?.msg || t("Products.payment_failed"));
    return;
  }

  // No OTP URL and no Paid status → verify with status API
  await verifyPaymentStatus({
    ...mfResponse,
    backendData: data?.data || data,
  });
};

const confirmPaymentWithBackend = async (mfResponse = {}) => {
  setUiState("confirming");
  errorMessage.value = "";

  const sessionId = mfResponse.sessionId || props.session.sessionId || "";
  const confirmMethod = String(props.confirmMethod || "POST").toUpperCase();
  const confirmUrl = new URL(buildApiUrl(props.confirmEndpoint));
  const formData = new FormData();
  const appendConfirmParam = (key, value) => {
    if (value === undefined || value === null || value === "") return;
    if (confirmMethod === "GET") {
      confirmUrl.searchParams.set(key, String(value));
      return;
    }
    formData.append(key, String(value));
  };

  appendConfirmParam("session_id", sessionId);
  if (props.session.orderId) {
    appendConfirmParam("order_id", props.session.orderId);
  }
  if (mfResponse.paymentType) {
    appendConfirmParam("payment_type", mfResponse.paymentType);
  }

  const redirectError = t("Products.payment_confirm_redirect_error");

  try {
    const response = await fetch(confirmUrl.toString(), {
      method: confirmMethod,
      headers: authHeaders(),
      body: confirmMethod === "GET" ? undefined : formData,
      redirect: "manual",
      credentials: "omit",
    });

    // Cross-origin 302 — browser hides Location; this is NOT success.
    if (response.type === "opaqueredirect" || response.status === 0) {
      failConfirm(redirectError);
      return;
    }

    // Explicit redirect — send payment URLs to the top page.
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("Location") || "";
      if (location) {
        await handlePaymentUrl(location, mfResponse);
        return;
      }
      failConfirm(redirectError);
      return;
    }

    if (!response.ok) {
      let message = t("validation.general_error");
      try {
        const errBody = await response.json();
        message = errBody?.msg || errBody?.message || message;
      } catch (_) {
        // ignore non-JSON error bodies
      }
      throw new Error(message);
    }

    const data = await response.json();

    // Execute API failed
    if (data?.key && data.key !== "success") {
      throw new Error(data?.msg || t("Products.payment_failed"));
    }

    await applyExecuteResult(data, mfResponse);
  } catch (err) {
    failConfirm(
      err instanceof Error ? err.message : t("validation.general_error"),
    );
  }
};

const handleMfCallback = (response) => {
  // Run outside MyFatoorah's synchronous callback to avoid Vue patch crashes.
  window.setTimeout(async () => {
    if (!response || response.isSuccess !== true) {
      const message = String(
        response?.message || t("validation.general_error"),
      );
      errorMessage.value = message;
      emit("error", message);
      return;
    }

    if (props.session.isStaticDemo) {
      finishSuccessfully(response);
      return;
    }

    await confirmPaymentWithBackend(response);
  }, 0);
};

const submitDemoPayment = async () => {
  demoPaying.value = true;
  errorMessage.value = "";
  await new Promise((resolve) => setTimeout(resolve, 700));
  demoPaying.value = false;
  handleMfCallback({
    isSuccess: true,
    isStaticDemo: true,
    sessionId: props.session.sessionId || "static-demo-session",
  });
};

const handleOtpMessage = (event) => {
  if (!event?.data) return;
  try {
    const message =
      typeof event.data === "string" ? JSON.parse(event.data) : event.data;
    if (message?.sender !== "MF-3DSecure") return;
    const url = String(message.url || "");
    // After OTP, always verify real Paid status — never assume success from URL alone.
    void verifyPaymentStatus({ otpRedirectUrl: url, paymentCompleted: true });
  } catch (_) {
    // ignore unrelated messages
  }
};

const mountLiveSession = async () => {
  if (!process.client) return;
  if (props.session.isStaticDemo || !props.session.sessionId) return;

  const token = ++mountToken;
  loading.value = true;
  errorMessage.value = "";
  uiState.value = "form";

  try {
    await nextTick();
    await new Promise((resolve) => window.setTimeout(resolve, 50));
    if (token !== mountToken) return;

    const mountNode = ensureMfMountNode();
    if (!mountNode) {
      throw new Error(`Payment container #${props.containerId} was not found`);
    }

    // Arabic: RTL so labels align to the right.
    // Card number / name / expiry / CVV inputs stay LTR via fixCardholderNameInputs.
    const isArabic = (props.language || locale.value) !== "en";
    const isApplePay = props.brandPanelType === "apple_pay";
    const isStcPay = props.brandPanelType === "stc_pay";
    const paymentOptions = props.paymentOptions?.length
      ? props.paymentOptions.map((option) => String(option))
      : isApplePay
        ? ["ApplePay"]
        : isStcPay
          ? ["STCPay"]
          : ["Card"];
    const hasPaymentOption = (option) =>
      paymentOptions.some(
        (paymentOption) =>
          String(paymentOption).toLowerCase() === String(option).toLowerCase(),
      );
    const hasCardOption = hasPaymentOption("Card");
    const hasApplePayOption = hasPaymentOption("ApplePay");
    const hasStcPayOption = hasPaymentOption("STCPay");
    const countryCode = props.session.countryCode || "SAU";
    const currencyCode = props.session.currencyCode || "SAR";
    const isWalletVariant = props.variant === "wallet";
    const cardHeight = isWalletVariant ? "300px" : props.compact ? "360px" : "440px";
    const cardStyle = {
      direction: isArabic ? "rtl" : "ltr",
      showCardholderName: true,
      hideCardIcons: false,
      cardHeight,
      tokenHeight: props.compact ? "120px" : "140px",
      input: {
        fontSize: "14px",
        inputHeight: "44px",
        // Vertical gap between card field rows (name / number / expiry+cvv).
        inputMargin: "14px 0",
        borderRadius: "0",
        borderColor: "#d7deea",
        borderWidth: "1px",
        backgroundColor: "#fff",
        color: "#111827",
        // Horizontal padding inside fields (placeholder / typed text).
        padding: "10px 16px",
        placeHolder: {
          holderName: t("Products.card_holder_placeholder"),
          cardNumber: t("Products.card_number_placeholder"),
          expiryDate: t("Products.card_expiry_placeholder"),
          securityCode: t("Products.card_cvv_placeholder"),
        },
      },
      label: {
        display: true,
        color: "#374151",
        fontSize: "13px",
        fontWeight: "600",
        // Space between label and its field, and between field groups.
        margin: "0 0 6px",
        text: {
          holderName: t("Products.card_holder_name"),
          cardNumber: t("Products.card_number"),
          expiryDate: isArabic
            ? t("Products.card_expiry")
            : t("Products.card_expiry_placeholder"),
          securityCode: t("Products.card_cvv"),
        },
      },
      error: {
        borderColor: "#f04438",
        borderRadius: "0",
      },
      button: {
        height: "48px",
        borderRadius: "0",
        width: "100%",
      },
    };

    await initEmbedded({
      sessionId: props.session.sessionId,
      countryCode,
      currencyCode,
      amount: props.session.amount,
      containerId: props.containerId,
      language: props.language === "en" ? "en" : "ar",
      paymentOptions,
      shouldHandlePaymentUrl: false,
      // Docs shape + legacy top-level card (session.js versions differ)
      settings: {
        card: hasCardOption
          ? {
              language: isArabic ? "ar" : "en",
              style: cardStyle,
            }
          : undefined,
        applePay: hasApplePayOption
          ? {
              language: isArabic ? "ar" : "en",
              style: {
                button: {
                  height: "48px",
                  width: "100%",
                },
              },
            }
          : undefined,
        stcPay: hasStcPayOption
          ? {
              language: isArabic ? "ar" : "en",
              useCustomButton: false,
              style: {
                frameWidth: "100%",
                frameHeight: "48px",
                input: {
                  inputHeight: "48px",
                  borderColor: "#d7deea",
                  borderWidth: "1px",
                  borderRadius: "0",
                  placeHolder: {
                    mobileNumber: "05________",
                    otpValue: t("Products.payment_otp_title"),
                  },
                },
                button: {
                  height: "48px",
                  width: "100%",
                  borderRadius: "0",
                },
              },
            }
          : undefined,
      },
      card: hasCardOption
        ? {
            language: isArabic ? "ar" : "en",
            style: cardStyle,
          }
        : undefined,
      applePay: hasApplePayOption
        ? {
            language: isArabic ? "ar" : "en",
            style: {
              button: {
                height: "48px",
                width: "100%",
              },
            },
          }
        : undefined,
      stcPay: hasStcPayOption
        ? {
            language: isArabic ? "ar" : "en",
            useCustomButton: false,
          }
        : undefined,
      callback: handleMfCallback,
    });

    // Best-effort fix if MF injects name input in light DOM (iframes are cross-origin).
    window.setTimeout(() => fixCardholderNameInputs(mfHost.value), 400);
    window.setTimeout(() => fixCardholderNameInputs(mfHost.value), 1200);
  } catch (error) {
    if (token !== mountToken) return;
    const message =
      error instanceof Error ? error.message : t("validation.general_error");
    errorMessage.value = message;
    emit("error", message);
  } finally {
    if (token === mountToken) loading.value = false;
  }
};

watch(
  () => [
    props.session.sessionId,
    props.session.isStaticDemo,
    props.session.countryCode,
    props.session.currencyCode,
    props.session.amount,
    props.containerId,
    props.language,
    props.brandPanelType,
    props.paymentOptions,
    props.compact,
    props.variant,
  ],
  () => {
    void mountLiveSession();
  },
  { immediate: true },
);

onMounted(() => {
  if (process.client) {
    window.addEventListener("message", handleOtpMessage);
  }
});

onBeforeUnmount(() => {
  mountToken += 1;
  mfMountEl = null;
  if (process.client) {
    window.removeEventListener("message", handleOtpMessage);
  }
});
</script>

<style scoped lang="scss">
.mf-embedded {
  width: 100%;
  position: relative;
}

.mf-embedded-form {
  width: 100%;
}

.mf-embedded-form--ar {
  text-align: right;
}

.mf-embedded-form--ar .mf-embedded-demo-field {
  text-align: right;

  input {
    direction: ltr;
    text-align: left;
    unicode-bidi: isolate;
  }
}

.mf-embedded-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%);
  border: 1px solid #e0e7ff;

  span {
    color: #4b5567;
    font-size: 14px;
    font-weight: 600;
  }

  strong {
    color: #222D5A;
    font-size: 20px;
    font-weight: 800;
    line-height: 1;

    small {
      margin-inline-start: 6px;
      color: #6b7280;
      font-size: 13px;
      font-weight: 700;
    }
  }
}

.mf-embedded-demo-badge {
  margin: 0 0 14px;
  padding: 8px 12px;
  border-radius: 8px;
  background: #fff7e6;
  color: #9a6700;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}

.mf-embedded-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 48px;
  margin-bottom: 8px;
  color: #374151;
  font-size: 14px;
}

.mf-embedded-form--compact .mf-embedded-container {
  min-height: 360px;
}

.mf-embedded-form--compact .mf-embedded-container :deep(iframe) {
  height: 360px !important;
  min-height: 360px !important;
}

.mf-embedded-form--compact .mf-embedded-demo {
  gap: 14px;
}

.mf-embedded-form--wallet {
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
}

.mf-embedded-form--wallet .mf-embedded-summary {
  margin-bottom: 14px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #f8fafc;
}

.mf-embedded-form--wallet .mf-embedded-container {
  min-height: 170px;
  padding-inline: 0;
  overflow: hidden;
}

.mf-embedded-form--wallet .mf-embedded-container :deep(iframe) {
  height: 300px !important;
  min-height: 170px !important;
}

.mf-embedded-form--wallet .mf-embedded-container :deep(button),
.mf-embedded-form--wallet .mf-embedded-container :deep([role="button"]),
.mf-embedded-form--wallet .mf-embedded-container :deep(.mf-button),
.mf-embedded-form--wallet .mf-embedded-container :deep(.apple-pay-button),
.mf-embedded-form--wallet .mf-embedded-container :deep(.stc-pay-button) {
  min-height: 52px;
  height: 52px !important;
  border-radius: 6px !important;
  margin: 0 !important;
}

.mf-embedded-container {
  width: 100%;
  height: auto;
  min-height: 440px;
  overflow: visible;
  padding-inline: 4px;
  box-sizing: border-box;

  &.is-hidden {
    opacity: 0;
    pointer-events: none;
    min-height: 200px;
  }
}

.mf-embedded-container :deep(.mf-embedded-mount),
.mf-embedded-container :deep(.mf-embedded-mount > *) {
  width: 100% !important;
  height: auto !important;
}

.mf-embedded-container :deep(iframe) {
  width: 100% !important;
  height: 440px !important;
  min-height: 440px !important;
  border: 0;
  border-radius: 0;
  overflow: visible;
  background: #fff;
}

.mf-embedded-container :deep(button),
.mf-embedded-container :deep([role="button"]),
.mf-embedded-container :deep(.mf-button),
.mf-embedded-container :deep(.apple-pay-button),
.mf-embedded-container :deep(.gpay-button) {
  width: 100% !important;
  max-width: 100% !important;
  min-height: 48px;
  height: 48px !important;
  border-radius: 0 !important;
  margin: 0 0 10px !important;
}

.mf-embedded-container :deep(*) {
  box-sizing: border-box;
}

.mf-embedded-container :deep(input),
.mf-embedded-container :deep(select),
.mf-embedded-container :deep(textarea) {
  border-radius: 0 !important;
  padding-left: 16px !important;
  padding-right: 16px !important;
  box-sizing: border-box !important;
}

.mf-embedded-demo {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.mf-embedded-demo-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.mf-embedded-demo-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: start;

  label {
    color: #374151;
    font-size: 13px;
    font-weight: 600;
    padding-inline: 2px;
  }

  input {
    width: 100%;
    min-height: 46px;
    padding: 10px 16px;
    border: 1px solid #dfe5ef;
    border-radius: 0;
    background: #fff;
    color: #111827;
    font-size: 15px;
    box-sizing: border-box;
  }
}

.mf-embedded-pay-btn {
  margin-top: 4px;
  min-height: 48px;
  border-radius: 0;
}

.mf-embedded-hint {
  margin: 0;
  color: #6b7280;
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}

.mf-embedded-error {
  margin: 12px 0 0;
  color: #b42318;
  font-size: 13px;
  text-align: center;
}

.mf-embedded-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 220px;
  padding: 24px 12px;
  text-align: center;

  h3 {
    margin: 0;
    color: #111827;
    font-size: 20px;
    font-weight: 800;
  }

  p {
    margin: 0;
    color: #6b7280;
    font-size: 14px;
    line-height: 1.6;
  }
}

.mf-embedded-result--success {
  .mf-embedded-result-icon {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #e8f8ef;
    color: #12b76a;
    font-size: 28px;
    margin-bottom: 6px;
  }
}

.mf-embedded-spinner {
  font-size: 28px;
  color: #222D5A;
  margin-bottom: 6px;
}

</style>
