<template>
  <div class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />
    <div class="layout-form custom-width">
      <h1 class="main-title bold text-center lg mb-5">
        {{ $t("Global.wallet") }}
      </h1>
      <div class="wallet-panel">
        <div class="wallet-content">
          <div class="wallet-stats text-center">
            <img
              src="@/assets/images/walletillustration.png"
              alt="restore-image"
              class="restore-image"
              loading="lazy"
            />
            <div class="mb-3 box text-center">
              <h4 class="main-disc">{{ $t("Global.current_balance") }}</h4>
              <div class="d-flex price">
                <h2 v-if="!loading" class="main-title mb-0">
                  {{ walletValue.available_balance }}
                </h2>
                <div
                  class="d-flex align-items-center justify-content-center mt-3 mb-3"
                  v-if="loading"
                >
                  <Skeleton height=".9rem" width="4rem"></Skeleton>
                </div>
                <h4 class="main-title normal mb-0">
                  {{ walletValue.currency }}
                </h4>
              </div>
            </div>
            <div class="mb-3 box text-center">
              <h4 class="main-disc">{{ $t("fields.number_points") }}</h4>
              <div class="d-flex price">
                <h2 v-if="!loading" class="main-title mb-0">
                  {{ walletValue.loyalty_points }}
                </h2>
                <div
                  class="d-flex align-items-center justify-content-center mt-3 mb-3"
                  v-if="loading"
                >
                  <Skeleton height=".9rem" width="4rem"></Skeleton>
                </div>
                <h4 class="main-title normal mb-0">{{ walletValue.point }}</h4>
              </div>
            </div>

            <div class="mb-3 box text-center">
              <h4 class="main-disc">{{ $t("fields.points_value") }}</h4>
              <div class="d-flex price">
                <h2 v-if="!loading" class="main-title mb-0">
                  {{ walletValue.points_balance }}
                </h2>
                <div
                  class="d-flex align-items-center justify-content-center mt-3 mb-3"
                  v-if="loading"
                >
                  <Skeleton height=".9rem" width="4rem"></Skeleton>
                </div>
                <h4 class="main-title normal mb-0">
                  {{ walletValue.currency }}
                </h4>
              </div>
            </div>
          </div>
          <button
            type="button"
            @click="openWalletChargeDialog"
            class="custom-btn wallet-charge-btn"
          >
            {{ $t("Global.charge_balance") }}
          </button>
        </div>
      </div>
    </div>

    <Dialog
      v-model:visible="successfullySent"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <div class="wallet-charge-dialog">
        <!-- enter amount -->
        <div v-if="!walletPaymentSession" class="form-group mb-4">
          <label class="label">{{ $t("order.enter_amount") }}</label>
          <div class="main_input">
            <input
              type="text"
              class="custum-input-icon"
              v-model="amount"
              :placeholder="$t('order.enter_amount')"
            />
          </div>
        </div>

        <section v-if="walletBrandTypes.length" class="wallet-payment-section">
          <div class="wallet-payment-heading">
            <!-- <i class="fa-regular fa-money-bill-1" aria-hidden="true"></i> -->
            <div>
              <!-- <h2>{{ $t("Global.payment") }}</h2> -->
              <!-- <p v-if="selectedPaymentBrand">
                {{
                  selectedPaymentBrand.name || selectedPaymentBrand.title || ""
                }}
              </p> -->
            </div>
          </div>

          <div class="wallet-payment-brands">
            <div
              class="wallet-payment-brand"
              v-for="(pay, i) in walletBrandTypes"
              :key="pay.id"
            >
              <input
                type="radio"
                name="pay_type"
                :value="pay.id"
                v-model="brand_id"
                :id="`brand${i}`"
                class="payment-input d-none"
                :disabled="!!walletPaymentSession"
              />
              <label :for="`brand${i}`" class="wallet-payment-label">
                <span class="wallet-payment-visual">
                  <img
                    v-if="pay.image"
                    :src="pay.image"
                    :alt="pay?.name || $t('Global.pay')"
                    class="payment-img-brand"
                  />
                  <span v-else class="wallet-payment-fallback">
                    {{ pay?.name || pay?.title || "" }}
                  </span>
                </span>
                <span class="wallet-payment-radio"></span>
              </label>
            </div>
          </div>
        </section>

        <PaymentMyFatoorahEmbedded
          v-if="walletPaymentSession"
          :key="`${walletPaymentSession.sessionId}-${selectedWalletEmbeddedOption}`"
          :session="walletPaymentSession"
          :language="locale"
          :brand-panel-type="selectedWalletEmbeddedPanelType"
          :payment-options="walletEmbeddedPaymentOptions"
          compact
          variant="wallet"
          :confirm-endpoint="walletConfirmEndpoint"
          confirm-method="GET"
          :status-endpoint="walletStatusEndpoint"
          redirect-payment-url
          container-id="wallet-payment-mf"
          @success="onWalletPaymentSuccess"
          @error="onWalletPaymentError"
        >
          <template #before-container>
            <div class="wallet-embedded-methods">
              <button
                v-for="method in walletEmbeddedMethods"
                :key="method.option"
                type="button"
                class="wallet-embedded-method"
                :class="{
                  active: selectedWalletEmbeddedOption === method.option,
                }"
                @click="selectWalletEmbeddedMethod(method)"
              >
                <span class="wallet-embedded-method-icon">
                  <i
                    v-if="method.icon"
                    :class="method.icon"
                    aria-hidden="true"
                  ></i>
                  <span v-else>{{ method.mark }}</span>
                </span>
                <span>{{ $t(method.labelKey) }}</span>
              </button>
            </div>
          </template>
        </PaymentMyFatoorahEmbedded>

        <!-- confirm button -->
        <button
          v-else
          type="button"
          @click="chargeWallet"
          class="custom-btn w-100 wallet-confirm-btn"
          :disabled="chargeLoading || !canSubmit"
        >
          {{ $t("Products.confirm_payment") }}
          <span
            class="spinner-border spinner-border-sm"
            v-if="chargeLoading"
            role="status"
            aria-hidden="true"
          ></span>
        </button>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { isInstallmentBrand, resolveBrandPanelType } from "@/utils/paymentBrand";

definePageMeta({
  name: "Global.wallet",
  middleware: "auth",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Global.wallet" },
]);

import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });

const amount = ref("");

const successfullySent = ref(false);

const walletValue = ref({});

const walletPaymentSession = ref(null);
const selectedWalletEmbeddedOption = ref("Card");
const walletEmbeddedPaymentOptions = computed(() => [
  selectedWalletEmbeddedOption.value,
]);
const walletEmbeddedMethods = [
  {
    option: "Card",
    labelKey: "Products.payment_card",
    panelType: "card",
    icon: "fa-regular fa-credit-card",
  },
  {
    option: "ApplePay",
    labelKey: "Products.apple_pay",
    panelType: "apple_pay",
    icon: "fa-brands fa-apple",
  },
  {
    option: "STCPay",
    labelKey: "Products.stc_pay",
    panelType: "stc_pay",
    mark: "stc",
  },
];

const brandTypies = ref([]);
const brand_id = ref(null);
const paymentBrandsLoaded = ref(false);
const paymentBrandsLoading = ref(false);

// Store
const store = useAuthStore();
const { token } = storeToRefs(store);

// loading
const loading = ref(true);
const chargeLoading = ref(false);

// success response
const { response } = responseApi();

// Toast
const { successToast, errorToast } = toastMsg();

// Axios
const axios = useApi();
const walletConfirmEndpoint = "execute-wallet-payment";
const walletStatusEndpoint = "wallet/payment-status";
const { normalizeSession: normalizeEmbeddedMyFatoorahSession } =
  useEmbeddedMyFatoorahPayment();

// config

const { locale } = useI18n();
// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${useCookie("token").value}`,
      lang: locale.value,
    },
  };
});
// get wallet
const getWallet = async () => {
  loading.value = true;
  await axios
    .get(`show-wallet`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        walletValue.value = res.data.data;
      }
      loading.value = false;
    })
    .catch((err) => {
      console.error(err);
    });
};

const chargeWallet = async () => {
  chargeLoading.value = true;
  walletPaymentSession.value = null;
  const fd = new FormData();
  fd.append("amount", amount.value);
  if (brand_id.value) {
    fd.append("brand_id", brand_id.value);
  }
  if (amount.value == "") {
    errorToast(t(`order.enter_amount`));
    chargeLoading.value = false;
  } else if (!/^\d+$/.test(amount.value)) {
    errorToast(t(`validation.amount_invalid`));
    chargeLoading.value = false;
    amount.value = null;
    return;
  } else if (amount.value <= 0) {
    errorToast(t(`order.enter_amount`));
    amount.value = null;
    chargeLoading.value = false;
  } else if (amount.value && brand_id.value == null) {
    errorToast(t(`invoice.brand_type`));
    chargeLoading.value = false;
  } else {
    await axios
      .post(`charge-wallet`, fd, config.value)
      .then((res) => {
        if (response(res) == "success") {
          const session = normalizeEmbeddedMyFatoorahSession(res.data.data, {
            brandId: brand_id.value,
          });
          if (!session) {
            errorToast(t("Products.payment_not_verified"));
            return;
          }
          syncWalletEmbeddedMethodFromBrand();
          walletPaymentSession.value = session;
        } else {
          errorToast(res.data.msg);
        }
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        chargeLoading.value = false;
      });
  }
};

const walletBrandTypes = computed(() =>
  brandTypies.value
    .filter((brand) => !isInstallmentBrand(brand))
    .slice()
    .reverse(),
);

const ensureSelectedWalletBrand = () => {
  if (
    brand_id.value &&
    walletBrandTypes.value.some(
      (brand) => String(brand.id) === String(brand_id.value),
    )
  ) {
    return;
  }

  // Default to first displayed brand in the reversed grid (e.g. mada)
  brand_id.value = walletBrandTypes.value[0]?.id ?? null;
};

const showPayment = async ({ force = false } = {}) => {
  if (paymentBrandsLoading.value) return;

  if (!force && paymentBrandsLoaded.value) {
    ensureSelectedWalletBrand();
    return;
  }

  paymentBrandsLoading.value = true;
  try {
    const res = await axios.get("payment-brands", config.value);
    if (response(res) === "success") {
      brandTypies.value = Array.isArray(res.data.data) ? res.data.data : [];
      paymentBrandsLoaded.value = true;
      ensureSelectedWalletBrand();
    }
  } catch (err) {
    console.error(err);
  } finally {
    paymentBrandsLoading.value = false;
  }
};

const openWalletChargeDialog = async () => {
  successfullySent.value = true;
  await showPayment();
};

watch(amount, (val) => {
  walletPaymentSession.value = null;

  if (/^\d+$/.test(val) && Number(val) > 0) {
    ensureSelectedWalletBrand();
  } else {
    brand_id.value = null;
  }
});

const canSubmit = computed(() => {
  return (
    /^\d+$/.test(amount.value || "") &&
    Number(amount.value) > 0 &&
    walletBrandTypes.value.length > 0 &&
    brand_id.value !== null
  );
});

const selectedPaymentBrand = computed(
  () =>
    walletBrandTypes.value.find(
      (brand) => String(brand.id) === String(brand_id.value),
    ) || null,
);

const selectedBrandPanelType = computed(() =>
  resolveBrandPanelType(selectedPaymentBrand.value),
);

const selectedWalletEmbeddedMethod = computed(
  () =>
    walletEmbeddedMethods.find(
      (method) => method.option === selectedWalletEmbeddedOption.value,
    ) || walletEmbeddedMethods[0],
);

const selectedWalletEmbeddedPanelType = computed(
  () => selectedWalletEmbeddedMethod.value.panelType,
);

const syncWalletEmbeddedMethodFromBrand = () => {
  const panelType = selectedBrandPanelType.value;
  const matchingMethod = walletEmbeddedMethods.find(
    (method) => method.panelType === panelType,
  );
  selectedWalletEmbeddedOption.value = matchingMethod?.option || "Card";
};

const selectWalletEmbeddedMethod = (method) => {
  selectedWalletEmbeddedOption.value = method.option;
};

const resetWalletChargeDialog = () => {
  amount.value = "";
  brand_id.value = null;
  walletPaymentSession.value = null;
  selectedWalletEmbeddedOption.value = "Card";
  chargeLoading.value = false;
};

const onWalletPaymentError = (message) => {
  errorToast(message || t("validation.general_error"));
};

const onWalletPaymentSuccess = async () => {
  await getWallet();
  successToast(t("Global.payment_successfully"));
  successfullySent.value = false;
};

watch(successfullySent, (visible) => {
  if (!visible) {
    resetWalletChargeDialog();
  }
});

onMounted(() => {
  getWallet();
});
</script>
<style scoped lang="scss">
.container {
  max-width: 1100px;
}

.layout-form {
  max-width: 880px;
  margin: 48px auto 72px;
  padding: 0;
  overflow: hidden;
  border-radius: 0 0 24px 24px;
  border: 1px solid #e5e7eb;
  background: #fff;
}

.layout-form > .main-title {
  margin: 0 !important;
  padding: 26px 24px 12px;
  font-size: 24px;
}

.wallet-panel {
  padding: 0 24px 30px;
}

.wallet-content {
  max-width: 760px;
  margin: 0 auto;
}

.wallet-stats {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding-bottom: 28px;
}

.restore-image {
  display: block;
  width: min(360px, 72vw);
  max-height: 210px;
  object-fit: contain;
  margin: 0 auto 34px;
}

.main-disc {
  color: #6b7280;
  text-align: center;
  font-size: 14px;
  font-style: normal;
  font-weight: 700;
  line-height: 20px;
  margin-bottom: 10px;
}

.box {
  display: flex;
  width: 100%;
  min-height: 112px;
  padding: 24px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  border-radius: 24px;
  background: #fcfcfc;
  box-shadow: 0 18px 40px rgba(15, 17, 36, 0.035);
  margin-bottom: 0 !important;
}

.price {
  gap: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;

  * {
    color: var(--Color-Style-Primary, #222d5a);
    text-align: center;
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: 28px;
  }
}

.wallet-charge-btn {
  display: flex;
  width: min(260px, 100%);
  min-height: 56px;
  align-items: center;
  justify-content: center;
  margin: 12px auto 0;
  border-radius: 8px;
  background: linear-gradient(90deg, #222d5a 0%, #2f3d72 100%);
  font-size: 16px;
  font-weight: 700;
}

.wallet-charge-dialog {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding-top: 4px;
}

.wallet-payment-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.wallet-payment-heading {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 8px;
  text-align: right;
  color: #111827;

  i {
    margin-top: 4px;
    color: #2f3338;
    font-size: 20px;
  }

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    line-height: 1.3;
  }

  p {
    margin: 2px 0 0;
    color: #6b7280;
    font-size: 14px;
    line-height: 1.4;
  }
}

.wallet-payment-brands {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(148px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.wallet-payment-brand {
  min-width: 0;
}

.wallet-payment-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 70px;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.wallet-payment-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
}

.wallet-payment-radio {
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  border: 1px solid #d1d5db;
  border-radius: 50%;
  background: #fff;
}

.payment-input:checked + .wallet-payment-label {
  border-color: #111;
  background: #fff;
  box-shadow: 0 0 0 1px #111 inset;
}

.payment-input:checked + .wallet-payment-label .wallet-payment-radio {
  border-color: #111;
  box-shadow: inset 0 0 0 4px #fff;
  background: #111;
}

.payment-img-brand {
  display: block;
  width: auto;
  max-width: 92px;
  height: auto;
  max-height: 34px;
  object-fit: contain;
}

.wallet-payment-fallback {
  color: #111827;
  font-size: 14px;
  font-weight: 800;
  text-align: center;
}

.wallet-confirm-btn {
  min-height: 56px;
  border-radius: 6px;
  background: #000;
  font-size: 18px;
  font-weight: 800;
}

.wallet-embedded-methods {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.wallet-embedded-method {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 50px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease;
}

.wallet-embedded-method.active {
  border-color: #111;
  background: #111;
  color: #fff;
  box-shadow: 0 12px 26px rgba(17, 24, 39, 0.16);
}

.wallet-embedded-method-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0;
}

@media (max-width: 768px) {
  .layout-form {
    margin: 28px auto 56px;
    border-radius: 0 0 20px 20px;
  }

  .wallet-panel {
    padding: 0 16px 24px;
  }

  .restore-image {
    width: min(300px, 78vw);
    margin-bottom: 24px;
  }

  .box {
    min-height: 104px;
    padding: 20px 16px;
    border-radius: 18px;
  }

  .wallet-payment-brands {
    grid-template-columns: 1fr;
  }

  .wallet-payment-heading {
    justify-content: flex-start;
    text-align: start;
  }

  .wallet-embedded-methods {
    grid-template-columns: 1fr;
  }
}
</style>
