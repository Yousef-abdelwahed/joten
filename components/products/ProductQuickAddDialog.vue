<template>
  <Dialog
    :visible="visible"
    @update:visible="onVisibleUpdate"
    :dismissableMask="true"
    modal
    :draggable="false"
    :position="drawerPosition"
    appendTo="body"
    :class="['quick-add-dialog', drawerSideClass]"
  >
    <div class="quick-add" v-if="detailProduct" :dir="isRtl ? 'rtl' : 'ltr'">
      <header class="quick-add__header">
        <button
          type="button"
          class="quick-add__close"
          :aria-label="$t('Auth.close')"
          @click="close"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <div class="quick-add__product">
          <img
            :src="detailProduct.image || listingProduct?.image"
            :alt="detailProduct.name"
            class="quick-add__thumb"
            loading="lazy"
            @error="handleImageError"
          />
          <div class="quick-add__product-meta">
            <h3 class="quick-add__title">
              {{ $t("Products.product_options") }}
            </h3>
            <p class="quick-add__name">{{ detailProduct.name }}</p>
          </div>
        </div>
      </header>

      <div v-if="loadingDetails" class="quick-add__loading">
        <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
      </div>

      <template v-else>
        <!-- Gloss (display / single product attribute) -->
        <section
          class="quick-add__section"
          v-if="detailProduct.type === 'multi' && detailProduct.gloss_degree"
        >
          <h4 class="quick-add__label">{{ $t("Products.gloss_level") }}</h4>
          <div class="quick-add__chips">
            <button type="button" class="quick-add__chip is-active" disabled>
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              {{ detailProduct.gloss_degree }}
            </button>
          </div>
        </section>

        <!-- Color -->
        <section
          class="quick-add__section"
          v-if="detailProduct.type === 'multi'"
        >
          <h4 class="quick-add__label">{{ $t("Products.select_color") }}</h4>
          <div
            class="quick-add__selected-color"
            v-if="selectedColorLabel || selectedGradientMeta"
          >
            <span
              class="quick-add__selected-swatch"
              :style="swatchStyle(selectedGradientMeta)"
              :title="selectedColorLabel"
              aria-hidden="true"
            ></span>
            <p class="quick-add__selected-color-text">
              <strong>{{ selectedColorLabel }}</strong>
              <span v-if="selectedColorNumber">{{ selectedColorNumber }}</span>
            </p>
          </div>
          <div class="quick-add__swatches" v-if="previewGradients.length">
            <button
              v-for="grad in previewGradients"
              :key="`preview-${grad.id}`"
              type="button"
              class="quick-add__swatch"
              :class="{
                'is-active': String(selectedGradient) === String(grad.id),
              }"
              :title="grad.name || grad.number"
              :aria-label="grad.name || grad.number"
              :style="swatchStyle(grad)"
              @click="selectGradient(grad)"
            ></button>
          </div>
          <button
            type="button"
            class="quick-add__link-btn"
            @click="colorPickerVisible = true"
          >
            <span>{{ $t("Products.choose_color_from_list") }}</span>
            <i
              class="fa-solid"
              :class="locale === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'"
              aria-hidden="true"
            ></i>
          </button>
        </section>

        <!-- Size -->
        <section
          class="quick-add__section"
          v-if="detailProduct.type === 'multi' && detailProduct.sizes?.length"
        >
          <h4 class="quick-add__label">{{ $t("Products.select_size") }}</h4>
          <div class="quick-add__chips">
            <button
              v-for="size in detailProduct.sizes"
              :key="size.id"
              type="button"
              class="quick-add__chip"
              :class="{ 'is-active': String(selectedSize) === String(size.id) }"
              @click="selectSize(size.id)"
            >
              <i
                v-if="String(selectedSize) === String(size.id)"
                class="fa-solid fa-check"
                aria-hidden="true"
              ></i>
              {{ formatSizeLabel(size) }}
            </button>
          </div>
        </section>

        <!-- Simple standards -->
        <section
          class="quick-add__section"
          v-if="
            detailProduct.type === 'simple' && detailProduct.standards?.length
          "
        >
          <h4 class="quick-add__label">{{ $t("products.standards") }}</h4>
          <div class="quick-add__chips">
            <button
              v-for="standard in detailProduct.standards"
              :key="standard.id"
              type="button"
              class="quick-add__chip"
              :class="{
                'is-active': String(selectedStandardId) === String(standard.id),
              }"
              @click="selectStandard(standard)"
            >
              <i
                v-if="String(selectedStandardId) === String(standard.id)"
                class="fa-solid fa-check"
                aria-hidden="true"
              ></i>
              {{ standard.name || standard.title }}
            </button>
          </div>
        </section>

        <!-- Quantity -->
        <section class="quick-add__section">
          <h4 class="quick-add__label">{{ $t("Products.quantity") }}</h4>
          <div class="quick-add__qty" :aria-label="$t('Products.quantity')">
            <button
              type="button"
              class="quick-add__qty-btn"
              :disabled="quantity <= 1 || loadingCart"
              :aria-label="$t('Products.quantity')"
              @click="quantity = Math.max(1, quantity - 1)"
            >
              <i class="fa-solid fa-minus" aria-hidden="true"></i>
            </button>
            <span class="quick-add__qty-value">{{ quantity }}</span>
            <button
              type="button"
              class="quick-add__qty-btn"
              :disabled="quantity >= maxQuantity || loadingCart"
              @click="quantity = Math.min(maxQuantity, quantity + 1)"
            >
              <i class="fa-solid fa-plus" aria-hidden="true"></i>
            </button>
          </div>
        </section>

        <footer class="quick-add__footer">
          <div class="quick-add__price">
            <span>{{ displayPrice }}</span>
            <span>{{ $t("Products.currency") }}</span>
            <i
              v-if="loadingPrice"
              class="fa-solid fa-spinner fa-spin"
              aria-hidden="true"
            ></i>
          </div>
          <button
            type="button"
            class="custom-btn quick-add__submit"
            :disabled="loadingCart || isOutOfStock || !canSubmit"
            @click="submitAdd"
          >
            <i class="fas fa-shopping-cart" aria-hidden="true"></i>
            {{ $t("Products.add_to_cart") }}
            <span class="spinner-border-sm" v-if="loadingCart">
              <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>
            </span>
          </button>
        </footer>
      </template>
    </div>

    <div v-else class="quick-add__loading">
      <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
    </div>
  </Dialog>

  <!-- Full color picker (card flow only) -->
  <Dialog
    :visible="colorPickerVisible"
    @update:visible="colorPickerVisible = $event"
    :dismissableMask="true"
    modal
    :draggable="false"
    :position="drawerPosition"
    appendTo="body"
    :class="['quick-add-color-dialog', drawerSideClass]"
  >
    <div class="quick-color" :dir="isRtl ? 'rtl' : 'ltr'">
      <header class="quick-color__header">
        <button
          type="button"
          class="quick-add__close"
          :aria-label="$t('Auth.close')"
          @click="colorPickerVisible = false"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <h3 class="quick-color__title">{{ $t("Products.choose_color") }}</h3>
      </header>

      <div class="quick-color__search">
        <input
          v-model="colorSearchQuery"
          type="search"
          class="quick-color__search-input"
          :placeholder="$t('Global.search_color_placeholder_desc')"
        />
        <i
          v-if="isSearching"
          class="fa-solid fa-spinner fa-spin quick-color__search-icon"
          aria-hidden="true"
        ></i>
        <i
          v-else
          class="fa-solid fa-magnifying-glass quick-color__search-icon"
          aria-hidden="true"
        ></i>
      </div>

      <div class="quick-color__body">
        <section class="quick-color__section" v-if="!colorSearchQuery.trim()">
          <h4 class="quick-color__label">{{ $t("Products.main_colors") }}</h4>
          <div
            class="quick-color__main-swatches"
            role="listbox"
            :aria-label="$t('Products.main_colors')"
          >
            <button
              v-for="color in mainColors"
              :key="`main-${color.id}`"
              type="button"
              class="quick-add__swatch"
              :class="{
                'is-active': String(selectedColor) === String(color.id),
              }"
              role="option"
              :aria-selected="String(selectedColor) === String(color.id)"
              :title="color.color_name || color.name"
              :aria-label="color.color_name || color.name"
              :style="mainColorStyle(color)"
              @click="onMainColorSelect(color)"
            ></button>
          </div>
        </section>

        <section class="quick-color__section quick-color__section--subs">
          <h4 class="quick-color__label" v-if="!colorSearchQuery.trim()">
            {{ $t("Products.sub_colors") }}
          </h4>
          <div class="quick-color__list" v-if="subColorRows.length">
            <label
              v-for="grad in subColorRows"
              :key="`sub-${grad.id}`"
              class="quick-color__row"
              :class="{
                'is-selected': String(pendingGradient) === String(grad.id),
              }"
            >
              <input
                type="radio"
                class="quick-color__radio"
                name="quick-add-color"
                :value="grad.id"
                v-model="pendingGradient"
              />
              <span class="quick-color__radio-ui" aria-hidden="true">
                <i
                  class="fas fa-check"
                  v-if="String(pendingGradient) === String(grad.id)"
                ></i>
              </span>
              <span
                class="quick-color__row-swatch"
                :style="swatchStyle(grad)"
              ></span>
              <span class="quick-color__row-meta">
                <strong>{{ grad.name || grad.color_name }}</strong>
                <small v-if="grad.number">{{ grad.number }}</small>
              </span>
            </label>
          </div>
          <p v-else class="quick-color__empty">
            {{ $t("Global.no_colors_found") }}
          </p>
        </section>
      </div>

      <div class="quick-color__footer">
        <button
          type="button"
          class="custom-btn w-100"
          :disabled="!pendingGradient"
          @click="confirmColorPicker"
        >
          {{ $t("Products.confirm_color") }}
        </button>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  visible: { type: Boolean, default: false },
  listingProduct: { type: Object, default: null },
  productDetails: { type: Object, default: null },
});

const emit = defineEmits(["update:visible", "added", "selection-change"]);

const { locale, t } = useI18n({ useScope: "global" });
const { successToast } = toastMsg();
const {
  formatSizeLabel,
  buildCartConfigKey,
  addConfiguredProductToCart,
  updateMinPrice,
  searchProductColors,
} = useProductQuickAdd();

const isRtl = computed(() => String(locale.value || "").startsWith("ar"));
/** AR → right side of screen, EN → left side of screen */
const drawerPosition = computed(() => (isRtl.value ? "right" : "left"));
const drawerSideClass = computed(() =>
  isRtl.value ? "quick-add-drawer--rtl" : "quick-add-drawer--ltr",
);

const defaultImage = "/images/defaultCategory.png";
const detailProduct = ref(null);
const loadingDetails = ref(false);
const loadingCart = ref(false);
const loadingPrice = ref(false);
const quantity = ref(1);
const selectedColor = ref(null);
const selectedGradient = ref(null);
const selectedGradientSnapshot = ref(null);
const selectedSize = ref(null);
const selectedStandardId = ref(null);
const colorPickerVisible = ref(false);
const colorSearchQuery = ref("");
const colorSearchResults = ref([]);
const isSearching = ref(false);
const pendingGradient = ref(null);
const unitPrice = ref("");

let searchTimer = null;

const maxQuantity = computed(() => {
  const qty = Number(detailProduct.value?.quantity);
  return Number.isFinite(qty) && qty > 0 ? qty : 99;
});

const isOutOfStock = computed(() => {
  const qty = Number(detailProduct.value?.quantity);
  return Number.isFinite(qty) && qty <= 0;
});

const findGradientById = (gradientId) => {
  if (!gradientId) return null;

  for (const color of detailProduct.value?.colors?.data || []) {
    const grad = (color.gradients || []).find(
      (g) => String(g.id) === String(gradientId),
    );
    if (grad) {
      return {
        ...grad,
        color_id: grad.color_id || color.id,
        name: grad.name || color.color_name,
      };
    }
    if (String(color.id) === String(gradientId)) {
      return {
        id: color.id,
        color_id: color.id,
        name: color.color_name,
        hexa_num: color.hexa_num,
        number: color.number,
        image: color.image,
      };
    }
  }

  for (const group of colorSearchResults.value) {
    const grad = (group.gradients || []).find(
      (g) => String(g.id) === String(gradientId),
    );
    if (grad) {
      return {
        ...grad,
        color_id: grad.color_id || group.color_id || group.id,
        name: grad.name || group.color_name,
      };
    }
    if (String(group.id) === String(gradientId)) {
      return {
        id: group.id,
        color_id: group.color_id || group.id,
        name: group.color_name,
        hexa_num: group.hexa_num,
        number: group.number,
        image: group.image,
      };
    }
  }

  return null;
};

const selectedGradientMeta = computed(() => {
  if (!selectedGradient.value) return null;

  if (
    selectedGradientSnapshot.value &&
    String(selectedGradientSnapshot.value.id) === String(selectedGradient.value)
  ) {
    return selectedGradientSnapshot.value;
  }

  return findGradientById(selectedGradient.value);
});

const previewGradients = computed(() => {
  const grads = [];
  const seen = new Set();

  const pushGrad = (grad) => {
    if (!grad?.id || seen.has(String(grad.id))) return;
    seen.add(String(grad.id));
    grads.push(grad);
  };

  // Keep the confirmed/selected color visible in the preview row.
  if (selectedGradientMeta.value) {
    pushGrad(selectedGradientMeta.value);
  }

  for (const color of detailProduct.value?.colors?.data || []) {
    for (const grad of color.gradients || []) {
      pushGrad(grad);
      if (grads.length >= 8) return grads;
    }
    if (!color.gradients?.length) {
      pushGrad({
        id: color.id,
        color_id: color.id,
        name: color.color_name,
        hexa_num: color.hexa_num,
        number: color.number,
        image: color.image,
      });
      if (grads.length >= 8) return grads;
    }
  }

  return grads;
});

const mainColors = computed(() => detailProduct.value?.colors?.data || []);

const selectedColorLabel = computed(() => {
  return (
    selectedGradientMeta.value?.name ||
    mainColors.value.find((c) => String(c.id) === String(selectedColor.value))
      ?.color_name ||
    ""
  );
});

const selectedColorNumber = computed(
  () => selectedGradientMeta.value?.number || "",
);

const rememberSelectedGradient = (grad) => {
  if (!grad) {
    selectedGradientSnapshot.value = null;
    return;
  }
  selectedGradientSnapshot.value = {
    id: grad.id,
    color_id: grad.color_id || selectedColor.value || grad.id,
    name: grad.name || grad.color_name || "",
    number: grad.number || "",
    hexa_num: grad.hexa_num || "",
    image: grad.image || "",
  };
};

const searchGradients = computed(() => {
  const all = [];
  const seen = new Set();
  for (const group of colorSearchResults.value) {
    if (group.gradients?.length) {
      for (const grad of group.gradients) {
        if (seen.has(grad.id)) continue;
        seen.add(grad.id);
        all.push(grad);
      }
    } else if (!seen.has(group.id)) {
      seen.add(group.id);
      all.push({
        id: group.id,
        color_id: group.color_id || group.id,
        name: group.color_name,
        hexa_num: group.hexa_num,
        number: group.number,
        image: group.image,
      });
    }
  }
  return all;
});

const subColorRows = computed(() => {
  if (colorSearchQuery.value.trim()) return searchGradients.value;

  const color = mainColors.value.find(
    (c) => String(c.id) === String(selectedColor.value),
  );
  if (!color) return [];
  if (color.gradients?.length) return color.gradients;
  return [
    {
      id: color.id,
      color_id: color.id,
      name: color.color_name,
      hexa_num: color.hexa_num,
      number: color.number,
      image: color.image,
    },
  ];
});

const displayPrice = computed(() => {
  const raw = unitPrice.value || detailProduct.value?.min_price || "0";
  const match = String(raw).match(/[\d,]+\.?\d*/);
  const base = match ? parseFloat(match[0].replace(/,/g, "")) : 0;
  return (base * quantity.value).toFixed(2);
});

const canSubmit = computed(() => {
  if (!detailProduct.value) return false;
  if (detailProduct.value.type === "multi") {
    return Boolean(selectedGradient.value && selectedSize.value);
  }
  if (detailProduct.value.type === "simple") {
    return Boolean(selectedStandardId.value);
  }
  return true;
});

const currentConfigKey = computed(() => {
  if (!detailProduct.value?.id) return "";
  return buildCartConfigKey({
    productId: detailProduct.value.id,
    colorId: detailProduct.value.type === "multi" ? selectedGradient.value : "",
    sizeId: detailProduct.value.type === "multi" ? selectedSize.value : "",
    standardId:
      detailProduct.value.type === "simple" ? selectedStandardId.value : "",
  });
});

watch(currentConfigKey, (key) => {
  if (props.visible && key) {
    emit("selection-change", {
      productId: detailProduct.value?.id,
      configKey: key,
    });
  }
});

watch(colorSearchQuery, (value) => {
  clearTimeout(searchTimer);
  if (!value?.trim()) {
    colorSearchResults.value = [];
    isSearching.value = false;
    return;
  }

  isSearching.value = true;
  searchTimer = setTimeout(async () => {
    colorSearchResults.value = await searchProductColors(
      detailProduct.value?.id,
      value,
    );
    isSearching.value = false;
  }, 400);
});

watch(
  () => [props.visible, props.productDetails, props.listingProduct?.id],
  async ([visible]) => {
    if (!visible) return;
    await bootstrap();
  },
  { immediate: true },
);

const bootstrap = async () => {
  loadingDetails.value = true;
  quantity.value = 1;
  colorPickerVisible.value = false;
  colorSearchQuery.value = "";
  colorSearchResults.value = [];

  detailProduct.value = props.productDetails
    ? JSON.parse(JSON.stringify(props.productDetails))
    : null;

  if (!detailProduct.value) {
    loadingDetails.value = false;
    return;
  }

  unitPrice.value = detailProduct.value.min_price || "";
  initDefaults();
  loadingDetails.value = false;
};

const initDefaults = () => {
  selectedColor.value = null;
  selectedGradient.value = null;
  selectedGradientSnapshot.value = null;
  selectedSize.value = null;
  selectedStandardId.value = null;

  if (detailProduct.value?.type === "multi") {
    const colors = detailProduct.value.colors?.data || [];
    let defaultGrad = null;
    let parent = null;

    for (const color of colors) {
      const found = (color.gradients || []).find((g) => g.is_first_color);
      if (found) {
        defaultGrad = {
          ...found,
          color_id: found.color_id || color.id,
          name: found.name || color.color_name,
        };
        parent = color;
        break;
      }
    }

    if (!defaultGrad && colors[0]) {
      parent = colors[0];
      defaultGrad = parent.gradients?.[0]
        ? {
            ...parent.gradients[0],
            color_id: parent.gradients[0].color_id || parent.id,
            name: parent.gradients[0].name || parent.color_name,
          }
        : {
            id: parent.id,
            color_id: parent.id,
            name: parent.color_name,
            hexa_num: parent.hexa_num,
            number: parent.number,
            image: parent.image,
          };
    }

    if (parent) selectedColor.value = parent.id;
    if (defaultGrad) {
      selectedGradient.value = defaultGrad.id;
      rememberSelectedGradient(defaultGrad);
    }

    const defaultSize =
      detailProduct.value.sizes?.find((s) => s.is_min_price) ||
      detailProduct.value.sizes?.[0];
    if (defaultSize) selectedSize.value = defaultSize.id;
  }

  if (detailProduct.value?.type === "simple") {
    const first = detailProduct.value.standards?.[0];
    if (first) selectedStandardId.value = first.id;
  }
};

const swatchStyle = (grad) => {
  if (grad?.hexa_num) return { backgroundColor: grad.hexa_num };
  if (grad?.image) {
    return {
      backgroundImage: `url(${grad.image})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return { backgroundColor: "#d9dce2" };
};

const mainColorStyle = (color) => {
  const first = color.gradients?.[0];
  return swatchStyle(first || color);
};

const selectGradient = async (grad) => {
  selectedGradient.value = grad.id;
  if (grad.color_id) selectedColor.value = grad.color_id;
  pendingGradient.value = grad.id;
  rememberSelectedGradient(grad);
  await refreshPrice({ colorId: grad.color_id || grad.id });
};

const selectSize = async (sizeId) => {
  selectedSize.value = sizeId;
  await refreshPrice({ sizeId });
};

const selectStandard = async (standard) => {
  selectedStandardId.value = standard.id;
  await refreshPrice({ standardId: standard.id });
};

const onMainColorSelect = (color) => {
  selectedColor.value = color.id;
  const defaultGrad =
    color.gradients?.find((g) => g.is_first_color) || color.gradients?.[0];
  pendingGradient.value = defaultGrad?.id || color.id;
};

const confirmColorPicker = async () => {
  if (!pendingGradient.value) return;

  let gradMeta = findGradientById(pendingGradient.value);

  if (!gradMeta) {
    gradMeta = searchGradients.value.find(
      (g) => String(g.id) === String(pendingGradient.value),
    );
  }

  // Also check current sub-color rows (selected main color gradients).
  if (!gradMeta) {
    gradMeta = subColorRows.value.find(
      (g) => String(g.id) === String(pendingGradient.value),
    );
  }

  if (gradMeta?.color_id) {
    selectedColor.value = gradMeta.color_id;
  } else {
    for (const color of detailProduct.value?.colors?.data || []) {
      const found = (color.gradients || []).find(
        (g) => String(g.id) === String(pendingGradient.value),
      );
      if (found || String(color.id) === String(pendingGradient.value)) {
        selectedColor.value = color.id;
        break;
      }
    }
  }

  selectedGradient.value = pendingGradient.value;
  rememberSelectedGradient(gradMeta || { id: pendingGradient.value });
  colorPickerVisible.value = false;
  await refreshPrice({
    colorId: gradMeta?.color_id || pendingGradient.value,
  });
};

const refreshPrice = async ({ colorId, sizeId, standardId } = {}) => {
  if (!detailProduct.value?.id) return;
  loadingPrice.value = true;
  const payload = await updateMinPrice(detailProduct.value.id, {
    colorId,
    sizeId,
    standardId,
  });
  if (payload?.price != null) {
    unitPrice.value = String(payload.price);
    detailProduct.value.min_price = String(payload.price);
  }
  if (payload?.sizes) {
    detailProduct.value.sizes = payload.sizes;
  }
  loadingPrice.value = false;
};

const submitAdd = async () => {
  if (!canSubmit.value || loadingCart.value) return;

  loadingCart.value = true;
  const result = await addConfiguredProductToCart({
    productId: detailProduct.value.id,
    type: detailProduct.value.type,
    quantity: quantity.value,
    colorId: selectedGradient.value,
    sizeId: selectedSize.value,
    standardId: selectedStandardId.value,
  });
  loadingCart.value = false;

  if (!result.ok) return;

  const sizeMeta = (detailProduct.value.sizes || []).find(
    (s) => String(s.id) === String(selectedSize.value),
  );
  const standardMeta = (detailProduct.value.standards || []).find(
    (s) => String(s.id) === String(selectedStandardId.value),
  );
  const labelConfigKey = buildCartConfigKey({
    productId: detailProduct.value.id,
    colorLabel: [selectedColorLabel.value, selectedColorNumber.value]
      .filter(Boolean)
      .join(" "),
    sizeLabel: formatSizeLabel(sizeMeta),
    standardLabel: standardMeta?.name || standardMeta?.title || "",
  });

  successToast(result.message || t("Products.add_to_cart_success"));
  emit("added", {
    productId: detailProduct.value.id,
    configKey: result.configKey,
    altConfigKey: labelConfigKey,
  });
  close();
};

const close = () => {
  emit("update:visible", false);
};

const onVisibleUpdate = (value) => {
  emit("update:visible", value);
};

const handleImageError = (event) => {
  if (event.target.src.endsWith(defaultImage)) return;
  event.target.src = defaultImage;
};

watch(colorPickerVisible, (open) => {
  if (open) pendingGradient.value = selectedGradient.value;
});
</script>

<style lang="scss" scoped>
.quick-add {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: 100%;
  padding: 4px 2px 8px;
}

.quick-add__header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: sticky;
  top: 0;
  z-index: 2;
  background: #fff;
  padding-bottom: 4px;
}

.quick-add__close {
  align-self: flex-start;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: #f3f4f6;
  color: #111827;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.quick-add__product {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quick-add__thumb {
  width: 56px;
  height: 56px;
  object-fit: contain;
  border-radius: 10px;
  background: #f8fbff;
}

.quick-add__title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 800;
  color: #111827;
}

.quick-add__name {
  margin: 0;
  font-size: 14px;
  color: #4b5563;
}

.quick-add__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quick-add__label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #111827;
}

.quick-add__selected-color {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}

.quick-add__selected-swatch {
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  border-radius: 6px;
  border: 1px solid #d0d5dd;
  box-shadow: 0 0 0 1px rgba(34, 45, 90, 0.08);
}

.quick-add__selected-color-text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  font-size: 13px;
  color: #374151;

  strong {
    font-weight: 700;
    color: #111827;
  }
}

.quick-add__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-add__chip {
  min-height: 40px;
  padding: 8px 14px;
  border: 1px solid #d7dce5;
  border-radius: 10px;
  background: #fff;
  color: #111827;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;

  &.is-active {
    background: var(--main);
    border-color: var(--main);
    color: #fff;
  }

  &:disabled {
    opacity: 1;
    cursor: default;
  }
}

.quick-add__swatches {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  min-height: 42px;
  padding: 4px 4px;
  scrollbar-width: thin;

  &--wrap {
    flex-wrap: wrap;
    overflow: visible;
  }
}

.quick-add__swatch {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px #d0d5dd;
  padding: 0;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;

  &.is-active {
    box-shadow: 0 0 0 2px var(--main);
    transform: scale(1.05);
  }
}

.quick-add__link-btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #f8fafc;
  color: #111827;
  font-size: 13px;
  font-weight: 600;
}

.quick-add__qty {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 6px 10px;
  width: fit-content;
}

.quick-add__qty-btn {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: #f3f4f6;
  color: #111827;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:disabled {
    opacity: 0.45;
  }
}

.quick-add__qty-value {
  min-width: 24px;
  text-align: center;
  font-weight: 700;
}

.quick-add__footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
  position: sticky;
  bottom: 0;
  z-index: 2;
  padding-top: 12px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #fff 28%);
}

.quick-add__price {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 20px;
  font-weight: 800;
  color: var(--main);
}

.quick-add__submit {
  width: 100% !important;
  max-width: none !important;
  gap: 8px;
}

.quick-add__loading {
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--main);
  font-size: 22px;
}

.quick-color {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  min-height: 0;
}

.quick-color__header {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 0 0 auto;
  background: #fff;
}

.quick-color__title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: #111827;
}

.quick-color__search {
  position: relative;
  flex: 0 0 auto;
}

.quick-color__search-input {
  width: 100%;
  min-height: 44px;
  padding-block: 10px;
  padding-inline: 14px 40px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
}

.quick-color__search-icon {
  position: absolute;
  top: 50%;
  inset-inline-end: 14px;
  transform: translateY(-50%);
  color: #6b7280;
}

.quick-color__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 18px;
  min-height: 0;
  overflow: hidden;
}

.quick-color__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 0 0 auto;
  min-width: 0;

  &--subs {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
  }
}

.quick-color__label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #111827;
  line-height: 1.4;
}

.quick-color__main-swatches {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 4px 2px 8px;
  overflow-x: auto;
  overflow-y: hidden;
  flex-wrap: nowrap;
  scrollbar-width: thin;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    height: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d0d5dd;
    border-radius: 999px;
  }
}

.quick-color__list {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-inline-end: 2px;
}

.quick-color__row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  margin: 0;
  padding: 10px 12px;
  border: 1.5px solid #e8edf3;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: #cfd6e2;
  }

  &.is-selected {
    border-color: var(--main);
    background: #f7f9fc;
    box-shadow: 0 0 0 1px var(--main);
  }
}

.quick-color__radio {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.quick-color__radio-ui {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: 1.5px solid #b8c0ce;
  border-radius: 50%;
  background: #fff;
  color: #fff;
  font-size: 10px;

  .quick-color__row.is-selected & {
    border-color: var(--main);
    background: var(--main);
  }
}

.quick-color__row-swatch {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #d0d5dd;
  flex: 0 0 auto;
}

.quick-color__row-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  text-align: start;

  strong {
    font-size: 14px;
    font-weight: 700;
    color: #111827;
    line-height: 1.35;
  }

  small {
    color: #6b7280;
    font-size: 12px;
    line-height: 1.3;
  }
}

.quick-color__empty {
  margin: 0;
  color: #6b7280;
  font-size: 13px;
}

.quick-color__footer {
  flex: 0 0 auto;
  padding-top: 4px;
  background: #fff;
}
</style>

<style lang="scss">
/*
 * Side drawer dock:
 * - Mask forced LTR so flex-end = physical RIGHT, flex-start = physical LEFT
 * - AR (quick-add-drawer--rtl) → right
 * - EN (quick-add-drawer--ltr) → left
 */
.p-dialog-mask.p-component-overlay:has(.quick-add-dialog),
.p-dialog-mask.p-component-overlay:has(.quick-add-color-dialog) {
  display: flex !important;
  flex-direction: row !important;
  align-items: stretch !important;
  direction: ltr !important;
  padding: 0 !important;
  overflow: hidden !important;
}

.p-dialog-mask.p-component-overlay:has(.quick-add-drawer--rtl) {
  justify-content: flex-end !important;
}

.p-dialog-mask.p-component-overlay:has(.quick-add-drawer--ltr) {
  justify-content: flex-start !important;
}

.quick-add-dialog.p-dialog,
.quick-add-color-dialog.p-dialog {
  position: relative !important;
  inset: auto !important;
  top: auto !important;
  left: auto !important;
  right: auto !important;
  bottom: auto !important;
  width: min(460px, 100vw) !important;
  max-width: min(460px, 100vw) !important;
  height: 100% !important;
  max-height: 100% !important;
  margin: 0 !important;
  border-radius: 0 !important;
  box-shadow: 0 0 28px rgba(15, 23, 42, 0.18);
  transform: none !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  opacity: 1 !important;
}

.quick-add-dialog .p-dialog-header,
.quick-add-color-dialog .p-dialog-header {
  display: none;
}

.quick-add-dialog .p-dialog-content,
.quick-add-color-dialog .p-dialog-content {
  flex: 1 1 auto;
  min-height: 0;
  height: auto !important;
  max-height: none !important;
  padding: 18px 16px 16px;
  border-radius: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.quick-add-color-dialog .p-dialog-content {
  display: flex;
  flex-direction: column;
}

.quick-add-drawer--rtl .quick-add,
.quick-add-drawer--rtl .quick-color {
  direction: rtl;
}

.quick-add-drawer--ltr .quick-add,
.quick-add-drawer--ltr .quick-color {
  direction: ltr;
}

@media (max-width: 767px) {
  .quick-add-dialog.p-dialog,
  .quick-add-color-dialog.p-dialog {
    width: 100vw !important;
    max-width: 100vw !important;
  }

  .quick-add-dialog .p-dialog-content,
  .quick-add-color-dialog .p-dialog-content {
    padding: 14px 12px 12px;
  }
}
</style>
