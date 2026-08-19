<template>
  <section class="payment-section">
    <div class="payment-title">
      <span>{{ $t("Global.payment") }}</span>
      <i class="fa-regular fa-credit-card"></i>
    </div>
    <div v-if="loading" class="payment-methods-loading">
      <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
      <span>{{ $t("Global.waiting") }}</span>
    </div>
    <div v-else class="payment-methods">
      <button
        v-for="item in orderedGridItems"
        :key="item.key"
        type="button"
        class="payment-method-card"
        :class="{
          selected: item.isSelected,
          'payment-method-card--logo-only': item.logoOnly,
        }"
        :aria-label="item.label"
        @click="selectItem(item)"
      >
        <span class="payment-method-radio" aria-hidden="true">
          <span class="payment-method-radio-dot"></span>
        </span>
        <span class="payment-method-visual">
          <img
            v-if="item.image || item.icon"
            :src="item.image || item.icon"
            :alt="item.label"
            class="payment-method-img"
          />
          <i v-else-if="item.iconClass" :class="item.iconClass"></i>
          <span v-else class="payment-method-label">{{ item.label }}</span>
        </span>
        <span
          v-if="!item.logoOnly && item.type === 'method'"
          class="payment-method-label"
        >
          {{ item.label }}
        </span>
      </button>
    </div>
    <div
      v-if="showPanel"
      class="payment-inline-panel"
      :class="{ 'payment-inline-panel--embedded': embeddedActive }"
    >
      <slot name="panel">
      </slot>
    </div>
  </section>
</template>

<script setup>
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  isMadaBrand,
  isVisaBrand,
  resolveBrandLabelKey,
} from "@/utils/paymentBrand";

const props = defineProps({
  paymentMethods: {
    type: Array,
    required: true,
  },
  selectedPaymentId: {
    type: Number,
    default: null,
  },
  brandTypies: {
    type: Array,
    default: () => [],
  },
  brandId: {
    type: [Number, String],
    default: null,
  },
  embeddedActive: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["select-payment", "select-brand"]);

const { t } = useI18n({ useScope: "global" });

const walletPaymentId = 2;
const onlinePaymentId = 4;
const logoOnlyPaymentIds = new Set([2]);

const brandLabel = (brand) => {
  if (brand?.name || brand?.title) return brand.name || brand.title;
  if (isVisaBrand(brand)) return "Visa";
  if (isMadaBrand(brand)) return "Mada";
  const labelKey = resolveBrandLabelKey(brand);
  return labelKey ? t(labelKey) : "";
};

/**
 * Display order: reverse brands + reverse non-wallet methods, wallet last.
 */
const orderedGridItems = computed(() => {
  const brands = [...(props.brandTypies || [])].reverse().map((brand) => ({
    key: `brand-${brand.id}`,
    type: "brand",
    brandId: brand.id,
    methodId: onlinePaymentId,
    label: brandLabel(brand),
    image: brand.image,
    icon: null,
    iconClass: "",
    logoOnly: true,
    isSelected:
      Number(props.selectedPaymentId) === onlinePaymentId &&
      String(props.brandId) === String(brand.id),
  }));

  const methods = [...(props.paymentMethods || [])];
  const wallet = methods.filter(
    (method) => Number(method.id) === walletPaymentId,
  );
  const others = methods
    .filter((method) => Number(method.id) !== walletPaymentId)
    .reverse();

  const methodItems = [...others, ...wallet].map((method) => ({
    key: `method-${method.id}`,
    type: "method",
    methodId: Number(method.id),
    brandId: null,
    label: method.label,
    image: null,
    icon: method.icon,
    iconClass: method.iconClass,
    logoOnly: logoOnlyPaymentIds.has(Number(method.id)),
    isSelected: Number(props.selectedPaymentId) === Number(method.id),
  }));

  return [...brands, ...methodItems];
});

const firstGridItem = computed(() => {
  const items = orderedGridItems.value;
  return items.length ? items[0] : null;
});

const selectItem = (item) => {
  if (!item) return;
  if (item.type === "brand") {
    emit("select-brand", item.brandId);
    return;
  }
  emit("select-payment", item.methodId);
};

/**
 * Default active method = first grid item after reverse (e.g. mada).
 * Re-applies when the first item changes (e.g. brands finish loading),
 * but does not override a manual choice for the same first item.
 */
let appliedDefaultGridKey = null;
watch(
  [firstGridItem, () => props.loading],
  ([item, loading]) => {
    if (loading || !item) return;

    const selectedId = Number(props.selectedPaymentId);
    const isFirstSelected =
      item.type === "method"
        ? selectedId === Number(item.methodId)
        : selectedId === onlinePaymentId &&
          String(props.brandId) === String(item.brandId);

    if (isFirstSelected) {
      appliedDefaultGridKey = item.key;
      return;
    }

    if (appliedDefaultGridKey === item.key) return;

    appliedDefaultGridKey = item.key;
    selectItem(item);
  },
  { immediate: true },
);

const showPanel = computed(() => props.embeddedActive);
</script>

<style scoped lang="scss">
.payment-section {
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}

.payment-title {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-bottom: 14px;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}

.payment-title i {
  color: #4b5563;
  font-size: 16px;
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
  gap: 10px;
}

.payment-methods-loading {
  min-height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #6b7280;
  font-size: 14px;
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
  color: #111827;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.payment-method-card.selected {
  border: 2px solid #111827;
  background: #fff;
  color: #111827;
  box-shadow: 0 0 0 1px #111827 inset;
}

.payment-method-card--logo-only {
  gap: 0;
  padding-block: 12px;
}

.payment-method-card i {
  font-size: 17px;
}

.payment-method-radio {
  position: absolute;
  top: 8px;
  inset-inline-end: 10px;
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

.payment-method-img {
  max-width: 72px;
  max-height: 24px;
  object-fit: contain;
}

.payment-method-label {
  max-width: 100%;
  color: #111827;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.payment-inline-panel {
  min-height: 112px;
  margin-top: 14px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
}

.payment-inline-panel--embedded {
  padding: 0;
  background: #fff;
  overflow: hidden;
}

.payment-panel-placeholder {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.7;
  text-align: center;
}
</style>
