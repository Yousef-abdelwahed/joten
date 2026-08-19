<template>
  <div class="products_container">
    <div class="container">
      <GlobalBreadcrumb :items="breadcrumbItems" />

      <h1
        :class="
          isJotunExpertsPage
            ? 'main-title lg bold mb-4 text-center'
            : 'hidden_header'
        "
      >
        {{ pageTitle }}
      </h1>

      <div class="accordion-item">
        <h2 class="accordion-header">
          <button
            class="accordion-button collapsed"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#flush-collapseOne"
            aria-expanded="false"
            aria-controls="flush-collapseOne"
          >
            <div class="section-search">
              <img
                src="@/assets/images/icons_filter.svg"
                alt="Filter"
                width="25"
                height="25"
              />
              <span>{{ $t("Products.search") }}</span>
            </div>
          </button>
        </h2>
        <div
          id="flush-collapseOne"
          class="accordion-collapse collapse"
          data-bs-parent="#accordionFlushExample"
        >
          <div class="accordion-body">
            <div class="filter-products">
              <GlobalCustomDropdown
                v-model="selectColor"
                :options="allColors"
                option-value="id"
                :placeholder="$t('Products.color')"
                @change="selectChange"
              />
              <GlobalCustomDropdown
                v-model="selectGlossDegree"
                :options="allGlossDegree"
                option-value="id"
                :placeholder="$t('Products.gloss_level')"
                @change="selectChange"
              />
              <GlobalCustomDropdown
                v-model="selectSuitablePlaces"
                :options="allSuitablePlaces"
                option-value="id"
                :placeholder="$t('Products.compatible_with')"
                @change="selectChange"
              />
            </div>
          </div>
        </div>
      </div>

      <ProductsProduct
        :products="productsData"
        :loading_products="loading"
        @toggleFavautire="refreshProducts"
      />

      <GlobalLoadMore
        :shown="productsData.length"
        :total="totalPage || 0"
        :loading="loadingMore"
        @load-more="loadMore"
      />
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const runtimeConfig = useRuntimeConfig();
const productsApiBase =
  runtimeConfig.public.apiBase ||
  process.env.NUXT_PUBLIC_API_BASE ||
  "https://dashboard.arabianpaints.sa/api/";
const { t, locale } = useI18n({ useScope: "global" });
// Keep this component tied to the listing route that created it. During a
// navigation Vue updates the global route before this page finishes unmounting.
// Reading that new product-detail route used to trigger a final `products`
// request from the outgoing listing page.
const listingRoutePath = stripLocaleFromPath(route.path);
const listingRouteId = route.params.id || "all";

const productsData = ref([]);
const allColors = ref([]);
const allGlossDegree = ref([]);
const allSuitablePlaces = ref([]);
const selectColor = ref(null);
const selectGlossDegree = ref(null);
const selectSuitablePlaces = ref(null);
const loading = ref(true);
const loadingMore = ref(false);
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);
const categoryName = ref("");

const store = useAuthStore();
const { isLoggedIn } = storeToRefs(store);

const config = computed(() => ({
  headers: {
    lang: locale.value,
    ...(isLoggedIn.value && useCookie("token").value
      ? { Authorization: `Bearer ${useCookie("token").value}` }
      : {}),
  },
}));

const isJotunExpertsPage = computed(() => {
  const currentPath = stripLocaleFromPath(route.path).toLowerCase();
  return (
    currentPath.startsWith("/jotun-experts") ||
    currentPath.startsWith("/products/jotun-experts") ||
    currentPath.startsWith("/jotunexperts")
  );
});

const pageTitle = computed(() => {
  if (isJotunExpertsPage.value) {
    return t("Titles.featured_products");
  }
  if (categoryName.value) {
    return categoryName.value;
  }

  return t("Titles.featured_products");
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => {
  const currentPath = stripLocaleFromPath(route.path).toLowerCase();

  if (isJotunExpertsPage.value) {
    return [
      { labelKey: "Products.products", to: "/products" },
      { labelKey: "AskJotunExperts" },
    ];
  }

  if (
    currentPath.startsWith("/category") ||
    currentPath.startsWith("/subcategory")
  ) {
    return [
      { labelKey: "Home.sections", to: "/categories" },
      { label: categoryName.value || t("Home.sections") },
    ];
  }

  return [{ labelKey: "Products.products" }];
});

useSeoMeta({
  title: pageTitle,
  ogTitle: pageTitle,
});

const requestURL = useRequestURL();
const { getProductPath } = useProductUrl();

useBreadcrumbJsonLd(breadcrumbItems);

useInjectJsonLdList(
  computed(() => {
    const listUrl = toAbsoluteUrl(route.path, requestURL.origin);
    const entries = [
      {
        key: "products-webpage",
        schema: buildWebPageJsonLd({
          name: pageTitle.value,
          url: listUrl,
          type: "CollectionPage",
        }),
      },
      {
        key: "products-itemlist",
        schema: buildItemListJsonLd({
          name: pageTitle.value,
          url: listUrl,
          items: productsData.value.map((product) => ({
            name: product.name,
            url: toAbsoluteUrl(
              withLocalePath(getProductPath(product), locale.value),
              requestURL.origin,
            ),
          })),
        }),
      },
    ];

    return entries.filter((entry) => entry.schema);
  }),
);

const getColor = async () => {
  const { data, error } = await submitApiForm(
    `all-colors`,
    "",
    isLoggedIn.value ? "needToken" : "needTokenNo",
    "get",
    config.value,
  );
  if (!error && data.key == "success") {
    allColors.value = data?.data;
  }
};

const getgloss = async () => {
  const { data, error } = await submitApiForm(
    `all-gloss-degrees`,
    "",
    isLoggedIn.value ? "needToken" : "needTokenNo",
    "get",
    config.value,
  );
  if (!error && data.key == "success") {
    allGlossDegree.value = data?.data;
  }
};

const getSuitable = async () => {
  const { data, error } = await submitApiForm(
    `all-suitable-places`,
    "",
    isLoggedIn.value ? "needToken" : "needTokenNo",
    "get",
    config.value,
  );
  if (!error && data.key == "success") {
    allSuitablePlaces.value = data?.data;
  }
};

const { data: productFilterOptions } = await useAsyncData(
  () => `product-filter-options-${locale.value}`,
  async () => {
    await Promise.all([getColor(), getgloss(), getSuitable()]);
    return {
      colors: allColors.value,
      glossDegrees: allGlossDegree.value,
      suitablePlaces: allSuitablePlaces.value,
    };
  },
  {
    default: () => ({ colors: [], glossDegrees: [], suitablePlaces: [] }),
  },
);

watch(
  productFilterOptions,
  (payload) => {
    allColors.value = payload?.colors || [];
    allGlossDegree.value = payload?.glossDegrees || [];
    allSuitablePlaces.value = payload?.suitablePlaces || [];
  },
  { immediate: true },
);

const getProductsEndpoint = () => {
  const currentPath = listingRoutePath.toLowerCase();

  if (currentPath.startsWith("/category")) {
    return `maincategory-products/${listingRouteId}`;
  }
  if (currentPath.startsWith("/subcategory")) {
    return `products-by-subcategory/${listingRouteId}`;
  }
  if (currentPath.startsWith("/color-products")) {
    return `get-color-products/${listingRouteId}`;
  }
  if (
    currentPath.startsWith("/jotun-experts") ||
    currentPath.startsWith("/products/jotun-experts") ||
    currentPath.startsWith("/jotunexperts")
  ) {
    return "special-products";
  }

  return "products";
};

const isPresentFilterValue = (value) => {
  if (value == null) return false;
  const normalized = String(value).trim();
  return normalized !== "" && normalized !== "null" && normalized !== "undefined";
};

const getProductsRequestPath = (color = "", gloss = "", suitable = "") => {
  const params = new URLSearchParams();

  if (isPresentFilterValue(color)) params.append("color_id[]", String(color));
  if (isPresentFilterValue(gloss)) {
    params.append("gloss_degree_id[]", String(gloss));
  }
  if (isPresentFilterValue(suitable)) {
    params.append("suitable_place_id[]", String(suitable));
  }
  if (currentPage.value) params.append("page", String(currentPage.value));

  const query = params.toString();
  return query ? `${getProductsEndpoint()}?${query}` : getProductsEndpoint();
};

const fetchProductsResponse = (path) =>
  $fetch(path, {
    baseURL: productsApiBase,
    responseType: "json",
    headers: {
      lang: locale.value,
      ...(isLoggedIn.value && useCookie("token").value
        ? { Authorization: `Bearer ${useCookie("token").value}` }
        : {}),
    },
  });

const applyProductsResponse = (response, { append = false } = {}) => {
  if (response?.key !== "success") {
    if (!append) {
      productsData.value = [];
      totalPage.value = 0;
      categoryName.value = "";
    }
    return;
  }

  const payload = response?.data;
  const items = Array.isArray(payload?.data) ? payload.data : [];
  productsData.value = append ? [...productsData.value, ...items] : items;
  totalPage.value = Number(payload?.pagination?.total_items) || 0;
  pageLimit.value = payload?.pagination?.per_page;
  categoryName.value =
    payload?.category_name ||
    payload?.name ||
    productsData.value?.[0]?.category ||
    productsData.value?.[0]?.category_name ||
    "";
};

const getInitialQueryFilters = () => {
  const { color = "", glossDegree = "", suitablePlaces = "" } = route.query;
  return {
    color: Array.isArray(color) ? color[0] || "" : color || "",
    glossDegree: Array.isArray(glossDegree)
      ? glossDegree[0] || ""
      : glossDegree || "",
    suitablePlaces: Array.isArray(suitablePlaces)
      ? suitablePlaces[0] || ""
      : suitablePlaces || "",
  };
};

const {
  data: initialProductsResponse,
  pending: initialProductsPending,
  error: initialProductsError,
  refresh: refreshInitialProducts,
} = await useAsyncData(
  () => {
    const { color, glossDegree, suitablePlaces } = getInitialQueryFilters();
    return [
      "products-list",
      listingRoutePath,
      listingRouteId,
      color,
      glossDegree,
      suitablePlaces,
      locale.value,
    ].join(":");
  },
  () => {
    const { color, glossDegree, suitablePlaces } = getInitialQueryFilters();
    currentPage.value = 1;
    return fetchProductsResponse(
      getProductsRequestPath(color, glossDegree, suitablePlaces),
    );
  },
  {
    watch: [
      () => route.query.color,
      () => route.query.glossDegree,
      () => route.query.suitablePlaces,
      locale,
    ],
  },
);

// Seed from SSR/async payload immediately so category images paint with HTML.
if (initialProductsResponse.value) {
  applyProductsResponse(initialProductsResponse.value);
  loading.value = false;
} else if (initialProductsPending.value) {
  loading.value = true;
}

watch(
  initialProductsResponse,
  (response) => {
    if (response === undefined) return;
    applyProductsResponse(response);
    loading.value = false;
  },
);

watch(
  initialProductsPending,
  (pending) => {
    if (pending) loading.value = true;
    else if (initialProductsResponse.value !== undefined) loading.value = false;
  },
);

if (
  initialProductsError.value &&
  !initialProductsResponse.value &&
  import.meta.server
) {
  console.error(
    "[products-list] SSR fetch failed",
    initialProductsError.value,
  );
}

const getProductsByCategory = async (
  color = "",
  gloss = "",
  suitable = "",
  { append = false } = {},
) => {
  if (append) loadingMore.value = true;
  else loading.value = true;

  try {
    const data = await fetchProductsResponse(
      getProductsRequestPath(color, gloss, suitable),
    );

    if (data.key == "success") {
      applyProductsResponse(data, { append });
    }
  } catch {
    // Keep existing no-data state if products fail to load.
  }

  loading.value = false;
  loadingMore.value = false;
};

const refreshProducts = () => {
  currentPage.value = 1;
  refreshInitialProducts();
};

const selectChange = async () => {
  await nextTick();
  currentPage.value = 1;

  await router.push({
    path: route.path,
    query: {
      color: selectColor.value || undefined,
      glossDegree: selectGlossDegree.value || undefined,
      suitablePlaces: selectSuitablePlaces.value || undefined,
    },
  });
};

const loadMore = () => {
  if (loadingMore.value || productsData.value.length >= totalPage.value) return;
  currentPage.value += 1;
  getProductsByCategory(
    selectColor.value,
    selectGlossDegree.value,
    selectSuitablePlaces.value,
    { append: true },
  );
};

onMounted(async () => {
  const { color, glossDegree, suitablePlaces } = route.query;
  if (color != null && color !== "") {
    selectColor.value = isNaN(Number(color)) ? color : Number(color);
  }
  if (glossDegree != null && glossDegree !== "") {
    selectGlossDegree.value = isNaN(Number(glossDegree))
      ? glossDegree
      : Number(glossDegree);
  }
  if (suitablePlaces != null && suitablePlaces !== "") {
    selectSuitablePlaces.value = isNaN(Number(suitablePlaces))
      ? suitablePlaces
      : Number(suitablePlaces);
  }
});
</script>

<style lang="scss">
.hidden_header {
  visibility: hidden;
  font-size: 10px;
}

.filter-products {
  display: flex;
  gap: 0 15px;
  flex-wrap: wrap;
  padding-bottom: 10px;
  .dropdown_card {
    width: 145px;
  }
}
.section-search {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: var(--main-bg);
  color: #fff;
  font-size: 16px;
  border-radius: 8px;
  padding: 10px 15px;
  margin-bottom: 30px;
  width: fit-content;
  img {
    width: 25px;
    height: 25px;
    margin-inline-end: 10px;
  }
}
.accordion-item:first-of-type .accordion-button {
  border-top-right-radius: 8px;
  border-top-left-radius: 8px;
}
</style>
