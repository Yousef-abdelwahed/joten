<template>
  <div class="main-content--page-padding">
    <div class="container">
      <GlobalBreadcrumb :items="colorBreadcrumbItems" />

      <div class="row align-items-center mb-4">
        <!-- color image -->
        <div
          :class="[
            'transition-box mb-5',
            isZoomed ? 'col-12' : 'col-12 col-lg-7',
          ]"
          ref="zoomElement"
        >
          <div
            class="color-galleria position-relative"
            :style="getColorStyle(colorDetails.color_details)"
          >
            <div
              class="fav_icon"
              @click="addToFavautire(colorDetails.color_details)"
              :class="{
                isFav: colorDetails.color_details?.is_favorite && isLoggedIn,
              }"
            >
              <div
                v-if="!loadingColor"
                class="d-flex align-items-center justify-content-center"
              >
                <i class="fas fa-heart"></i>
              </div>
              <i
                class="fa-solid fa-spinner fa-spin fz-16"
                v-if="loadingColor"
              ></i>
            </div>
            <div class="zoom-icon" @click="zoomImage">
              <i class="fa-solid fa-expand fz-25"></i>
            </div>
          </div>
        </div>
        <!-- color info -->
        <div
          :class="[
            'transition-box mb-5',
            isZoomed ? 'col-12' : 'col-12 col-lg-5',
          ]"
          ref="infoElement"
        >
          <div class="color-info">
            <h1 class="main-title lg mb-4" v-if="!loading">
              {{ colorDetails.color_details?.name }}
            </h1>
            <Skeleton
              class="mb-3"
              v-if="loading"
              height=".7rem"
              width="160px"
            ></Skeleton>
            <p class="desc mb-4" v-if="!loading">
              {{ colorDetails.color_details?.number }}
            </p>
            <Skeleton
              class="mb-3"
              v-if="loading"
              height=".7rem"
              width="160px"
            ></Skeleton>
            <span class="desc d-block mb-4" v-if="!loading">{{
              colorDetails.color_details?.colors
            }}</span>
            <Skeleton
              v-if="loading"
              width="70%"
              height="10px"
              class="mb-3"
            ></Skeleton>
            <p
              class="desc mb-4"
              v-if="!loading"
              v-html="sanitizeHtml(colorDetails.color_details?.description)"
            ></p>
            <Skeleton
              class="mb-3"
              v-if="loading"
              height="10px"
              width="100%"
            ></Skeleton>
            <Skeleton
              class="mb-3"
              v-if="loading"
              height="10px"
              width="50%"
            ></Skeleton>

            <button class="custom-btn sm mt-4 mb-4" @click="searchProduct">
              {{ $t("Products.search_product") }}
              <span class="spinner-border-sm" v-if="loadingCart">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- jotun card -->
      <div class="mb-5">
        <h3 class="main-title lg mb-5 text-center">
          {{ $t("Products.related_colors") }}
        </h3>

        <ProductsCard
          :colorData="colorDetails?.gradients?.data"
          :loading="loading"
        />
        <GlobalLoadMore
          :shown="colorDetails?.gradients?.data?.length || 0"
          :total="totalColorPage || 0"
          :loading="loadingMoreColors"
          count-key="TrendingColors.showing_count"
          @load-more="loadMoreColors"
        />

        <GlobalNoData
          class="banner-home-no-data mb-5"
          :noData_text="$t('NoData.no_colors')"
          v-if="!loading && !colorDetails?.gradients?.data?.length"
        />
      </div>

      <!-- start to products -->
      <div class="mb-5" ref="productsElement">
        <ProductsProduct
          :products="colorDetails?.products?.data || []"
          :loading_products="loading"
          :color-id="currentColorId"
        />
        <GlobalLoadMore
          :shown="colorDetails?.products?.data?.length || 0"
          :total="totalProductPage || 0"
          :loading="loadingMoreProducts"
          @load-more="loadMoreProducts"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  titleKey: "Titles.color_details",
  disableLayoutTitle: true,
});

// ********************** Data *******************
const route = useRoute();
const axios = useApi();
const runtimeConfig = useRuntimeConfig();
const colorDetailsApiBase =
  runtimeConfig.public.apiBase ||
  process.env.NUXT_PUBLIC_API_BASE ||
  "https://dashboard.arabianpaints.sa/api/";
const { successToast, errorToast } = toastMsg();
const isLoggedIn = computed(() => store.isLoggedIn);
const store = useAuthStore();
const { t, locale } = useI18n({ useScope: "global" });
const { getColorSlug, getColorPath } = useColorUrl();
const colorDetails = ref({});
const loading = ref(true);
const loadingCart = ref(false);
const { getColorPreviewStyle } = useColorPreviewStyle();

const totalColorPage = ref(0);
const pageColorLimit = ref();
const totalProductPage = ref(0);
const pageProductLimit = ref();
const productsElement = ref(null);
const currentColorPage = ref(1);
const currentProductPage = ref(1);
const loadingMoreColors = ref(false);
const loadingMoreProducts = ref(false);
const { sanitizeHtml } = useSanitizeHtml();
const langCookie = useCookie("lang");
const activeColorLang = computed(() => {
  return getPathLocale(route.path) || langCookie.value || locale.value || "ar";
});
const colorApiHeaders = computed(() => ({
  lang: activeColorLang.value,
}));

const syncCanonicalColorSlug = async () => {
  if (!import.meta.client) return;

  const detail = colorDetails.value?.color_details;
  if (!detail?.id) return;

  try {
    const correctSlug = getColorSlug(detail);
    const rawSlug = String(route.params.slug || "");
    let routeSlug = rawSlug;
    try {
      routeSlug = decodeURIComponent(rawSlug);
    } catch {
      // keep raw value
    }
    routeSlug = getColorSlug({
      slug: routeSlug,
      seo_url: routeSlug,
      name: routeSlug,
    });

    if (!correctSlug || routeSlug === correctSlug) return;

    const targetPath = withLocalePath(getColorPath(detail), locale.value);

    if (targetPath === `/${locale.value}` || targetPath === "/") return;

    await navigateTo(targetPath, { replace: true });
  } catch (err) {
    console.error("[syncCanonicalColorSlug]", err?.message || err);
  }
};

const applyColorDetails = async (
  payload,
  { syncSlug = true, appendColors = false, appendProducts = false } = {},
) => {
  if (payload?.key !== "success") return;

  const next = payload.data;
  const prev = colorDetails.value || {};

  const mergeById = (existing = [], incoming = []) => {
    const seen = new Set(existing.map((item) => item.id));
    return [...existing, ...incoming.filter((item) => !seen.has(item.id))];
  };

  colorDetails.value = {
    ...next,
    gradients: {
      ...next.gradients,
      data: appendColors
        ? mergeById(prev.gradients?.data || [], next.gradients?.data || [])
        : next.gradients?.data || [],
    },
    products: {
      ...next.products,
      data: appendProducts
        ? mergeById(prev.products?.data || [], next.products?.data || [])
        : next.products?.data || [],
    },
  };

  totalColorPage.value = Number(next.gradients?.pagination?.total_items) || 0;
  pageColorLimit.value = next.gradients?.pagination?.per_page;
  totalProductPage.value = Number(next.products?.pagination?.total_items) || 0;
  pageProductLimit.value = next.products?.pagination?.per_page;

  if (syncSlug && import.meta.client) {
    await syncCanonicalColorSlug();
  }
};

// SSR-compatible fetch so the color name is available for the title tag in page source
const {
  data: colorSsrData,
  pending: colorSsrPending,
  refresh: refreshColorDetails,
} = await useAsyncData(
  `color-details-${route.params.id}`,
  async () => {
    try {
      return await $fetch(`color-details/${route.params.id}`, {
        baseURL: colorDetailsApiBase,
        responseType: "json",
        headers: colorApiHeaders.value,
        params: {
          page: 1,
        },
      });
    } catch (err) {
      console.error(
        `[color-details SSR] fetch failed for id=${route.params.id}, baseURL=${colorDetailsApiBase}:`,
        err?.message || err,
      );
      return null;
    }
  },
  {
    watch: [() => route.params.id],
  },
);

try {
  if (colorSsrData.value) {
    await applyColorDetails(colorSsrData.value, { syncSlug: false });
  }
} catch (err) {
  console.error(
    `[color-details SSR] apply failed for id=${route.params.id}:`,
    err?.message || err,
  );
} finally {
  loading.value = colorSsrPending.value;
}

watch(colorSsrData, async (payload) => {
  currentColorPage.value = 1;
  currentProductPage.value = 1;
  if (payload) {
    await applyColorDetails(payload, { syncSlug: false });
  }
  loading.value = colorSsrPending.value;
});

watch(activeColorLang, async () => {
  currentColorPage.value = 1;
  currentProductPage.value = 1;
  await refreshColorDetails();
});

const colorDetail = computed(() => colorDetails.value?.color_details || {});

const currentColorId = computed(
  () => colorDetail.value?.id || route.params.id || null,
);

const colorBreadcrumbItems = computed(() => {
  const items = [
    {
      label: t("Home.home"),
      to: withLocalePath("/", locale.value),
    },
    {
      label: t("Home.colors"),
      to: withLocalePath("/colors", locale.value),
    },
  ];

  items.push({
    label: colorDetail.value?.name || t("Titles.color_details"),
  });

  return items;
});

const stripMetaHtml = (value) =>
  String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const colorMetaTitle = computed(() => {
  const metaTitle = colorDetail.value?.meta_title;
  if (metaTitle != null && String(metaTitle).trim() !== "") {
    return String(metaTitle).trim();
  }

  return colorDetail.value?.name || t("Titles.color_details");
});

const colorMetaDescription = computed(() => {
  const metaDescription = colorDetail.value?.meta_description;
  if (metaDescription != null && String(metaDescription).trim() !== "") {
    return stripMetaHtml(metaDescription);
  }

  const fallback = stripMetaHtml(colorDetail.value?.description);
  return fallback || undefined;
});

const colorMetaKeywords = computed(() => {
  const keywords = colorDetail.value?.meta_keywords;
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
  title: colorMetaTitle,
  description: colorMetaDescription,
  keywords: colorMetaKeywords,
  ogTitle: colorMetaTitle,
  ogDescription: colorMetaDescription,
  twitterTitle: colorMetaTitle,
  twitterDescription: colorMetaDescription,
});

const requestURL = useRequestURL();

useBreadcrumbJsonLd(colorBreadcrumbItems);

useInjectJsonLdList(
  computed(() => {
    const detail = colorDetail.value;
    if (!detail?.id || !detail?.name) return [];

    const colorUrl = toAbsoluteUrl(
      withLocalePath(getColorPath(detail), locale.value),
      requestURL.origin,
    );
    const storeName =
      t("ArabianCommercialPaintsCompany") ||
      "Arabian Commercial Paints Company";

    return [
      {
        key: "color-webpage",
        schema: buildWebPageJsonLd({
          name: detail.name,
          url: colorUrl,
          description: colorMetaDescription.value,
        }),
      },
      {
        key: "color-product",
        schema: buildColorJsonLd({
          colorUrl,
          name: detail.name,
          description: detail.description,
          image: detail.image,
          sku: detail.number || detail.id,
          storeName,
        }),
      },
    ].filter((entry) => entry.schema);
  }),
);

const tokenCookie = useCookie("token");
const { getGuestId } = useGuestUser();

const config = computed(() => {
  const headers = {
    lang: activeColorLang.value,
  };
  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  }
  return { headers };
});

// ******************* Methods *******************

const searchProduct = () => {
  window.scrollTo(0, productsElement.value.offsetTop);
};
const getColor = async ({
  keepCurrent = false,
  appendColors = false,
  appendProducts = false,
} = {}) => {
  if (appendColors) loadingMoreColors.value = true;
  else if (appendProducts) loadingMoreProducts.value = true;
  else if (!keepCurrent) loading.value = true;

  // API uses a shared `page` for both lists; we only append the requested section.
  const page = appendProducts
    ? currentProductPage.value
    : currentColorPage.value;

  const { data, error } = await submitApiForm(
    `color-details/${route.params.id}?page=${page || 1}`,
    "",
    "needTokenNo",
    "get",
    { headers: colorApiHeaders.value },
  );
  if (error) {
    console.log(error);
  } else if (data.key == "success") {
    await applyColorDetails(data, {
      syncSlug: false,
      appendColors,
      appendProducts,
    });
  }

  loading.value = false;
  loadingMoreColors.value = false;
  loadingMoreProducts.value = false;
};

// ********************** Methods *******************

const isZoomed = ref(false);

const zoomImage = () => {
  isZoomed.value = !isZoomed.value;
};
// Add favorite
const loadingColor = ref(false);

const getColorStyle = (color) => {
  if (color?.image) {
    return {
      backgroundImage: `url(${color.image})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundColor: "#AFA99C",
    };
  }

  const rawHex = color?.hexa_num?.toString().trim();

  if (rawHex && /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)) {
    const value = rawHex.startsWith("#") ? rawHex : `#${rawHex}`;

    return { backgroundColor: value };
  }

  return { backgroundColor: "#AFA99C" };
};

const addToFavautire = async (product) => {
  const previousFavorited = product.is_favorited;
  product.is_favorited = !product.is_favorited;
  loadingColor.value = true;

  try {
    const fd = new FormData();
    let url = `favorite-color/${product.id}`;

    if (!tokenCookie.value) {
      const guestId = await getGuestId();
      if (!guestId) {
        product.is_favorited = previousFavorited;
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, config.value);
    if (res.data.key == "success") {
      colorDetails.value.color_details.is_favorite =
        !colorDetails.value.color_details.is_favorite;
      successToast(res.data.msg);
    } else {
      product.is_favorited = previousFavorited;
      errorToast(res.data.msg);
    }
  } catch (err) {
    console.error(err);
    product.is_favorited = previousFavorited;
  } finally {
    loadingColor.value = false;
  }
};
const loadMoreColors = () => {
  const shown = colorDetails.value?.gradients?.data?.length || 0;
  if (loadingMoreColors.value || shown >= totalColorPage.value) return;
  currentColorPage.value += 1;
  getColor({ appendColors: true, keepCurrent: true });
};

const loadMoreProducts = () => {
  const shown = colorDetails.value?.products?.data?.length || 0;
  if (loadingMoreProducts.value || shown >= totalProductPage.value) return;
  currentProductPage.value += 1;
  getColor({ appendProducts: true, keepCurrent: true });
};

onMounted(async () => {
  if (!colorDetails.value?.color_details) {
    await getColor({ syncSlug: false });
  }

  await syncCanonicalColorSlug();
});
</script>

<style lang="scss" scoped>
.transition-box {
  transition: all 0.5s ease-in-out;
}

.color-galleria {
  height: 400px;
  border-radius: 4px 4px 0 0;
  @media (max-width: 550px) {
    height: 250px;
  }
}

.main-content--page-padding {
  padding-block: clamp(18px, 3.3vw, 20px);
}

.main-content--flush-start {
  padding-top: 0;
}

.main-content--flush-end {
  padding-bottom: 0;
}

.main-content--flush-start.main-content--flush-end {
  padding-block: 0;
}

@media (max-width: 575px) {
  // .main-content--page-padding {
  //   padding-block: 18px 32px;
  // }

  .main-content--flush-start {
    padding-top: 0;
  }
}
</style>
