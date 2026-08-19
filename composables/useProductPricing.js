export function useProductPricing({
  product,
  cartNum,
  loading,
  route,
  axios,
  config,
  isLoggedIn,
  errorToast,
  selectedSize,
  gradientColorId,
  colorSearchQuery,
  getSearchGradients,
}) {
// Extract base price from min_price string (remove currency)
const availableQuantity = computed(() => {
  const qty = Number(product.value?.quantity);
  return Number.isFinite(qty) ? qty : 0;
});

const isOutOfStock = computed(() => {
  if (loading.value || !product.value?.id) return false;
  return availableQuantity.value <= 0;
});

const basePrice = computed(() => {
  if (!product.value.min_price) return 0;

  const priceMatch = product.value.min_price.match(/[\d,]+\.?\d*/);
  if (priceMatch) {
    return parseFloat(priceMatch[0].replace(/,/g, ""));
  }
  return 0;
});

// Calculate total price (base price × quantity)
const totalPrice = computed(() => {
  return basePrice.value * cartNum.value;
});

// Check if there's a real discount
const hasRealDiscount = computed(() => {
  const discount = product.value?.discount;
  if (
    !discount ||
    String(discount).trim() === "0%" ||
    String(discount).trim() === "0 %"
  ) {
    return false;
  }

  if (!product.value?.price_before_discount_with_vat) {
    return false;
  }

  const priceBeforeMatch = product.value.price_before_discount_with_vat
    .toString()
    .match(/[\d,]+\.?\d*/);
  const priceBeforeDiscount = priceBeforeMatch
    ? parseFloat(priceBeforeMatch[0].replace(/,/g, ""))
    : 0;

  return priceBeforeDiscount > 0 && priceBeforeDiscount !== basePrice.value;
});

// Format total price with currency
const formattedTotalPrice = computed(() => {
  if (!product.value.min_price) return "";

  const currencyMatch = product.value.min_price.match(/[^\d,.\s]+.*$/);
  const currency = currencyMatch ? currencyMatch[0] : "";

  return `${totalPrice.value.toFixed(2)} ${currency}`;
});

const displayPriceAmount = computed(() => {
  if (!product.value?.min_price && !totalPrice.value) return "";
  return totalPrice.value.toFixed(2);
});

const displayPriceBeforeDiscount = computed(() => {
  if (!product.value?.price_before_discount_with_vat) return "";

  const match =
    product.value.price_before_discount_with_vat.match(/[\d,]+\.?\d*/);

  return match ? match[0] : product.value.price_before_discount_with_vat;
});


// Function to select default size based on is_min_price
function selectDefaultSize() {
  if (!product.value.sizes?.length) {
    return;
  }

  const defaultSize = product.value.sizes.find(
    (size) => size.is_min_price === true,
  );
  if (defaultSize) {
    selectedSize.value = defaultSize.id;
    return;
  }

  const firstSize = product.value.sizes[0];
  if (firstSize) {
    selectedSize.value = firstSize.id;
  }
}


// API call functions for price updates
const loadingMinPrice = ref(false);
const loadingConfirmColor = ref(false);
const loadingConfirmSize = ref(false);

// Function to call API for gradient changes
const applyMinPricePayload = (payload = {}) => {
  product.value.min_price = `${payload.price ?? product.value.min_price}`;

  if (
    payload.price_before_discount_with_vat !== undefined &&
    payload.price_before_discount_with_vat !== null
  ) {
    product.value.price_before_discount_with_vat =
      payload.price_before_discount_with_vat;
  }

  if (payload.spreading_rate) {
    product.value.spreading_rate = payload.spreading_rate;
  }

  if (payload.sizes) {
    product.value.sizes = payload.sizes;
    selectDefaultSize();
  }
};

const updatePriceForColorId = async (colorId) => {
  if (!colorId) return false;

  loadingMinPrice.value = true;
  try {
    const url = `render-min-price/${route.params.id}?color_id=${colorId}`;
    const response = isLoggedIn.value
      ? await axios.get(url, config.value)
      : await axios.get(url);

    if (response.data.key === "success") {
      applyMinPricePayload(response.data.data || {});
      gradientColorId.value = colorId;
      return true;
    }
  } catch (error) {
    console.error("Error updating price for color:", error);
    errorToast("حدث خطأ أثناء تحديث السعر");
  } finally {
    loadingMinPrice.value = false;
  }

  return false;
};

const updatePriceForGradient = async (gradientId) => {
  if (!gradientId) return;

  let colorId = null;

  // Check search gradients first
  const searchGradients = getSearchGradients?.() || [];
  if (colorSearchQuery.value.trim() && searchGradients.length > 0) {
    const grad = searchGradients.find((g) => g.id === gradientId);
    if (grad) {
      colorId = grad.color_id || gradientId;
    }
  }

  // Then check normal colors
  if (!colorId) {
    for (const color of product.value.colors?.data || []) {
      if (color.gradients?.length) {
        const gradient = color.gradients.find((grad) => grad.id === gradientId);
        if (gradient) {
          colorId = gradient.color_id || gradientId;
          break;
        }
      }
    }
  }

  if (!colorId) return;

  await updatePriceForColorId(colorId);
};

// Function to call API for size changes
const updatePriceForSize = async (sizeId) => {
  if (!sizeId) return;

  loadingMinPrice.value = true;
  try {
    const url = `render-min-price/${route.params.id}?size_id=${sizeId}`;
    const response = isLoggedIn.value
      ? await axios.get(url, config.value)
      : await axios.get(url);

    if (response.data.key === "success") {
      const payload = response.data.data || {};
      product.value.min_price = `${payload.price ?? product.value.min_price}`;

      if (
        payload.price_before_discount_with_vat !== undefined &&
        payload.price_before_discount_with_vat !== null
      ) {
        product.value.price_before_discount_with_vat =
          payload.price_before_discount_with_vat;
      }

      if (payload.spreading_rate) {
        product.value.spreading_rate = payload.spreading_rate;
      }
    }
  } catch (error) {
    console.error("Error updating price for size:", error);
    errorToast("حدث خطأ أثناء تحديث السعر");
  } finally {
    loadingMinPrice.value = false;
  }
};

// Function to call API for standard changes
const updatePriceForStandard = async (standardId) => {
  if (!standardId) return;

  loadingMinPrice.value = true;
  try {
    const url = `render-min-price/${route.params.id}?standard_id=${standardId}`;
    const response = isLoggedIn.value
      ? await axios.get(url, config.value)
      : await axios.get(url);

    if (response.data.key === "success") {
      const payload = response.data.data || {};
      product.value.min_price = `${payload.price ?? product.value.min_price}`;

      if (
        payload.price_before_discount_with_vat !== undefined &&
        payload.price_before_discount_with_vat !== null
      ) {
        product.value.price_before_discount_with_vat =
          payload.price_before_discount_with_vat;
      }

      if (payload.spreading_rate) {
        product.value.spreading_rate = payload.spreading_rate;
      }
    }
  } catch (error) {
    console.error("Error updating price for standard:", error);
    errorToast("حدث خطأ أثناء تحديث السعر");
  } finally {
    loadingMinPrice.value = false;
  }
};



  return {
    availableQuantity,
    isOutOfStock,
    basePrice,
    totalPrice,
    hasRealDiscount,
    formattedTotalPrice,
    displayPriceAmount,
    displayPriceBeforeDiscount,
    loadingMinPrice,
    loadingConfirmColor,
    loadingConfirmSize,
    applyMinPricePayload,
    updatePriceForColorId,
    updatePriceForGradient,
    updatePriceForSize,
    updatePriceForStandard,
    selectDefaultSize,
  };
}
