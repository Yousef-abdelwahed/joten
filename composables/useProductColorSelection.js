export function useProductColorSelection({
  product,
  selectedColor,
  selectedGradient,
  selectedColorData,
  colorSearchQuery,
  colorSearchResults,
  isSearching,
  colorsCurrentPage,
  colorsPageLimit,
  colorsTotalPage,
  confirmedGradientName,
  productColor,
  productSize,
  selectedSize,
  loading,
  loadingConfirmColor,
  loadingConfirmSize,
  isInitialSetup,
  route,
  axios,
  config,
  isLoggedIn,
  requestLocale,
  errorToast,
  updatePriceForGradient,
  updatePriceForSize,
  selectDefaultSize,
}) {
  const router = useRouter();
  let queryColorSelectionToken = 0;
  let lastProductSelectionKey = "";
  let searchTimeout = null;

const selectedColorDisplay = computed(() => {
  if (!selectedColor.value) return "";

  // First check in search results if search is active
  if (colorSearchResults.value.length > 0) {
    const color = colorSearchResults.value.find(
      (c) => c.id === selectedColor.value,
    );
    if (color) {
      return color.color_name;
    }
  }

  // Then check in normal colors data
  const color = product.value.colors?.data?.find(
    (c) => c.id === selectedColor.value,
  );
  return color ? color.color_name : "";
});

// ============================================================
// FIX: selectedColorGradients - في الـ normal mode فقط
// ============================================================
const selectedColorGradients = computed(() => {
  if (!selectedColor.value) return [];
  const color = product.value.colors?.data?.find(
    (c) => String(c.id) === String(selectedColor.value),
  );
  return color ? color.gradients || [] : [];
});

// ============================================================
// NEW: searchGradients - تجميع كل الـ gradients من نتايج البحث
// هذا هو التغيير الأساسي اللي يحل المشكلة
// ============================================================
const searchGradients = computed(() => {
  if (!colorSearchResults.value.length) return [];

  const allGradients = [];
  const seenIds = new Set();

  for (const colorGroup of colorSearchResults.value) {
    // كل item في color_search هو في الأصل gradient واحد
    // الـ id بتاعه هو id الـ gradient مش الـ color group
    if (colorGroup.gradients?.length) {
      for (const grad of colorGroup.gradients) {
        if (!seenIds.has(grad.id)) {
          seenIds.add(grad.id);
          allGradients.push(grad);
        }
      }
    } else {
      // لو مفيش gradients، نعامل الـ color نفسه كـ gradient
      if (!seenIds.has(colorGroup.id)) {
        seenIds.add(colorGroup.id);
        allGradients.push({
          id: colorGroup.id,
          color_id: colorGroup.color_id,
          name: colorGroup.color_name,
          hexa_num: colorGroup.hexa_num,
          number: colorGroup.number,
          image: colorGroup.image,
        });
      }
    }
  }

  return allGradients;
});

const findSelectedGradientMeta = () => {
  if (selectedGradient.value == null) return null;

  if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
    const searchMatch = searchGradients.value.find(
      (g) => String(g.id) === String(selectedGradient.value),
    );
    if (searchMatch) return searchMatch;
  }

  for (const color of product.value?.colors?.data || []) {
    const gradient = (color.gradients || []).find(
      (g) => String(g.id) === String(selectedGradient.value),
    );
    if (gradient) return gradient;
  }

  return null;
};

const resolveRouteColorId = () => {
  if (selectedGradient.value != null) {
    const gradient = findSelectedGradientMeta();
    return String(gradient?.color_id || selectedGradient.value);
  }

  if (selectedColor.value != null) {
    return String(selectedColor.value);
  }

  return null;
};

const syncColorIdToRoute = async () => {
  if (!import.meta.client) return;
  if (product.value?.type !== "multi") return;

  const colorId = resolveRouteColorId();
  if (!colorId) return;

  const currentColorId = String(route.params.color_id || route.query.color_id || "");
  if (currentColorId === colorId) return;

  lastProductSelectionKey = `${product.value.id}:${requestLocale.value}:${colorId}`;

  // Build the base path without any existing color_id param segment.
  const basePath = route.path.replace(/\/\d+$/, "");
  await router.replace({
    path: `${basePath}/${colorId}`,
    query: { ...route.query, color_id: undefined },
  });
};

const selectedGradientDisplay = computed(() => {
  if (!selectedGradient.value) return "";

  // Search in search gradients first when search is active
  if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
    const grad = searchGradients.value.find(
      (g) => g.id === selectedGradient.value,
    );
    if (grad) return grad.name;
  }

  // Then search in normal color gradients
  const gradient = selectedColorGradients.value.find(
    (g) => String(g.id) === String(selectedGradient.value),
  );
  if (gradient) return gradient.name;

  for (const color of product.value.colors?.data || []) {
    const matchedGradient = color.gradients?.find(
      (g) => String(g.id) === String(selectedGradient.value),
    );
    if (matchedGradient) return matchedGradient.name;
  }

  return "";
});

// selected number display
const selectedNumber = computed(() => {
  if (!selectedGradient.value) return "";

  // Check in search gradients first when search is active
  if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
    const grad = searchGradients.value.find(
      (g) => g.id === selectedGradient.value,
    );
    if (grad) return grad.number || "";
  }

  // Search in all colors' gradients
  for (const color of product.value.colors?.data || []) {
    if (color.gradients?.length) {
      const gradient = color.gradients.find(
        (g) => g.id === selectedGradient.value,
      );
      if (gradient) {
        return gradient.number || "";
      }
    }
  }

  return "";
});

// selected hexa_num display for background color
const selectedHexaNum = computed(() => {
  if (!selectedGradient.value) return "";

  // Check in search gradients first when search is active
  if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
    const grad = searchGradients.value.find(
      (g) => g.id === selectedGradient.value,
    );
    if (grad) return grad.hexa_num || "";
  }

  // Search in all colors' gradients
  for (const color of product.value.colors?.data || []) {
    if (color.gradients?.length) {
      const gradient = color.gradients.find(
        (g) => g.id === selectedGradient.value,
      );
      if (gradient) {
        return gradient.hexa_num || "";
      }
    }
  }

  return "";
});

const selectedGradientCode = computed(() => {
  if (!selectedGradient.value) return "";

  // Check in search gradients first when search is active
  if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
    const grad = searchGradients.value.find(
      (g) => g.id === selectedGradient.value,
    );
    if (grad) return grad.hexa_num || "";
  }

  const gradient = selectedColorGradients.value.find(
    (g) => g.id === selectedGradient.value,
  );
  return gradient ? gradient.hexa_num : "";
});

const selectedSizeDisplay = computed(() => {
  if (!selectedSize.value) return "";
  const size = product.value.sizes?.find(
    (c) => c.id === selectedSize.value,
  );
  return size ? size.unit + " " + size.size + " " + size.size_ltr : "";
});

// Combined display for selected color (always show gradient name)
const finalSelectedColorDisplay = computed(() => {
  // ✅ FIX: استخدم الاسم المحفوظ إذا موجود
  if (selectedGradient.value && confirmedGradientName.value) {
    return confirmedGradientName.value;
  }

  if (selectedGradient.value && selectedGradientDisplay.value) {
    return selectedGradientDisplay.value;
  }

  // باقي الـ fallbacks زي ما هي...
  if (selectedColor.value) {
    const selectedColorDataVal = product.value.colors?.data?.find(
      (c) => c.id === selectedColor.value,
    );
    if (selectedColorDataVal?.gradients?.length) {
      const defaultGradient = selectedColorDataVal.gradients.find(
        (grad) => grad.is_first_color === true,
      );
      if (defaultGradient) return defaultGradient.name;
    }
  }

  if (product.value.colors?.data?.length) {
    for (const color of product.value.colors.data) {
      if (color.gradients?.length) {
        const defaultGradient = color.gradients.find(
          (grad) => grad.is_first_color === true,
        );
        if (defaultGradient) return defaultGradient.name;
      }
    }
  }

  return "";
});

const selectedColorCode = computed(() => {
  if (!selectedColor.value) return "";

  // First check in search results if search is active
  if (colorSearchResults.value.length > 0) {
    const color = colorSearchResults.value.find(
      (c) => c.id === selectedColor.value,
    );
    if (color) return color.number || "";
  }

  // Then check in normal colors data
  const color = product.value.colors?.data?.find(
    (c) => c.id === selectedColor.value,
  );
  return color ? color.number : "";
});

// Computed property for preview color background with proper priority
const previewBackgroundColor = computed(() => {
  // Priority 1: Selected gradient
  if (selectedGradient.value && selectedGradientCode.value) {
    return selectedGradientCode.value;
  }

  // Priority 2: Selected color
  if (selectedColor.value) {
    if (colorSearchResults.value.length > 0) {
      const color = colorSearchResults.value.find(
        (c) => c.id === selectedColor.value,
      );
      if (color) return color.hexa_num || "";
    }

    const color = product.value.colors?.data?.find(
      (c) => c.id === selectedColor.value,
    );
    return color ? color.hexa_num : "";
  }

  // Priority 3: First available color as fallback
  if (product.value.colors?.data && product.value.colors.data[0]) {
    return product.value.colors.data[0].hexa_num;
  }

  return "";
});

// Computed property for preview color background image (fallback when no hexa_num)
const previewBackgroundImage = computed(() => {
  // Priority 1: Selected gradient image (check search gradients first)
  if (selectedGradient.value) {
    if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
      const grad = searchGradients.value.find(
        (g) => g.id === selectedGradient.value,
      );
      if (grad && grad.image) return grad.image;
    }

    for (const color of product.value.colors?.data || []) {
      if (color.gradients?.length) {
        const gradient = color.gradients.find(
          (g) => g.id === selectedGradient.value,
        );
        if (gradient && gradient.image) {
          return gradient.image;
        }
      }
    }
  }

  // Priority 2: Selected color image
  if (selectedColor.value) {
    if (colorSearchResults.value.length > 0) {
      const color = colorSearchResults.value.find(
        (c) => c.id === selectedColor.value,
      );
      if (color && color.image) return color.image;
    }
    const color = product.value.colors?.data?.find(
      (c) => c.id === selectedColor.value,
    );
    if (color && color.image) return color.image;
  }

  // Priority 3: First available color image as fallback
  if (
    product.value.colors?.data &&
    product.value.colors.data[0] &&
    product.value.colors.data[0].image
  ) {
    return product.value.colors.data[0].image;
  }

  return "";
});

// Computed for selected image URL (for color-product-select fallback)
const selectedImageUrl = computed(() => {
  if (!selectedGradient.value) return "";

  // Check search gradients first
  if (colorSearchQuery.value.trim() && searchGradients.value.length > 0) {
    const grad = searchGradients.value.find(
      (g) => g.id === selectedGradient.value,
    );
    if (grad) return grad.image || "";
  }

  for (const color of product.value.colors?.data || []) {
    if (color.gradients?.length) {
      const gradient = color.gradients.find(
        (g) => g.id === selectedGradient.value,
      );
      if (gradient) {
        return gradient.image || "";
      }
    }
  }

  return "";
});

// ============================================================
// FIX: displayedColors - في الـ normal mode فقط (بدون search)
// ============================================================
const displayedColors = computed(() => {
  // في حالة البحث، نرجع array فاضي عشان نخبي الـ slider
  if (colorSearchQuery.value.trim()) {
    return [];
  }
  // في الـ normal mode، نرجع كل الألوان العادية
  return product.value.colors?.data || [];
});

const loadingMoreColors = ref(false);

const confirmColor = async () => {
  loadingConfirmColor.value = true;

  try {
    await finalizeColorSelection();
    productColor.value = false;
    clearSearchOnly();
  } catch (error) {
    console.error("Error in confirmColor:", error);
  } finally {
    loadingConfirmColor.value = false;
  }
};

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

const finishInitialColorSetup = () => {
  isInitialSetup.value = false;
};

// Synchronous default selection for SSR (no extra API calls or timers).
function selectDefaultColorAndGradientSync() {
  if (!product.value.colors?.data?.length) {
    finishInitialColorSetup();
    return;
  }

  let defaultGradient = null;
  let parentColor = null;

  for (const color of product.value.colors.data) {
    if (color.gradients?.length) {
      const foundGradient = color.gradients.find(
        (grad) => grad.is_first_color === true,
      );
      if (foundGradient) {
        defaultGradient = foundGradient;
        parentColor = color;
        break;
      }
    }
  }

  if (defaultGradient && parentColor) {
    selectedColor.value = parentColor.id;
    selectedColorData.value = parentColor;
    selectedGradient.value = defaultGradient.id;
    finishInitialColorSetup();
    return;
  }

  const defaultColor = product.value.colors.data.find(
    (color) => color.is_first_color === true,
  );
  if (defaultColor) {
    selectedColor.value = defaultColor.id;
    selectedColorData.value = defaultColor;

    if (defaultColor.gradients?.length) {
      const colorDefaultGradient = defaultColor.gradients.find(
        (grad) => grad.is_first_color === true,
      );
      selectedGradient.value = colorDefaultGradient?.id ?? null;
    } else {
      selectedGradient.value = null;
    }

    finishInitialColorSetup();
    return;
  }

  const firstColor = product.value.colors.data[0];
  if (firstColor) {
    selectedColor.value = firstColor.id;
    selectedColorData.value = firstColor;
    selectedGradient.value = null;
  }

  finishInitialColorSetup();
}

// Function to select default color and gradient based on is_first_color
async function selectDefaultColorAndGradient() {
  if (!product.value.colors?.data?.length) {
    finishInitialColorSetup();
    return;
  }

  const urlColorId = route.params.color_id || route.query.color_id;
  if (import.meta.client && urlColorId) {
    const applied = await applyQueryColorSelection(
      String(urlColorId),
    );
    if (applied) return;
  }

  selectDefaultColorAndGradientSync();
}

// Color selection function
const onColorSelect = (color) => {
  selectedColor.value = color.id;
  selectedColorData.value = color;

  if (color.gradients?.length) {
    const defaultGradient = color.gradients.find(
      (grad) => grad.is_first_color === true,
    );
    if (defaultGradient) {
      selectedGradient.value = defaultGradient.id;
    } else {
      selectedGradient.value = null;
    }
  } else {
    selectedGradient.value = null;
  }
};

const finalizeColorSelection = async () => {
  if (selectedGradient.value && selectedGradientDisplay.value) {
    confirmedGradientName.value = selectedGradientDisplay.value;
  }

  if (selectedGradient.value) {
    await updatePriceForGradient(selectedGradient.value);
  }

  await syncColorIdToRoute();
};

const getProductColorsRequestConfig = () =>
  isLoggedIn.value ? config.value : { headers: { lang: requestLocale.value } };

const loadAllProductColors = async () => {
  const initialColors = product.value.colors?.data || [];
  const pagination = product.value.colors?.pagination;
  const totalPages =
    pagination?.total_pages ||
    (pagination?.total_items && pagination?.per_page
      ? Math.ceil(pagination.total_items / pagination.per_page)
      : 1);
  const currentPage = pagination?.current_page || 1;

  if (totalPages <= 1) {
    return initialColors;
  }

  const mergedColors = [...initialColors];
  const seenIds = new Set(mergedColors.map((color) => String(color.id)));

  for (let page = 1; page <= totalPages; page++) {
    if (page === currentPage) continue;

    const response = await axios.get(
      `product-details/${route.params.id}?page=${page}`,
      getProductColorsRequestConfig(),
    );

    if (response.data?.key !== "success") continue;

    for (const color of response.data.data?.colors?.data || []) {
      if (seenIds.has(String(color.id))) continue;

      seenIds.add(String(color.id));
      mergedColors.push(color);
    }
  }

  product.value.colors = {
    ...product.value.colors,
    data: mergedColors,
  };

  return mergedColors;
};

const findProductColorMatch = (colors, queryColorId) => {
  const targetId = String(queryColorId);

  for (const color of colors) {
    if (String(color.id) === targetId) {
      const gradient =
        color.gradients?.find((grad) => String(grad.color_id) === targetId) ||
        color.gradients?.find((grad) => grad.is_first_color === true) ||
        color.gradients?.[0] ||
        null;

      return { parentColor: color, gradient };
    }

    for (const gradient of color.gradients || []) {
      if (
        String(gradient.id) === targetId ||
        String(gradient.color_id) === targetId
      ) {
        return { parentColor: color, gradient };
      }
    }
  }

  return null;
};

const applyQueryColorSelection = async (queryColorId) => {
  if (!import.meta.client) return false;
  if (!queryColorId || product.value?.type !== "multi") return false;

  const token = ++queryColorSelectionToken;
  isInitialSetup.value = true;

  try {
    const allColors = await loadAllProductColors();
    if (token !== queryColorSelectionToken) return false;

    const match = findProductColorMatch(allColors, queryColorId);
    if (!match?.parentColor) return false;

    onColorSelect(match.parentColor);

    if (match.gradient?.id != null) {
      selectedGradient.value = match.gradient.id;
    }

    await finalizeColorSelection();
    return true;
  } catch (error) {
    console.error("Failed to apply query color selection:", error);
    return false;
  } finally {
    if (token === queryColorSelectionToken) {
      isInitialSetup.value = false;
    }
  }
};

const initializeProductSelection = async () => {
  if (!product.value?.id) return;

  const selectionKey = `${product.value.id}:${requestLocale.value}:${route.params.color_id || route.query.color_id || "default"}`;
  if (lastProductSelectionKey === selectionKey) return;

  lastProductSelectionKey = selectionKey;

  if (import.meta.server) {
    isInitialSetup.value = true;
    selectDefaultColorAndGradientSync();
    selectDefaultSize();
    return;
  }

  isInitialSetup.value = true;
  await selectDefaultColorAndGradient();
  selectDefaultSize();
};

const confirmSize = async () => {
  loadingConfirmSize.value = true;

  try {
    if (selectedSize.value) {
      await updatePriceForSize(selectedSize.value);
    }

    productSize.value = false;
  } catch (error) {
    console.error("Error in confirmSize:", error);
  } finally {
    loadingConfirmSize.value = false;
  }
};

// Color search function
const searchColors = async () => {
  if (!colorSearchQuery.value.trim()) {
    colorSearchResults.value = [];
    return;
  }

  // Reset gradient selection when searching
  selectedGradient.value = null;

  isSearching.value = true;

  try {
    const response = await axios.get(
      `product-details/${route.params.id}?color_search=${colorSearchQuery.value.trim()}`,
    );

    if (response.data.key === "success") {
      colorSearchResults.value = response.data.data.color_search?.data || [];
    }
  } catch (error) {
    console.error("Error searching colors:", error);
    errorToast("حدث خطأ أثناء البحث");
  } finally {
    isSearching.value = false;
  }
};

// Clear search results only (don't clear selections)
const clearSearchOnly = () => {
  colorSearchQuery.value = "";
  colorSearchResults.value = [];
};

// Clear search results and selections
const clearSearch = () => {
  colorSearchQuery.value = "";
  colorSearchResults.value = [];
  selectedGradient.value = null;
  selectedColor.value = null;
};

const loadMoreColors = () => {
  const shown = product.value.colors?.data?.length || 0;
  if (loadingMoreColors.value || shown >= (colorsTotalPage.value || 0)) return;
  colorsCurrentPage.value += 1;
  getColorsPage({ append: true });
};

// Get colors page data
const getColorsPage = async ({ append = false } = {}) => {
  try {
    loadingMoreColors.value = true;

    const response = await axios.get(
      `product-details/${route.params.id}?page=${colorsCurrentPage.value}`,
    );

    if (response.data.key === "success") {
      const nextColors = response.data.data.colors;
      if (append) {
        const existing = product.value.colors?.data || [];
        const incoming = nextColors?.data || [];
        const seen = new Set(existing.map((c) => c.id));
        product.value.colors = {
          ...nextColors,
          data: [...existing, ...incoming.filter((c) => !seen.has(c.id))],
        };
      } else {
        product.value.colors = nextColors;
      }

      const exists = product.value.colors.data.some(
        (c) => c.id === selectedColor.value,
      );

      if (!exists) {
        selectedColor.value = null;
      }
      if (nextColors?.pagination) {
        colorsTotalPage.value = nextColors.pagination.total_items;
        colorsPageLimit.value = nextColors.pagination.per_page;
      }
    }
  } catch (error) {
    console.error("Error loading colors page:", error);
    errorToast("حدث خطأ أثناء تحميل الألوان");
  } finally {
    loadingMoreColors.value = false;
  }
};


// Watch for search query changes with debounce
watch(colorSearchQuery, (newQuery) => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  if (!newQuery.trim()) {
    colorSearchResults.value = [];
    return;
  }

  // Reset gradient selection when user starts typing in search
  selectedGradient.value = null;

  searchTimeout = setTimeout(() => {
    searchColors();
  }, 300);
});

// Watch for dialog visibility changes
watch(productColor, (isVisible) => {
  if (!isVisible) {
    clearSearchOnly();
  } else {
    // ✅ امسح الاسم المحفوظ لما الـ dialog يتفتح تاني عشان يبدأ من الأول
    confirmedGradientName.value = "";
  }
});


// Watch for primary color changes and auto-select default gradient
watch(selectedColor, (newColorId, oldColorId) => {
  if (isInitialSetup.value) return;

  if (newColorId !== oldColorId && newColorId) {
    const newColor = product.value.colors?.data?.find(
      (c) => String(c.id) === String(newColorId),
    );
    if (newColor?.gradients?.length) {
      const defaultGradient = newColor.gradients.find(
        (grad) => grad.is_first_color === true,
      );
      if (defaultGradient) {
        selectedGradient.value = defaultGradient.id;
      } else {
        selectedGradient.value = null;
      }
    } else {
      selectedGradient.value = null;
    }
  }
});

// Keep color_id in the URL and sync min-price/size after initial selection settles.
watch(isInitialSetup, async (initial) => {
  if (!import.meta.client) return;
  if (initial) return;
  if (product.value?.type !== "multi") return;

  const hasSelectedSize = Boolean(
    selectedSize.value &&
      product.value?.sizes?.some(
        (size) => String(size.id) === String(selectedSize.value),
      ),
  );

  if (!hasSelectedSize && selectedGradient.value) {
    await updatePriceForGradient(selectedGradient.value);
  }

  await syncColorIdToRoute();
});

  const resetColorSelectionTracking = () => {
    lastProductSelectionKey = "";
    queryColorSelectionToken += 1;
  };

  return {
    resetColorSelectionTracking,
    syncColorIdToRoute,
    selectedColorDisplay,
    selectedColorGradients,
    searchGradients,
    selectedGradientDisplay,
    selectedNumber,
    selectedHexaNum,
    selectedGradientCode,
    selectedSizeDisplay,
    finalSelectedColorDisplay,
    selectedColorCode,
    previewBackgroundColor,
    previewBackgroundImage,
    selectedImageUrl,
    displayedColors,
    loadingMoreColors,
    confirmColor,
    selectDefaultColorAndGradient,
    selectDefaultColorAndGradientSync,
    onColorSelect,
    finalizeColorSelection,
    getProductColorsRequestConfig,
    loadAllProductColors,
    findProductColorMatch,
    applyQueryColorSelection,
    initializeProductSelection,
    confirmSize,
    searchColors,
    clearSearchOnly,
    clearSearch,
    loadMoreColors,
    getColorsPage,
  };
}
