<template>
  <div class="products-container">
    <div
      class="products-grid"
      :class="{ 'products-grid--mobile-slider': useMobileSliderLayout }"
      v-if="!loading_products && products?.length"
    >
      <div
        v-for="product in visibleProducts"
        :key="product.id"
        class="product-card aos-init aos-animate"
        data-aos="flip-left"
        data-aos-easing="ease-out-cubic"
        data-aos-duration="1000"
        :style="getCardAccentStyle(product)"
      >
        <NuxtLink :to="getProductLink(product)" class="product-card__link">
          <div class="product-media image-wrapper">
            <span class="product-media__glow" aria-hidden="true"></span>
            <img
              :src="product.image || defaultImage"
              :alt="product.name"
              loading="lazy"
              decoding="async"
              @error="handleImageError"
              class="product-img"
            />

            <button
              type="button"
              class="fav_icon"
              :class="{
                isFav: product.is_favorite,
                activeFavorite: product.isActive,
              }"
              :aria-label="$t('Home.my_favorites')"
              @click.prevent.stop="addToFavautire(product)"
            >
              <span class="parent-fav" v-if="!loading[product.id]">
                <i class="fas fa-heart"></i>
              </span>
              <span
                class="spinner-border spinner-border-sm m-0"
                v-if="loading[product.id]"
                role="status"
                aria-hidden="true"
              ></span>
            </button>

            <div class="discount" v-if="hasDiscount(product)">
              <span class="discount-text">
                <span>{{ $t("Home.discount") }}</span>
                {{ product.discount }}
              </span>
            </div>
          </div>

          <div class="product-card__body">
            <h2 class="product-card__title">{{ product.name }}</h2>

            <p
              v-if="!isCompany && hasProductPrice(product)"
              class="product-card__price"
            >
              {{ formatPrice(product.min_price) }}
              {{ $t("Products.currency") }}
            </p>

            <div
              v-if="getProductBadges(product).length"
              class="product-card__badges"
            >
              <span
                v-for="(badge, index) in getProductBadges(product)"
                :key="`${product.id}-badge-${index}`"
                class="product-card__badge"
              >
                {{ badge }}
              </span>
            </div>

            <div
              v-if="getProductCharacteristics(product).length"
              class="product-card__characteristics"
            >
              <div
                v-for="item in getProductCharacteristics(product)"
                :key="item.id || item.name"
                class="product-card__characteristic"
              >
                <span class="product-card__characteristic-icon">
                  <img
                    v-if="resolveCharacteristicIcon(item)"
                    :src="resolveCharacteristicIcon(item)"
                    :alt="item.name || ''"
                    loading="lazy"
                    @error="handleCharacteristicIconError"
                  />
                  <i v-else class="fas fa-check" aria-hidden="true"></i>
                </span>
                <span class="product-card__characteristic-label">
                  {{ item.name || item.title || item.text }}
                </span>
              </div>
            </div>
          </div>
        </NuxtLink>

        <div class="product-card__actions">
          <button
            type="button"
            class="product-card__cart-btn cart-btn"
            :class="{
              'is-added': isProductAdded(product),
              'is-loading': !!cartLoading[product.id],
            }"
            :aria-label="
              isProductAdded(product)
                ? $t('Products.added_to_cart_aria')
                : $t('Products.add_to_cart_aria')
            "
            :title="
              isProductAdded(product)
                ? $t('Products.added_to_cart_aria')
                : $t('Products.add_to_cart_aria')
            "
            :disabled="!!cartLoading[product.id]"
            @click.prevent.stop="handleQuickAddClick(product)"
          >
            <span
              v-if="cartLoading[product.id]"
              class="spinner-border spinner-border-sm m-0"
              role="status"
              aria-hidden="true"
            ></span>
            <template v-else-if="isProductAdded(product)">
              <i class="fas fa-check" aria-hidden="true"></i>
              <i class="fas fa-shopping-cart" aria-hidden="true"></i>
            </template>
            <template v-else>
              <i class="fas fa-shopping-cart" aria-hidden="true"></i>
              <i class="fas fa-plus product-card__cart-plus" aria-hidden="true"></i>
            </template>
          </button>
        </div>
      </div>
    </div>

    <ProductQuickAddDialog
      v-model:visible="quickAddVisible"
      :listing-product="quickAddListingProduct"
      :product-details="quickAddDetails"
      @added="onQuickAddSuccess"
      @selection-change="onQuickAddSelectionChange"
    />

    <div
      v-if="showPaginationControls"
      class="products-pagination"
      aria-label="products pagination"
    >
      <div class="pagination-dots">
        <button
          v-for="page in totalPages"
          :key="page"
          type="button"
          class="pagination-dot"
          :class="{ active: page === currentPage }"
          :aria-label="`Go to products page ${page}`"
          :aria-pressed="page === currentPage"
          @click="goToPage(page)"
        ></button>
      </div>
    </div>

    <GlobalNoData
      class="banner-home-no-data"
      :noData_text="$t('NoData.no_products')"
      v-if="!loading_products && !products?.length"
    />

    <div
      class="products-grid"
      :class="{
        'products-grid--mobile-slider': isMobileSlider && visiblePerPage > 1,
      }"
      v-if="loading_products"
    >
      <div
        v-for="product in visiblePerPage"
        :key="product"
        class="product-card product-card--loading"
      >
        <Skeleton width="100%" height="250px" class="product-img"></Skeleton>
        <div class="product-card__body">
          <Skeleton
            class="rounded-2 mb-3"
            width="70%"
            height="1.2rem"
          ></Skeleton>
          <Skeleton class="rounded-2 mb-3" width="40%" height="1rem"></Skeleton>
          <div class="product-card__badges product-card__badges--loading">
            <Skeleton
              v-for="chip in 3"
              :key="chip"
              width="96px"
              height="32px"
              class="rounded-2"
            ></Skeleton>
          </div>
          <div
            class="product-card__characteristics product-card__characteristics--loading"
          >
            <Skeleton
              v-for="item in 4"
              :key="item"
              width="100%"
              height="44px"
              class="rounded-2"
            ></Skeleton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import ProductQuickAddDialog from "~/components/products/ProductQuickAddDialog.vue";

const props = defineProps({
  products: {
    type: Array,
    required: true,
  },
  loading_products: {
    type: Boolean,
    required: true,
  },
  withPagination: {
    type: Boolean,
    default: false,
  },
  colorId: {
    type: [Number, String],
    default: null,
  },
});

const { getProductPath } = useProductUrl();
const defaultImage = "/images/defaultCategory.png";

const getProductLink = (product) => {
  const path = getProductPath(product);

  if (props.colorId == null || props.colorId === "") {
    return path;
  }

  return `${path}/${props.colorId}`;
};

const normalizeAccentHex = (value) => {
  const raw = value?.toString().trim();
  if (!raw || !/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw)) return null;
  const withHash = raw.startsWith("#") ? raw : `#${raw}`;
  if (withHash.length === 4) {
    const [, r, g, b] = withHash;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return withHash;
};

const hexToRgbChannels = (hex) => {
  const value = normalizeAccentHex(hex);
  if (!value) return null;
  const int = Number.parseInt(value.slice(1), 16);
  return `${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}`;
};

const resolveProductAccent = (product) =>
  normalizeAccentHex(product?.hexa_num) ||
  normalizeAccentHex(product?.color?.hexa_num) ||
  normalizeAccentHex(product?.main_color) ||
  normalizeAccentHex(product?.gradients?.[0]?.hexa_num) ||
  normalizeAccentHex(product?.colors?.[0]?.hexa_num) ||
  null;

const getCardAccentStyle = (product) => {
  const accent = resolveProductAccent(product);
  if (!accent) return {};
  const rgb = hexToRgbChannels(accent);
  return {
    "--accent": accent,
    ...(rgb ? { "--accent-rgb": rgb } : {}),
  };
};

function handleImageError(event) {
  if (event.target.src.endsWith(defaultImage)) return;
  event.target.src = defaultImage;
}

function handleCharacteristicIconError(event) {
  event.target.style.display = "none";
}

const { response } = responseApi();
const axios = useApi();
const isCompany = useCookie("user_type").value == "company" ? true : false;
const { successToast, errorToast } = toastMsg();
const loading = ref({});
const cartLoading = ref({});
const visiblePerPage = 3;
const currentPage = ref(1);
const isMobileSlider = ref(false);
const MOBILE_SLIDER_QUERY = "(max-width: 550px)";

const syncMobileSlider = () => {
  if (!import.meta.client) return;
  isMobileSlider.value = window.matchMedia(MOBILE_SLIDER_QUERY).matches;
};

onMounted(() => {
  syncMobileSlider();
  window
    .matchMedia(MOBILE_SLIDER_QUERY)
    .addEventListener("change", syncMobileSlider);
  syncAddedStateFromCart();
});

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  window
    .matchMedia(MOBILE_SLIDER_QUERY)
    .removeEventListener("change", syncMobileSlider);
});

const useDesktopPagination = computed(
  () => props.withPagination && !isMobileSlider.value,
);

const totalPages = computed(() => {
  if (!useDesktopPagination.value) return 1;
  return Math.max(1, Math.ceil((props.products?.length || 0) / visiblePerPage));
});

const visibleProducts = computed(() => {
  if (!useDesktopPagination.value) return props.products;
  const start = (currentPage.value - 1) * visiblePerPage;
  return props.products.slice(start, start + visiblePerPage);
});

const showPaginationControls = computed(
  () => useDesktopPagination.value && totalPages.value > 1,
);

const useMobileSliderLayout = computed(
  () => isMobileSlider.value && (visibleProducts.value?.length || 0) > 1,
);

const goToPage = (page) => {
  currentPage.value = Math.min(Math.max(page, 1), totalPages.value);
};

watch(
  () => props.products,
  () => {
    currentPage.value = 1;
  },
);

const emit = defineEmits(["toggleFavautire"]);
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });
const { locale } = useI18n();

const tokenCookie = useCookie("token");
const { getGuestId } = useGuestUser();
const {
  buildCartConfigKey,
  productHasConfigurableOptions,
  fetchProductDetails,
  fetchCartConfigKeys,
  addConfiguredProductToCart,
} = useProductQuickAdd();

const cartConfigKeys = ref(new Set());
const lastAddedConfigByProduct = ref({});
const dialogSelectionKeyByProduct = ref({});
const quickAddVisible = ref(false);
const quickAddListingProduct = ref(null);
const quickAddDetails = ref(null);
const detailsCache = ref({});

const syncAddedStateFromCart = async () => {
  try {
    cartConfigKeys.value = await fetchCartConfigKeys();
  } catch (error) {
    console.error("Failed to sync cart config keys:", error);
  }
};

const isDialogOpenForProduct = (product) =>
  quickAddVisible.value &&
  String(quickAddListingProduct.value?.id) === String(product?.id);

const isProductAdded = (product) => {
  if (!product?.id) return false;

  // While configuring in the dialog, only the current selection counts.
  if (isDialogOpenForProduct(product)) {
    const selectionKey = dialogSelectionKeyByProduct.value[product.id];
    return Boolean(selectionKey && cartConfigKeys.value.has(selectionKey));
  }

  const lastAdded = lastAddedConfigByProduct.value[product.id];
  if (lastAdded) {
    return cartConfigKeys.value.has(lastAdded);
  }

  const baseKey = buildCartConfigKey({ productId: product.id });
  if (cartConfigKeys.value.has(baseKey)) return true;

  // Cold load: any matching cart line for this product.
  const prefix = `${String(product.id).trim().toLowerCase()}|`;
  for (const key of cartConfigKeys.value) {
    if (String(key).startsWith(prefix)) return true;
  }

  return false;
};

const markConfigAdded = (productId, configKey, altConfigKey = "") => {
  if (!productId || !configKey) return;
  lastAddedConfigByProduct.value = {
    ...lastAddedConfigByProduct.value,
    [productId]: configKey,
  };
  const next = new Set(cartConfigKeys.value);
  next.add(configKey);
  if (altConfigKey) next.add(altConfigKey);
  cartConfigKeys.value = next;
};

const handleQuickAddClick = async (product) => {
  if (!product?.id || cartLoading.value[product.id]) return;

  cartLoading.value[product.id] = true;

  try {
    let details = detailsCache.value[product.id];
    if (!details) {
      details = await fetchProductDetails(product.id);
      if (details) {
        detailsCache.value = {
          ...detailsCache.value,
          [product.id]: details,
        };
      }
    }

    const source = details || product;
    const hasOptions = productHasConfigurableOptions(source);

    if (hasOptions) {
      quickAddListingProduct.value = product;
      quickAddDetails.value = details || product;
      quickAddVisible.value = true;
      return;
    }

    // No configurable options — add immediately.
    const result = await addConfiguredProductToCart({
      productId: product.id,
      type: source?.type || "simple",
      quantity: 1,
    });

    if (result.ok) {
      const configKey =
        result.configKey || buildCartConfigKey({ productId: product.id });
      markConfigAdded(product.id, configKey);
      successToast(result.message || t("Products.add_to_cart_success"));
    }
  } catch (error) {
    console.error("Quick add failed:", error);
    errorToast(t("validation.general_error"));
  } finally {
    cartLoading.value[product.id] = false;
  }
};

const onQuickAddSuccess = ({ productId, configKey, altConfigKey }) => {
  markConfigAdded(productId, configKey, altConfigKey);
  dialogSelectionKeyByProduct.value = {
    ...dialogSelectionKeyByProduct.value,
    [productId]: configKey,
  };
};

const onQuickAddSelectionChange = ({ productId, configKey }) => {
  if (!productId || !configKey) return;
  dialogSelectionKeyByProduct.value = {
    ...dialogSelectionKeyByProduct.value,
    [productId]: configKey,
  };
};

const config = computed(() => {
  const headers = {
    lang: locale.value,
  };
  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  }
  return { headers };
});

const formatPrice = (value) => {
  const amount = Number.parseFloat(String(value || "").replace(/[^\d.-]/g, ""));
  if (Number.isNaN(amount)) {
    return value;
  }

  return amount.toLocaleString(locale.value === "ar" ? "ar-SA" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const hasProductPrice = (product) => {
  const price = product?.min_price?.toString().trim();
  return !!price && price !== "0.00" && price !== "0";
};

const getProductBadges = (product) => {
  const badges = [t("Products.available")];

  if (product?.category) {
    badges.push(String(product.category).trim());
  }

  const featureNames = (product?.features || [])
    .map((feature) => feature?.name?.trim())
    .filter(Boolean);

  const maxBadges = 3;
  const remainingSlots = Math.max(0, maxBadges - badges.length);
  badges.push(...featureNames.slice(0, remainingSlots));

  return badges.slice(0, maxBadges);
};

const getProductCharacteristics = (product) => {
  return (product?.characteristics || []).slice(0, 4);
};

const resolveCharacteristicIcon = (item) => {
  const icon =
    item?.icon ||
    item?.image ||
    item?.icon_url ||
    item?.iconUrl ||
    item?.img ||
    "";

  return typeof icon === "string" && icon.trim() && icon !== "null"
    ? icon.trim()
    : "";
};

const addToFavautire = async (product) => {
  const previousFavorite = product.is_favorite;
  product.is_favorite = !product.is_favorite;
  loading.value[product.id] = true;

  try {
    const fd = new FormData();
    let url = `favorite-product/${product.id}`;

    if (!tokenCookie.value) {
      const guestId = await getGuestId();
      if (!guestId) {
        product.is_favorite = previousFavorite;
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, config.value);
    if (response(res) == "success") {
      successToast(res.data.msg);
      emit("toggleFavautire", product.id);
    } else {
      product.is_favorite = previousFavorite;
      errorToast(res.data.msg);
    }
  } catch (err) {
    console.error(err);
    product.is_favorite = previousFavorite;
  } finally {
    loading.value[product.id] = false;
  }
};

const hasDiscount = (product) => {
  const discount = product?.discount?.toString().trim();
  return (
    !!discount &&
    discount !== "0" &&
    discount !== "0%" &&
    discount !== "0 %" &&
    parseFloat(discount) > 0
  );
};
</script>

<style lang="scss" scoped>
@property --border-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

@keyframes product-border-flow {
  to {
    --border-angle: 360deg;
  }
}

@keyframes product-card-sheen {
  0% {
    transform: translateX(-140%) skewX(-16deg);
    opacity: 0;
  }
  18% {
    opacity: 1;
  }
  72% {
    opacity: 1;
  }
  100% {
    transform: translateX(320%) skewX(-16deg);
    opacity: 0;
  }
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.product-card {
  --premium-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --accent: var(--main);
  --accent-rgb: 34, 45, 90;

  position: relative;
  z-index: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid #f0f2f5;
  border-radius: 16px;
  background-color: #ffffff;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
  transition:
    transform 0.45s var(--premium-ease),
    box-shadow 0.45s var(--premium-ease),
    border-color 0.45s ease;
  will-change: transform, box-shadow;

  /* Animated thin border flow (card hover) */
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 5;
    border-radius: inherit;
    padding: 1.5px;
    pointer-events: none;
    opacity: 0;
    background: conic-gradient(
      from var(--border-angle),
      transparent 0deg,
      transparent 250deg,
      rgba(var(--accent-rgb), 0.08) 290deg,
      rgba(var(--accent-rgb), 0.75) 325deg,
      rgba(var(--accent-rgb), 0.12) 350deg,
      transparent 360deg
    );
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    transition: opacity 0.45s var(--premium-ease);
  }

  /* Full-card butter sheen — sweeps through image + body */
  &::after {
    content: "";
    position: absolute;
    top: -15%;
    bottom: -15%;
    left: 0;
    z-index: 4;
    width: 48%;
    pointer-events: none;
    border-radius: inherit;
    background: linear-gradient(
      105deg,
      transparent 0%,
      rgba(255, 255, 255, 0) 32%,
      rgba(255, 255, 255, 0.22) 46%,
      rgba(255, 255, 255, 0.5) 50%,
      rgba(255, 255, 255, 0.22) 54%,
      rgba(255, 255, 255, 0) 68%,
      transparent 100%
    );
    opacity: 0;
    transform: translateX(-140%) skewX(-16deg);
    will-change: transform, opacity;
  }

  &--loading {
    pointer-events: none;
  }
}

@media (hover: hover) and (pointer: fine) {
  .product-card:hover {
    transform: translateY(-6px);
    border-color: rgba(var(--accent-rgb), 0.22);
    box-shadow:
      0 22px 40px -16px rgba(15, 23, 42, 0.16),
      0 10px 18px -10px rgba(15, 23, 42, 0.08),
      0 0 0 1px rgba(var(--accent-rgb), 0.04);

    &::before {
      opacity: 1;
      animation: product-border-flow 3.2s linear infinite;
    }

    &::after {
      animation: product-card-sheen 0.95s var(--premium-ease) both;
    }

    .product-media__glow {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.08);
    }

    .product-img {
      transform: scale(1.06) translateY(-2px);
    }

    .cart-btn:not(:disabled):not(.is-added) {
      box-shadow: 0 8px 18px rgba(var(--accent-rgb), 0.3);
    }
  }

  .product-card--loading:hover {
    transform: none;
    border-color: #f0f2f5;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);

    &::before,
    &::after {
      opacity: 0;
      animation: none;
    }
  }
}

:global([dir="rtl"]) .product-card::after {
  left: auto;
  right: 0;
}

@media (hover: hover) and (pointer: fine) {
  :global([dir="rtl"]) .product-card:hover::after {
    animation: product-card-sheen-rtl 0.95s var(--premium-ease) both;
  }
}

@keyframes product-card-sheen-rtl {
  0% {
    transform: translateX(140%) skewX(16deg);
    opacity: 0;
  }
  18% {
    opacity: 1;
  }
  72% {
    opacity: 1;
  }
  100% {
    transform: translateX(-320%) skewX(16deg);
    opacity: 0;
  }
}

.product-card__link {
  flex: 1;
  display: flex;
  flex-direction: column;
  color: inherit;
  text-decoration: none;
}

.product-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  padding: 20px 18px 10px;
}

.product-card__actions {
  display: flex;
  justify-content: flex-end;
  padding: 0 18px 18px;
  margin-top: auto;
}

.product-card__cart-btn,
.product-card .cart-btn {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 72px;
  height: 40px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: var(--main);
  color: #fff;
  box-shadow: 0 4px 12px rgba(34, 45, 90, 0.22);
  transition:
    background-color 0.25s ease,
    transform 0.25s var(--premium-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    box-shadow 0.25s ease;

  i {
    font-size: 14px;
    line-height: 1;
  }

  .product-card__cart-plus {
    font-size: 11px;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover:not(:disabled) {
      transform: scale(1.06);
      box-shadow: 0 6px 14px rgba(34, 45, 90, 0.28);
    }
  }

  &:disabled {
    opacity: 0.75;
    cursor: wait;
  }

  &.is-added {
    background: #1f9d55;
    box-shadow: 0 4px 12px rgba(31, 157, 85, 0.25);
  }
}

.product-card__title {
  margin: 0;
  color: #111827;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.45;
}

.product-card__price {
  margin: 0;
  color: var(--main);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.3;
}

.product-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 6px 12px;
  border-radius: 6px;
  background-color: rgba(135, 206, 235, 0.1803921569);
  color: #0f1124;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
}

.product-card__characteristics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 12px;
  margin-top: 4px;
}

.product-card__characteristic {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.product-card__characteristic-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  color: #334155;

  img {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }

  i {
    font-size: 14px;
  }
}

.product-card__characteristic-label {
  flex: 1;
  min-width: 0;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.45;
}

.product-media,
.product-card .image-wrapper {
  position: relative;
  width: 100%;
  height: 250px;
  overflow: hidden;
  background-color: #f8fafc;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
}

.product-media__glow {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 0;
  width: 62%;
  height: 62%;
  pointer-events: none;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--accent-rgb), 0.3) 0%,
    rgba(var(--accent-rgb), 0.14) 42%,
    rgba(var(--accent-rgb), 0) 72%
  );
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.88);
  transition:
    opacity 0.55s var(--premium-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    transform 0.55s var(--premium-ease, cubic-bezier(0.22, 1, 0.36, 1));
  will-change: opacity, transform;
}

.product-media .product-img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  transition: transform 0.55s var(--premium-ease, cubic-bezier(0.22, 1, 0.36, 1));
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .product-card,
  .product-card::before,
  .product-card::after,
  .product-media__glow,
  .product-media .product-img,
  .product-card .cart-btn,
  .fav_icon {
    transition: none !important;
    animation: none !important;
  }

  .product-card:hover {
    transform: none;

    &::before,
    &::after {
      opacity: 0;
      animation: none;
    }

    .product-media__glow {
      opacity: 0.35;
      transform: translate(-50%, -50%) scale(1);
    }

    .product-img {
      transform: none;
    }
  }

  .product-card .cart-btn:hover:not(:disabled) {
    transform: none;
  }
}

.fav_icon {
  position: absolute;
  top: 14px;
  left: 14px !important;
  right: auto !important;
  z-index: 3;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #f4f4f4;
  color: #aaa;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(15, 17, 36, 0.08);
  transition:
    transform 0.25s var(--premium-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    background-color 0.2s ease,
    color 0.2s ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: scale(1.08);
      color: #c0392b;
    }
  }

  &.isFav,
  &.activeFavorite {
    color: #c0392b;
    background: #fff1f0;
  }

  .parent-fav {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  i {
    color: inherit !important;
  }
}

.discount {
  position: absolute;
  top: 0;
  right: 0 !important;
  left: auto !important;
  z-index: 3;
  min-width: 78px;
  min-height: 34px;
  padding: 7px 13px;
  border-radius: 0 0 0 8px;
  background: #b71916;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;

  .discount-text {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }
}

.products-pagination {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pagination-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.pagination-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #d9dce2;
  transition:
    width 0.2s ease,
    background-color 0.2s ease;

  &.active {
    width: 28px;
    background: var(--main);
  }
}

.product-card__badges--loading,
.product-card__characteristics--loading {
  margin-top: 4px;
}

@media (max-width: 992px) {
  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 550px) {
  .products-container {
    margin-inline: -16px;
    overflow: hidden;
  }

  .products-grid {
    grid-template-columns: 1fr;
    gap: 14px;
    padding-inline: 16px;
  }

  .products-grid--mobile-slider {
    display: flex;
    align-items: stretch;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 16px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .product-card {
      flex: 0 0 calc(100% - 32px);
      max-width: 300px;
      scroll-snap-align: start;
      opacity: 1 !important;
      transform: none !important;
    }
  }

  .product-media {
    height: 210px;
  }

  .product-card__body {
    gap: 10px;
    padding: 16px 14px 8px;
  }

  .product-card__actions {
    padding: 0 14px 14px;
  }

  .product-card__cart-btn {
    min-width: 64px;
    height: 38px;
  }

  .product-card__title {
    font-size: 17px;
    line-height: 1.55;
  }

  .product-card__characteristics {
    display: grid;
    // grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 6px;
    margin-top: auto;
    overflow: hidden;
  }

  .product-card__characteristic {
    min-width: 0;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 38px;
    padding: 6px 4px;
    border-radius: 8px;
    // background: #f8fbff;
    text-align: center;
  }

  .product-card__characteristic-icon {
    width: 28px;
    height: 28px;

    img {
      width: 18px;
      height: 18px;
    }
  }

  .product-card__characteristic-label {
    flex: 0 1 auto;
    width: auto;
    min-width: 0;
    font-size: 11px;
    line-height: 1.35;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .products-pagination {
    display: none;
  }
}
</style>
