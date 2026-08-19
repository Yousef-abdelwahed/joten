import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useProductCart } from "./useProductCart";
import { useProductColorSelection } from "./useProductColorSelection";
import { useProductPricing } from "./useProductPricing";
import { useProductPromoWidgets } from "./useProductPromoWidgets";

export async function useProductDetailPage() {
  const defaultImage = "/images/defaultCategory.png";
  const { sanitizeHtml } = useSanitizeHtml();

  const route = useRoute();
  const router = useRouter();
  // Capture the page parameter while this product page is active. The global
  // route object changes before this component finishes unmounting, which used
  // to trigger a final request to `product-details/undefined` on navigation.
  const productRouteId = String(route.params.id || "").trim();
  const { t, locale } = useI18n({ useScope: "global" });
  const requestLocale = useRequestLocale();
  const brandTypies = ref([]);
  const productColor = ref(false);
  const axios = useApi();
  const showIcon = ref(false);
  const productVideo = ref(false);
  const loading = useState(
    `product-details-loading-${route.params.id}-${requestLocale.value}`,
    () => true,
  );
  const orderDetails = ref({});
  const loadingfav = ref(false);
  const { successToast, errorToast } = toastMsg();
  const { response } = responseApi();
  const textCoped = ref(false);
  const service_details = ref(null);
  const Dialog_installment = ref(false);
  const currentInstallmentType = ref("tabby");
  const installmentData = ref(null);
  const selectedColor = ref(null);

  const selectedGradient = ref(null);
  const gradientColorId = ref(null);
  const isInitialSetup = ref(true);

  const colorSearchQuery = ref("");
  const colorSearchResults = ref([]);
  const isSearching = ref(false);
  const {
    getColorBorderColor,
    getColorPreviewStyle,
    getImageValue,
    normalizeCssColor,
  } = useColorPreviewStyle();

  const colorsCurrentPage = ref(1);
  const colorsPageLimit = ref();
  const colorsTotalPage = ref();

  const responsiveOptions = ref([
    {
      breakpoint: "1100px",
      numVisible: 5,
      numScroll: 5,
    },
    {
      breakpoint: "800px",
      numVisible: 4,
      numScroll: 4,
    },
    {
      breakpoint: "550px",
      numVisible: 3,
      numScroll: 3,
    },
    {
      breakpoint: "350px",
      numVisible: 2,
      numScroll: 2,
    },
  ]);

  const colorsSliderResponsiveOptions = ref([
    {
      breakpoint: "1100px",
      numVisible: 5,
      numScroll: 1,
    },
    {
      breakpoint: "800px",
      numVisible: 4,
      numScroll: 1,
    },
    {
      breakpoint: "550px",
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: "350px",
      numVisible: 1,
      numScroll: 1,
    },
  ]);

  const product = useState(
    `product-details-data-${route.params.id}-${requestLocale.value}`,
    () => ({}),
  );

  const handleImageError = (event) => {
    event.target.src = defaultImage;
  };

  const { getProductSlug, getProductPath } = useProductUrl();

  const normalizeRouteSlug = (slug) => {
    let value = String(slug || "");
    try {
      value = decodeURIComponent(value);
    } catch {
      // Keep the raw slug when decoding fails.
    }

    return getProductSlug({ slug: value, seo_url: value, name: value });
  };

  const syncCanonicalProductSlug = async () => {
    if (!import.meta.client) return;
    if (!product.value?.id) return;

    try {
      const correctSlug = getProductSlug(product.value);
      const routeSlug = normalizeRouteSlug(route.params.slug);

      if (!correctSlug || routeSlug === correctSlug) return;

      let targetPath = withLocalePath(
        getProductPath(product.value),
        locale.value,
      );

      if (targetPath === `/${locale.value}` || targetPath === "/") return;

      // Preserve color_id as a path segment.
      const colorId = route.params.color_id || route.query.color_id;
      if (colorId) {
        targetPath = `${targetPath}/${colorId}`;
      }

      const { color_id: _drop, ...restQuery } = route.query;
      const targetLocation = {
        path: targetPath,
        query: restQuery,
      };

      await navigateTo(targetLocation, { replace: true });
    } catch (err) {
      console.error("[syncCanonicalProductSlug]", err?.message || err);
    }
  };

  const selectedSize = ref(null);
  const productSize = ref(false);
  const cartNum = ref(1);
  const loadingCart = ref(false);
  const successAddToCart = ref(false);
  const addedCartItem = ref(null);
  const showCartMiniPulse = ref(false);
  const cartNoticeDuration = 6500;
  const cartMiniDuration = 720;

  const confirmedGradientName = ref("");

  const store = useAuthStore();
  const { isLoggedIn, token, cartVal } = storeToRefs(store);
  const userTypeCookie = useCookie("user_type");
  const isPerson = computed(
    () => (userTypeCookie.value || store.user?.user_type) !== "company",
  );

  const currentPage = ref(1);
  const pageLimit = ref();
  const totalPage = ref();
  const cartPath = computed(() => withLocalePath("/cart", locale.value));

  const selectedColorData = ref(null);
  const showPaginate = computed(() => {
    return totalPage.value > pageLimit.value;
  });
  const { openAuthDialog } = useAuthDialog();

  const stripMetaHtml = (value) =>
    String(value || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const productMetaTitle = computed(() => {
    const metaTitle = product.value?.meta_title;
    if (metaTitle != null && String(metaTitle).trim() !== "") {
      return String(metaTitle).trim();
    }

    return product.value?.name || t("Titles.product_details");
  });

  const productMetaDescription = computed(() => {
    const metaDescription = product.value?.meta_description;
    if (metaDescription != null && String(metaDescription).trim() !== "") {
      return stripMetaHtml(metaDescription);
    }

    const fallback = stripMetaHtml(product.value?.description);
    return fallback || undefined;
  });

  const productMetaKeywords = computed(() => {
    const keywords = product.value?.meta_keywords;
    if (keywords == null) return undefined;

    const normalized = Array.isArray(keywords)
      ? keywords
          .map((item) => String(item || "").trim())
          .filter(Boolean)
          .join(", ")
      : String(keywords).trim();

    return normalized || undefined;
  });

  useSeoMeta({
    title: productMetaTitle,
    description: productMetaDescription,
    keywords: productMetaKeywords,
    ogTitle: productMetaTitle,
    ogDescription: productMetaDescription,
    twitterTitle: productMetaTitle,
    twitterDescription: productMetaDescription,
  });

  const config = computed(() => {
    const headers = {
      lang: requestLocale.value,
    };
    const token = useCookie("token").value;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return { headers };
  });

  const applyProductPayload = (payload) => {
    if (!payload?.id) return;

    product.value = payload;

    if (product.value.colors?.pagination) {
      colorsTotalPage.value = product.value.colors.pagination.total_items;
      colorsPageLimit.value = product.value.colors.pagination.per_page;
      colorsCurrentPage.value =
        product.value.colors.pagination.current_page || 1;
    }
  };

  // String key (not computed) so SSR/client resolve the same asyncData payload.
  const productAsyncKey = `product-details-${productRouteId}-${requestLocale.value}`;

  // Do not await yet: nested composables after `await` lose setup context.
  const productAsyncData = useAsyncData(
    productAsyncKey,
    async () => {
      if (!productRouteId) return null;

      try {
        const { data, error } = await submitApiForm(
          `product-details/${productRouteId}`,
          "",
          isLoggedIn.value ? "needToken" : "needTokenNo",
          "get",
          isLoggedIn.value
            ? config.value
            : { headers: { lang: requestLocale.value } },
        );

        if (!error && data?.key === "success") {
          return data.data || null;
        }

        if (import.meta.server) {
          console.error(
            `[product-details SSR] API returned error for id=${productRouteId}:`,
            error?.message || data?.key || "unknown",
          );
        }

        return null;
      } catch (err) {
        console.error(
          `[product-details SSR] fetch crashed for id=${productRouteId}:`,
          err?.message || err,
        );
        return null;
      }
    },
    {
      default: () => null,
    },
  );

  const {
    data: ssrProduct,
    pending: productPending,
    refresh: refreshProductAsync,
  } = productAsyncData;

  const syncProductLoadingState = () => {
    // Skeleton only while we have no product payload yet.
    // If cached product data exists, keep the UI visible during background refresh.
    if (product.value?.id) {
      loading.value = false;
      return;
    }

    loading.value = Boolean(productPending.value);
  };

  // Keep loading in sync before first paint (flush sync avoids SSR skeleton HTML).
  watch(
    [productPending, () => product.value?.id],
    () => {
      syncProductLoadingState();
    },
    { immediate: true, flush: "sync" },
  );

  let searchGradientsRef = computed(() => []);

  const pricing = useProductPricing({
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
    getSearchGradients: () => searchGradientsRef.value || [],
  });

  const color = useProductColorSelection({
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
    loadingConfirmColor: pricing.loadingConfirmColor,
    loadingConfirmSize: pricing.loadingConfirmSize,
    isInitialSetup,
    route,
    axios,
    config,
    isLoggedIn,
    requestLocale,
    errorToast,
    updatePriceForGradient: pricing.updatePriceForGradient,
    updatePriceForSize: pricing.updatePriceForSize,
    selectDefaultSize: pricing.selectDefaultSize,
  });

  searchGradientsRef = color.searchGradients;

  const cart = useProductCart({
    product,
    cartNum,
    selectedImageUrl: color.selectedImageUrl,
    previewBackgroundImage: color.previewBackgroundImage,
    formattedTotalPrice: pricing.formattedTotalPrice,
    finalSelectedColorDisplay: color.finalSelectedColorDisplay,
    selectedSizeDisplay: color.selectedSizeDisplay,
    service_details,
    showCartMiniPulse,
    successAddToCart,
    addedCartItem,
    cartNoticeDuration,
    cartMiniDuration,
    isOutOfStock: pricing.isOutOfStock,
    selectedSize,
    selectedGradient,
    axios,
    config,
    t,
    locale,
    errorToast,
    successToast,
    openAuthDialog,
    cartVal,
    loadingCart,
    loadingfav,
    textCoped,
  });

  const promo = useProductPromoWidgets({
    installmentData,
    currentInstallmentType,
    Dialog_installment,
    product,
    loading,
    totalPrice: pricing.totalPrice,
    basePrice: pricing.basePrice,
    locale,
    route,
    axios,
    config,
    isLoggedIn,
  });

  const refreshProductComments = async () => {
    await fetchProduct({ silent: true });
  };

  const fetchProduct = async ({ silent = false, force = false } = {}) => {
    // Only block the purchase UI when we don't already have product data.
    if (!silent && !product.value?.id) {
      loading.value = true;
    }

    try {
      if (silent || force) {
        await refreshProductAsync();
      } else if (!product.value?.id) {
        await refreshProductAsync();
      }

      if (!silent) {
        await syncCanonicalProductSlug();
      }

      nextTick(async () => {
        await color.initializeProductSelection();
      });
    } finally {
      if (!silent || product.value?.id) {
        loading.value = false;
      }
    }
  };

  const selectedSizeData = computed(() => {
    return (
      product.value?.sizes?.find((size) => size.id === selectedSize.value) ||
      product.value?.sizes?.[0] ||
      null
    );
  });

  useProductJsonLd(product, {
    selectedSize: selectedSizeData,
  });

  const productBreadcrumbItems = computed(() => {
    const items = [
      {
        label: t("Home.home"),
        to: withLocalePath("/", locale.value),
      },
      {
        label: t("Products.products"),
        to: withLocalePath("/products", locale.value),
      },
    ];

    if (product.value?.category_id && product.value?.category_name) {
      items.push({
        label: product.value.category_name,
        to: withLocalePath(
          `/category/${product.value.category_id}`,
          locale.value,
        ),
      });
    }

    if (product.value?.name) {
      items.push({
        label: product.value.name,
      });
    } else {
      items.push({
        label: t("Titles.product_details"),
      });
    }

    return items;
  });

  useBreadcrumbJsonLd(productBreadcrumbItems);

  const productComments = computed(() =>
    Array.isArray(product.value?.comments) ? product.value.comments : [],
  );

  const getTextValue = (value) => {
    if (value === undefined || value === null || value === "") return null;

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return `${value}`;
    }

    if (Array.isArray(value)) {
      const parts = value.map((item) => getTextValue(item)).filter(Boolean);
      return parts.length ? parts.join(", ") : null;
    }

    if (typeof value === "object") {
      const preferredKeys = [
        "value",
        "text",
        "label",
        "name",
        "title",
        "product_weight",
        "product_size_label",
        "product_size_title",
        "weight",
        "volume",
        "capacity",
        "coverage",
        "covering",
        "covering_area",
        "coverage_area",
        "paint_coverage",
        "area",
        "spread_rate",
        "spreading_rate",
        "rate_of_spread",
        "coverage_rate",
      ];

      for (const key of preferredKeys) {
        const nestedValue = getTextValue(value[key]);
        if (nestedValue) return nestedValue;
      }

      for (const nestedValue of Object.values(value)) {
        const textValue = getTextValue(nestedValue);
        if (textValue) return textValue;
      }
    }

    return null;
  };

  const getFirstValue = (sources, keys) => {
    for (const source of sources) {
      if (!source) continue;

      for (const key of keys) {
        const value = getTextValue(source?.[key]);
        if (value) return value;
      }

      const directValue = getTextValue(source);
      if (directValue) return directValue;
    }

    return null;
  };

  const productVolumeText = computed(() => {
    const rate = product.value?.spreading_rate;
    if (rate?.product_size_label) return rate.product_size_label;
    if (rate?.volume_display) return rate.volume_display;
    if (rate?.product_weight) return rate.product_weight;

    const value = getFirstValue(
      [selectedSizeData.value, rate, product.value],
      [
        "product_size_label",
        "volume_display",
        "product_weight",
        "volume",
        "capacity",
        "product_size",
        "size_text",
        "size",
        "liters",
        "liter",
        "litre",
        "weight",
        "value",
      ],
    );

    if (value) {
      const textValue = `${value}`.trim();
      const unit = selectedSizeData.value?.unit || product.value?.unit || "";

      if (unit && !textValue.includes(unit)) {
        return `${unit} ${textValue}`.trim();
      }

      return textValue;
    }

    return "";
  });

  const productCoverageText = computed(() => {
    const rate = product.value?.spreading_rate;
    if (rate?.coverage_display) return rate.coverage_display;
    if (rate?.coverage && rate?.coverage_unit) {
      return `${rate.coverage} ${rate.coverage_unit}`;
    }

    const value = getFirstValue(
      [selectedSizeData.value, rate, product.value],
      [
        "coverage_display",
        "coverage",
        "covering",
        "covering_area",
        "coverage_area",
        "paint_coverage",
        "area",
        "value",
        "text",
        "label",
      ],
    );

    return value ? `${value}` : "";
  });

  const productSpreadTitle = computed(() => {
    const rate = product.value?.spreading_rate;
    if (rate?.headline) return rate.headline;

    const value = getFirstValue(
      [selectedSizeData.value, rate, product.value],
      [
        "headline",
        "spread_rate",
        "spreading_rate",
        "rate_of_spread",
        "coverage_rate",
        "title",
        "value",
        "text",
        "label",
      ],
    );

    return value ? `${value}` : "";
  });

  const defaultDocumentTitles = [
    "وثيقة بيانات السلامة",
    "المواصفات الفنية (English)",
    "المواصفات الفنية (عربي)",
  ];

  const productDocuments = computed(() => {
    return (product.value?.files || []).map((file, index) => ({
      ...file,
      title:
        file?.name ||
        file?.title ||
        file?.file_name ||
        defaultDocumentTitles[index] ||
        `ملف المنتج ${index + 1}`,
      size: file?.size || file?.file_size || "",
    }));
  });

  watch(
    service_details,
    (newStandard, oldStandard) => {
      if (newStandard && newStandard.id && newStandard.id !== oldStandard?.id) {
        pricing.updatePriceForStandard(newStandard.id);
      }
    },
    { deep: true },
  );

  watch(
    ssrProduct,
    (payload) => {
      if (!payload) return;
      applyProductPayload(payload);
      syncProductLoadingState();
    },
    { immediate: true, flush: "sync" },
  );

  watch(
    ssrProduct,
    async (payload) => {
      if (!payload) return;
      await nextTick();
      await color.initializeProductSelection();
    },
    { immediate: true },
  );

  onMounted(async () => {
    orderDetails.value = {
      images: [],
    };

    axios
      .get("payment-brands")
      .then((res) => {
        if (response(res) == "success") {
          brandTypies.value = res.data.data;
        }
      })
      .catch(() => {});

    if (!product.value?.id) {
      await fetchProduct();
    }

    if (product.value?.id) {
      await syncCanonicalProductSlug();
    }

    // Re-run client selection so color_id param can load extra color pages safely.
    if ((route.params.color_id || route.query.color_id) && product.value?.id) {
      color.resetColorSelectionTracking();
      await color.initializeProductSelection();
    }

    await promo.fetchInstallmentData();
    await promo.refreshProductPromoWidgets();
  });

  onBeforeUnmount(() => {
    cart.clearCartTimers();
  });

  try {
    await productAsyncData;
  } catch (err) {
    console.error("[product-details SSR] useAsyncData failed:", err?.message || err);
  }

  // Ensure product/loading are applied before SSR HTML is generated.
  // Vue watchers can otherwise flush too late and ship skeleton markup.
  if (ssrProduct.value) {
    applyProductPayload(ssrProduct.value);
  }
  syncProductLoadingState();

  return {
    sanitizeHtml,
    route,
    locale,
    brandTypies,
    productColor,
    productVideo,
    loading,
    loadingfav,
    textCoped,
    service_details,
    Dialog_installment,
    currentInstallmentType,
    installmentData,
    selectedColor,
    selectedGradient,
    colorSearchQuery,
    isSearching,
    colorsPageLimit,
    colorsTotalPage,
    responsiveOptions,
    colorsSliderResponsiveOptions,
    product,
    handleImageError,
    refreshProductComments,
    selectedSize,
    productSize,
    cartNum,
    loadingCart,
    successAddToCart,
    addedCartItem,
    showCartMiniPulse,
    cartNoticeDuration,
    isLoggedIn,
    isPerson,
    cartPath,
    productBreadcrumbItems,
    productComments,
    productVolumeText,
    productCoverageText,
    productSpreadTitle,
    productDocuments,
    selectedColorDisplay: color.selectedColorDisplay,
    selectedColorGradients: color.selectedColorGradients,
    searchGradients: color.searchGradients,
    selectedGradientDisplay: color.selectedGradientDisplay,
    selectedNumber: color.selectedNumber,
    selectedHexaNum: color.selectedHexaNum,
    selectedSizeDisplay: color.selectedSizeDisplay,
    finalSelectedColorDisplay: color.finalSelectedColorDisplay,
    previewBackgroundColor: color.previewBackgroundColor,
    previewBackgroundImage: color.previewBackgroundImage,
    selectedImageUrl: color.selectedImageUrl,
    displayedColors: color.displayedColors,
    loadingMoreColors: color.loadingMoreColors,
    isOutOfStock: pricing.isOutOfStock,
    hasRealDiscount: pricing.hasRealDiscount,
    displayPriceAmount: pricing.displayPriceAmount,
    displayPriceBeforeDiscount: pricing.displayPriceBeforeDiscount,
    closeCartNotice: cart.closeCartNotice,
    currentInstallmentPlans: promo.currentInstallmentPlans,
    tabbyPromoKey: promo.tabbyPromoKey,
    tamaraPromoKey: promo.tamaraPromoKey,
    showTabbyPromoWidget: promo.showTabbyPromoWidget,
    showTamaraPromoWidget: promo.showTamaraPromoWidget,
    confirmColor: color.confirmColor,
    onColorSelect: color.onColorSelect,
    confirmSize: color.confirmSize,
    clearSearch: color.clearSearch,
    loadMoreColors: color.loadMoreColors,
    loadingMinPrice: pricing.loadingMinPrice,
    loadingConfirmColor: pricing.loadingConfirmColor,
    loadingConfirmSize: pricing.loadingConfirmSize,
    copyLink: cart.copyLink,
    addToCart: cart.addToCart,
    addToFavautire: cart.addToFavautire,
    updateCounter: cart.updateCounter,
  };
}
