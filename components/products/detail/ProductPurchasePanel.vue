<template>
  <div class="product-details mb-5">
    <div class="head-info mb-3">
      <h3 class="main-title lg mb-0 main-cl" v-if="!loading">
        {{ product.name }}
      </h3>
      <div class="product-actions-row mb-3">
        <div class="product-round-actions">
          <div
            class="fav_icon"
            @click="$emit('add-to-favorite')"
            :class="{ isFav: product?.is_favorite && isLoggedIn }"
          >
            <div
              v-if="!loadingfav"
              class="d-flex align-items-center justify-content-center"
            >
              <i class="fas fa-heart"></i>
            </div>
            <i class="fa-solid fa-spinner fa-spin fz-16" v-if="loadingfav"></i>
          </div>
        </div>
      </div>

      <!-- <Skeleton v-if="loading" height=".7rem" width="160px"></Skeleton> -->
    </div>

    <span
      class="info-icon-wrapper mb-3"
      v-if="product?.has_warranty && !loading"
    >
      <h4 class="main-title mb-0 main-cl">
        {{ product?.warranty_text_short }}
      </h4>
      <span class="info-icon is_red" aria-hidden="true">
        <i class="fas fa-info"></i>
      </span>

      <div class="info-tooltip" role="tooltip">
        <p class="title-tooltip">{{ product?.warranty_text }}</p>
      </div>
    </span>

    <p
      class="desc mb-4 desc-detaile"
      v-if="!loading"
      v-html="sanitizeHtml(product.description)"
    ></p>

    <Skeleton class="mb-3" v-if="loading" height="10px" width="100%"></Skeleton>
    <div
      class="price-section"
      v-if="!loading && isPerson"
      :class="{ 'price-section--out-of-stock': isOutOfStock }"
    >
      <div class="price-row">
        <span class="price-amount">{{ displayPriceAmount }}</span>
        <img
          src="@/assets/images/Saudi_Riyal.svg"
          :alt="$t('Products.currency')"
          class="currency-img"
        />
        <span v-if="hasRealDiscount" class="price-before-discount">
          {{ displayPriceBeforeDiscount }}
        </span>
        <span class="price-vat">{{ $t("common.including_tax") }}</span>
      </div>
      <p v-if="isOutOfStock" class="out-of-stock-notice" role="status">
        <i class="fa-solid fa-circle-xmark" aria-hidden="true"></i>
        {{ $t("Products.out_of_stock") }}
      </p>
      <i
        class="fa-solid fa-spinner fa-spin price-loading"
        v-if="loadingMinPrice"
      ></i>
    </div>
    <div v-else-if="!loading" class="quotation-price-note">
      <i class="fa-regular fa-file-lines" aria-hidden="true"></i>
      <div>
        <strong>{{ $t("Products.quotation_price_title") }}</strong>
        <span>{{ $t("Products.quotation_price_desc") }}</span>
      </div>
    </div>

    <div
      class="product-promo-widgets"
      v-if="isPerson && !loading && product?.min_price && !isOutOfStock"
    >
      <div
        :key="`tabby-${tabbyPromoKey}`"
        id="TabbyPromo"
        class="promo-widget-box"
        :class="{ 'is-visible': showTabbyPromoWidget }"
      ></div>
      <div
        :key="`tamara-${tamaraPromoKey}`"
        id="TamaraPromoPDP"
        class="promo-widget-box"
        :class="{ 'is-visible': showTamaraPromoWidget }"
      ></div>
    </div>

    <Skeleton class="mb-3" v-if="loading" height="10px" width="50%"></Skeleton>

    <!-- <h3
        class="main-title lg bold main-cl lg mb-4"
        v-if="!loading && product.features?.length"
      >
        {{ $t("fields.product_features") }}
      </h3> -->

    <div
      key="product-features-skeleton"
      class="product-table gap-2 d-flex mb-3"
      v-if="loading"
    >
      <Skeleton class="skeleton-span" v-for="i in 3" :key="i"></Skeleton>
    </div>

    <div
      key="product-features"
      v-if="product.features?.length && !loading"
      class="product-table d-flex gap-3 flex-wrap mb-4"
    >
      <span v-for="feature in product.features" :key="feature.id">{{
        feature.name
      }}</span>
    </div>

    <div
      key="product-gloss-degree"
      class="accordian-section accordian-section--static mb-4"
      v-if="product?.type == 'multi' && product?.gloss_degree"
    >
      <span class="d-flex align-items-center gap-2 flex-wrap">
        {{ $t("common.gloss_degree") }} :
        <span class="section_gloss_degree">
          {{ product?.gloss_degree }}
        </span>
      </span>
    </div>

    <!-- select color -->
    <div
      key="product-color-select"
      class="accordian-section mb-4"
      v-if="product?.type == 'multi'"
      @click="$emit('open-color')"
    >
      <span class="d-flex align-items-center gap-3">
        {{ $t("Products.select_color") }} :
        {{ finalSelectedColorDisplay }} &nbsp; {{ selectedNumber }}
        <div
          v-if="colorSwatchStyle"
          class="color-product-select"
          :style="colorSwatchStyle"
        ></div>
      </span>
      <i
        class="fa-solid"
        :class="locale == 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'"
      ></i>
    </div>

    <!-- select size -->
    <div
      key="product-size-select"
      class="accordian-section mb-4"
      v-if="product?.type == 'multi'"
      @click="$emit('open-size')"
    >
      <span>{{ $t("Products.select_size") }} : {{ selectedSizeDisplay }}</span>
      <i
        class="fa-solid"
        :class="locale == 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'"
      ></i>
    </div>

    <!-- size select -->
    <div v-if="product?.type == 'simple'">
      <GlobalCustomDropdown
        class="custum-input-icon"
        :label="$t('products.standards')"
        v-model="serviceDetailsProxy"
        :options="product?.standards"
        :placeholder="$t('products.standards_placeholder')"
      />
    </div>

    <!-- add to cart -->
    <div key="product-quantity" class="quantity-block">
      <h5 class="quantity-title">
        {{ $t("Products.quantity") }}
      </h5>
      <div class="counter-section m-auto" v-if="!loading">
        <button
          class="plus-btn"
          @click="$emit('update-counter', 'plus')"
          :disabled="isOutOfStock || cartNum >= product.quantity || loadingCart"
        >
          <i class="fas fa-plus plus"></i>
        </button>
        <input
          type="number"
          class="counter text-center"
          min="1"
          :max="product.quantity"
          v-model="cartNumProxy"
          readonly
        />
        <button
          class="minus-btn"
          :disabled="isOutOfStock || cartNum == 1 || loadingCart"
          @click="$emit('update-counter', 'minus')"
        >
          <i class="fas fa-minus minus"></i>
        </button>
      </div>
      <Skeleton
        v-else
        width="180px"
        height="44px"
        class="quantity-skeleton m-auto"
      ></Skeleton>
    </div>

    <div key="product-add-cart" class="product-add-cart-wrap" v-if="!loading">
      <button
        class="custom-btn product-add-cart"
        @click="$emit('add-to-cart')"
        :disabled="loading || loadingCart || isOutOfStock"
      >
        {{ $t("Products.add_to_cart") }}
        <span class="spinner-border-sm" v-if="loadingCart">
          <i class="fa-solid fa-spinner fa-spin fz-16"></i>
        </span>
      </button>
    </div>
    <div class="product-add-cart-wrap" v-else>
      <Skeleton
        width="240px"
        height="48px"
        class="product-add-cart-skeleton"
      ></Skeleton>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  product: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
  loadingfav: { type: Boolean, default: false },
  loadingCart: { type: Boolean, default: false },
  loadingMinPrice: { type: Boolean, default: false },
  isLoggedIn: { type: Boolean, default: false },
  isPerson: { type: Boolean, default: true },
  isOutOfStock: { type: Boolean, default: false },
  hasRealDiscount: { type: Boolean, default: false },
  displayPriceAmount: { type: [String, Number], default: "" },
  displayPriceBeforeDiscount: { type: [String, Number], default: "" },
  tabbyPromoKey: { type: [String, Number], default: 0 },
  tamaraPromoKey: { type: [String, Number], default: 0 },
  showTabbyPromoWidget: { type: Boolean, default: false },
  showTamaraPromoWidget: { type: Boolean, default: false },
  finalSelectedColorDisplay: { type: String, default: "" },
  selectedNumber: { type: [String, Number], default: "" },
  selectedHexaNum: { type: String, default: "" },
  selectedImageUrl: { type: String, default: "" },
  selectedSizeDisplay: { type: String, default: "" },
  locale: { type: String, default: "ar" },
  cartNum: { type: Number, default: 1 },
  serviceDetails: { type: Object, default: null },
  sanitizeHtml: { type: Function, required: true },
});

const emit = defineEmits([
  "add-to-favorite",
  "open-color",
  "open-size",
  "update-counter",
  "add-to-cart",
  "update:cartNum",
  "update:serviceDetails",
]);

const cartNumProxy = computed({
  get: () => props.cartNum,
  set: (value) => emit("update:cartNum", value),
});

const serviceDetailsProxy = computed({
  get: () => props.serviceDetails,
  set: (value) => emit("update:serviceDetails", value),
});

const colorSwatchStyle = computed(() => {
  if (props.selectedHexaNum) {
    return { backgroundColor: props.selectedHexaNum };
  }

  if (props.selectedImageUrl) {
    return {
      backgroundImage: `url(${props.selectedImageUrl})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }

  return null;
});
</script>

<style lang="scss" scoped>
.color-product-select {
  width: 25px;
  height: 25px;
  transform: rotate(45deg);
  border-radius: 2px;
}

.product-table {
  max-width: 100%;
  min-width: 0;

  span {
    width: fit-content !important;
    max-width: 100% !important;
    min-width: 0;
    overflow-wrap: anywhere;
    word-break: break-word;
    -webkit-line-clamp: unset;
    white-space: normal !important;
  }
}
.currency-img {
  width: 20px;
  height: 20px;
}
:deep(.dropdown_card) {
  box-shadow: none !important;
  border: 1px solid rgba(6, 23, 148, 0.2392156863) !important;
}
:deep(.p-dropdown) {
  background-color: #f1f0fa;
  outline: 0 !important;
}

.product-details {
  padding-inline-start: 16px;
  max-width: 100%;
  min-width: 0;
  overflow-x: clip;

  @media (max-width: 991px) {
    padding-inline-start: 0;
  }
}

.product-actions-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.product-round-actions {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.head-info {
  margin-top: 0 !important;
  text-align: center;
  display: flex;
  justify-content: space-between;
  .main-title {
    color: #0f1124;
    font-size: 30px;
    font-weight: 800;
    line-height: 1.4;
  }
}

.head-info {
  margin-top: 50px;
}

.desc-detaile {
  text-align: start;
  color: #5b5252 !important;
  font-size: 15px;
  line-height: 1.9;
  margin-inline: auto;
  * {
    max-width: 100%;
  }
}

.price-section {
  margin: 20px 0 12px;
}

.price-section--out-of-stock .price-row {
  opacity: 0.72;
}

.out-of-stock-notice {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 0;
  padding: 8px 14px;
  border-radius: 999px;
  background: #fef2f2;
  color: #b42318;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.4;
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 8px;
}

.price-amount {
  color: #222d5a;
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}

.price-vat {
  color: #222d5a;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.4;
}

.price-before-discount {
  color: #9ca3af;
  font-size: 18px;
  font-weight: 500;
  text-decoration: line-through;
  line-height: 1;
}

.price-loading {
  margin-top: 8px;
  color: #222d5a;
}

.quotation-price-note {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 20px 0 12px;
  padding: 14px 16px;
  border: 1px solid #dbe4f0;
  border-radius: 12px;
  background: #f8fafc;
  color: #222d5a;
  text-align: start;
}

.quotation-price-note i {
  flex: 0 0 auto;
  margin-top: 3px;
  color: #2f3f78;
  font-size: 18px;
}

.quotation-price-note strong,
.quotation-price-note span {
  display: block;
}

.quotation-price-note strong {
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 800;
}

.quotation-price-note span {
  color: #5d667a;
  font-size: 13px;
  line-height: 1.7;
}

.product-promo-widgets {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 100%;
  min-width: 0;

  &:has(.promo-widget-box.is-visible) {
    margin-bottom: 20px;
  }

  &:not(:has(.promo-widget-box.is-visible)) {
    margin-bottom: 0;
  }
}

.promo-widget-box {
  max-width: 100%;
  background: #fff;

  &:not(.is-visible) {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
    pointer-events: none;
  }

  &.is-visible {
    position: static;
    width: auto;
    height: auto;
    min-height: 48px;
    margin: 0;
    padding: 4px 8px;
    overflow: hidden;
    clip: auto;
    white-space: normal;
    // border: 1px solid #e0e0e0;
    border-radius: 10px;
    pointer-events: auto;
  }

  :deep(.tabby-promo-snippet),
  :deep(.styles__tabby-promo-snippet),
  :deep([class*="tabby-promo"]) {
    margin: 0 !important;
    width: 100%;
  }

  :deep(tamara-widget) {
    display: block;
    width: 100%;
  }
}

.accordian-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 48px;
  padding: 0 18px;
  border: 1px solid #d8ddeb;
  border-radius: 8px;
  background: #faf9fc;
  color: #222d5a;
  font-size: 18px;
  font-weight: 500;
  cursor: pointer;

  i {
    font-size: 12px;
    flex-shrink: 0;
  }

  &--static {
    cursor: default;
  }
}

:deep(.section_gloss_degree) {
  background-image: url(~/assets/images/sheen-1.svg);
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  min-height: 21px;
  padding: 2px 12px;
  vertical-align: middle;
}

.quantity-block {
  margin: 24px 0 16px;
  text-align: center;
}

.quantity-title {
  margin: 0 0 12px;
  color: #222d5a;
  font-size: 18px;
  font-weight: 700;
  text-align: center;
}

.quantity-skeleton {
  border-radius: 10px;
}

.product-add-cart-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin: 0 0 24px;
}

.product-add-cart {
  width: auto;
  min-width: 220px;
  max-width: 280px;
  margin-inline: auto;
  min-height: 48px;
  padding: 12px 28px;
  border-radius: 10px;
  background: #222d5a !important;
  color: #fff !important;
  font-size: 16px;
  font-weight: 700;
  border: none !important;
  box-shadow: 0 4px 12px rgba(34, 45, 90, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &::before {
    display: none !important;
  }

  &:hover,
  &:focus {
    background: #1a2347 !important;
    color: #fff !important;
    border: none !important;
    box-shadow: 0 6px 16px rgba(34, 45, 90, 0.28);
    transform: translateY(-1px);
  }

  &:hover *,
  &:focus * {
    color: #fff !important;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    transform: none;
  }
}

.product-add-cart-skeleton {
  border-radius: 10px;
  width: 240px !important;
  height: 48px !important;
}

.counter-section {
  background-color: #eff2ff;
  padding: 6px 8px;
  border-radius: 10px;
  width: min(190px, 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;

  .counter {
    width: 56px;
    background-color: transparent;
    border: none;
    color: #222d5a;
    font-size: 18px;
    font-weight: 700;
    outline: none;
  }

  .plus-btn,
  .minus-btn {
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #222d5a;
    color: #fff;
    cursor: pointer;
    font-size: 14px;
    flex-shrink: 0;
    transition: background-color 0.2s ease;

    &:hover:not(:disabled) {
      background-color: #1a2347;
    }

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    i {
      color: #fff;
      font-size: 14px;

      &.plus {
        font-size: 14px;
      }
    }
  }
}

.fav_icon {
  width: 40px;
  height: 40px;
  border: 1px solid #eee;
  border-radius: 50%;
  padding: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ebebeb;
  position: relative;

  i {
    font-size: 20px;
    color: #b5b5b5;
  }
}
</style>
