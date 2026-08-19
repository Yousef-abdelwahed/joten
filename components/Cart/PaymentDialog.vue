<template>
  <Dialog
    :visible="visible"
    modal
    :draggable="false"
    class="cart-payment-picker-dialog"
    :pt="{
      root: { dir: locale === 'ar' ? 'rtl' : 'ltr' },
    }"
    @update:visible="$emit('update:visible', $event)"
  >
    <template #header>
      <div class="payment-dialog-header">
        <div class="payment-dialog-header-main">
          <i class="fa-regular fa-money-bill-1"></i>
          <h2>{{ $t("Global.payment") }}</h2>
        </div>
        <p v-if="selectedMethodLabel" class="payment-dialog-subtitle">
          {{ selectedMethodLabel }}
        </p>
      </div>
    </template>

    <div class="payment-dialog-body">
      <div class="payment-method-grid">
        <button
          v-for="item in gridItems"
          :key="item.key"
          type="button"
          class="payment-method-card"
          :class="{ selected: item.isSelected }"
          @click="selectItem(item)"
        >
          <span class="payment-method-radio" aria-hidden="true">
            <span class="payment-method-radio-dot"></span>
          </span>
          <span class="payment-method-visual">
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.label"
              class="payment-method-logo"
            />
            <img
              v-else-if="item.icon"
              :src="item.icon"
              :alt="item.label"
              class="payment-method-logo"
            />
            <span v-else-if="item.iconClass" class="payment-method-icon">
              <i :class="item.iconClass"></i>
            </span>
            <span v-else class="payment-method-label">{{ item.label }}</span>
          </span>
        </button>
      </div>

      <div
        class="payment-dynamic-panel"
        :class="{ 'payment-dynamic-panel--embedded': embeddedActive }"
      >
        <slot name="panel">
          <p class="payment-panel-placeholder">
            {{ $t("Products.payment_panel_placeholder") }}
          </p>
        </slot>
      </div>

      <button
        v-if="!hideConfirm"
        type="button"
        class="payment-confirm-btn"
        :disabled="loading || !canConfirm"
        @click="$emit('confirm')"
      >
        <span v-if="loading" class="payment-confirm-spinner">
          <i class="fa-solid fa-spinner fa-spin"></i>
        </span>
        <template v-else>
          <img
            v-if="showApplePayButton && applePayIcon"
            :src="applePayIcon"
            alt="Apple Pay"
            class="payment-confirm-apple-logo"
          />
          <span>{{ confirmButtonLabel }}</span>
        </template>
      </button>
    </div>
  </Dialog>
</template>

<script setup>
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { isApplePayBrand, isMadaBrand, isVisaBrand, resolveBrandLabelKey } from "@/utils/paymentBrand";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  paymentMethods: {
    type: Array,
    default: () => [],
  },
  brandTypies: {
    type: Array,
    default: () => [],
  },
  selectedPaymentId: {
    type: Number,
    default: null,
  },
  brandId: {
    type: [Number, String],
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  locale: {
    type: String,
    default: "ar",
  },
  applePayIcon: {
    type: String,
    default: "",
  },
  hideConfirm: {
    type: Boolean,
    default: false,
  },
  embeddedActive: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  "update:visible",
  "select-payment",
  "select-brand",
  "confirm",
]);

const { t } = useI18n({ useScope: "global" });

const installmentMethodIds = [5, 6];
const onlinePaymentId = 4;
const walletPaymentId = 2;

const isBankTransferBrand = (brand) => {
  const name = String(brand?.name || brand?.title || "").toLowerCase();
  return (
    name.includes("bank") ||
    name.includes("transfer") ||
    name.includes("تحويل") ||
    name.includes("بنك")
  );
};

const gridItems = computed(() => {
  const items = [];

  // Brands first, reversed (start from last API brand).
  [...(props.brandTypies || [])].reverse().forEach((brand) => {
    items.push({
      key: `brand-${brand.id}`,
      type: "brand",
      methodId: onlinePaymentId,
      brandId: brand.id,
      label: brand.name || brand.title || "",
      image: brand.image,
      iconClass: isBankTransferBrand(brand) ? "fa-solid fa-building-columns" : "",
      isSelected:
        Number(props.selectedPaymentId) === onlinePaymentId &&
        String(props.brandId) === String(brand.id),
    });
  });

  // Installment methods next, reversed; wallet always last.
  props.paymentMethods
    .filter((method) => installmentMethodIds.includes(Number(method.id)))
    .slice()
    .reverse()
    .forEach((method) => {
      items.push({
        key: `method-${method.id}`,
        type: "method",
        methodId: Number(method.id),
        brandId: null,
        label: method.label,
        icon: method.icon,
        iconClass: method.iconClass,
        isSelected: Number(props.selectedPaymentId) === Number(method.id),
      });
    });

  const walletMethod = props.paymentMethods.find(
    (method) => Number(method.id) === walletPaymentId,
  );
  if (walletMethod) {
    items.push({
      key: `method-${walletMethod.id}`,
      type: "method",
      methodId: Number(walletMethod.id),
      brandId: null,
      label: walletMethod.label,
      icon: walletMethod.icon,
      iconClass: walletMethod.iconClass,
      isSelected: Number(props.selectedPaymentId) === walletPaymentId,
    });
  }

  return items;
});

const firstGridItem = computed(() => {
  const items = gridItems.value;
  return items.length ? items[0] : null;
});

let appliedDialogDefaultKey = null;
watch(
  () => props.visible,
  (visible) => {
    if (!visible) appliedDialogDefaultKey = null;
  },
);
watch(
  [firstGridItem, () => props.visible],
  ([item, visible]) => {
    if (!visible || !item) return;

    const selectedId = Number(props.selectedPaymentId);
    const isFirstSelected =
      item.type === "method"
        ? selectedId === Number(item.methodId)
        : selectedId === onlinePaymentId &&
          String(props.brandId) === String(item.brandId);

    if (isFirstSelected) {
      appliedDialogDefaultKey = item.key;
      return;
    }

    if (appliedDialogDefaultKey === item.key) return;

    appliedDialogDefaultKey = item.key;
    if (item.type === "brand") {
      emit("select-brand", item.brandId);
    } else {
      emit("select-payment", item.methodId);
    }
  },
  { immediate: true },
);

const selectedBrand = computed(() =>
  props.brandTypies.find(
    (brand) => String(brand.id) === String(props.brandId),
  ),
);

const selectedMethod = computed(() =>
  props.paymentMethods.find(
    (method) => Number(method.id) === Number(props.selectedPaymentId),
  ),
);

const selectedMethodLabel = computed(() => {
  if (
    Number(props.selectedPaymentId) === onlinePaymentId &&
    selectedBrand.value
  ) {
    const brand = selectedBrand.value;
    if (brand.name || brand.title) return brand.name || brand.title;
    if (isVisaBrand(brand)) return "Visa";
    if (isMadaBrand(brand)) return "Mada";
    const labelKey = resolveBrandLabelKey(brand);
    return labelKey ? t(labelKey) : "";
  }
  return selectedMethod.value?.label || "";
});

const showApplePayButton = computed(
  () =>
    Number(props.selectedPaymentId) === onlinePaymentId &&
    isApplePayBrand(selectedBrand.value),
);

const confirmButtonLabel = computed(() => {
  if (showApplePayButton.value) {
    return t("Products.pay_with_apple_pay");
  }
  return t("Products.confirm_payment");
});

const canConfirm = computed(() => {
  if (!props.selectedPaymentId) return false;
  if (Number(props.selectedPaymentId) === onlinePaymentId) {
    return Boolean(props.brandId);
  }
  return true;
});

const selectItem = (item) => {
  emit("select-payment", item.methodId);
  if (item.type === "brand") {
    emit("select-brand", item.brandId);
  }
};
</script>

<style scoped lang="scss">
.payment-dialog-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  width: 100%;
}

.payment-dialog-header-main {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #111827;
}

.payment-dialog-header-main i {
  font-size: 18px;
  color: #4b5563;
}

.payment-dialog-header-main h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 900;
}

.payment-dialog-subtitle {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  font-weight: 600;
}

.payment-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 20px 20px;
}

.payment-method-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 10px;
}

.payment-method-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 72px;
  padding: 12px 10px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.payment-method-card.selected {
  border: 2px solid #111827;
  box-shadow: 0 0 0 1px #111827 inset;
}

.payment-method-radio {
  position: absolute;
  top: 8px;
  inset-inline-end: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1.5px solid #d1d5db;
  border-radius: 50%;
  background: #fff;
}

.payment-method-card.selected .payment-method-radio {
  border-color: #111827;
}

.payment-method-radio-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: transparent;
  transition: background 0.2s ease;
}

.payment-method-card.selected .payment-method-radio-dot {
  background: #111827;
}

.payment-method-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 28px;
  padding-inline: 4px;
}

.payment-method-logo {
  max-width: 72px;
  max-height: 24px;
  object-fit: contain;
}

.payment-method-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  color: #374151;
  font-size: 22px;
}

.payment-method-label {
  color: #111827;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
  line-height: 1.3;
}

.payment-dynamic-panel {
  min-height: 120px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
}

.payment-dynamic-panel--embedded {
  padding: 0;
  background: #fff;
  overflow: hidden;
}

.payment-panel-placeholder {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
}

.payment-confirm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 52px;
  padding: 12px 16px;
  border: none;
  border-radius: 12px;
  background: #111827;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.payment-confirm-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.payment-confirm-spinner {
  display: inline-flex;
  font-size: 18px;
}

.payment-confirm-apple-logo {
  height: 20px;
  width: auto;
  object-fit: contain;
  filter: brightness(0) invert(1);
}
</style>

<style lang="scss">
.cart-payment-picker-dialog.p-dialog {
  width: min(720px, calc(100vw - 24px));
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(6, 23, 148, 0.18);
}

.cart-payment-picker-dialog.p-dialog[dir="rtl"] .p-dialog-header,
.cart-payment-picker-dialog.p-dialog[dir="rtl"] .p-dialog-content {
  direction: rtl;
  text-align: right;
}

.cart-payment-picker-dialog .p-dialog-header {
  padding: 18px 20px;
  border-bottom: 1px solid #eef2f7;
  background: #fff;
}

.cart-payment-picker-dialog .p-dialog-header-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #222d5a;
  background: #f3f6ff;
}

.cart-payment-picker-dialog .p-dialog-content {
  padding: 0;
  background: #fff;
  max-height: min(92vh, 820px);
  overflow: auto;
}

@media (max-width: 767px) {
  .cart-payment-picker-dialog.p-dialog {
    width: calc(100vw - 16px);
    margin: 0 8px;
    border-radius: 16px;
  }

  .payment-method-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
