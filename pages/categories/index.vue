<template>
  <div class="categories container">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <h1 class="invisible">
      {{ $t("Home.sections") }}
    </h1>
    <div class="mainSection">
      <div v-if="loading" class="row justify-content-space-between mb-5">
        <div class="col-md-4 mt-4" v-for="index in 9" :key="index">
          <div class="categories-card">
            <div class="skeleton-img"></div>
            <div class="card-content">
              <div class="skeleton-text"></div>
            </div>
          </div>
        </div>
      </div>

      <CategoriesMainSection
        v-else-if="categories.length"
        :categories="categories"
      />

      <GlobalNoData v-else :noData_text="$t('NoData.no_Sections')" />

      <GlobalLoadMore
        :shown="categories.length"
        :total="totalPage || 0"
        :loading="loadingMore"
        @load-more="loadMore"
      />
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  name: "Home.sections",
});

const { locale } = useI18n({ useScope: "global" });
const lang = useCookie("lang");
const axios = useApi();

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.sections" },
]);

const categories = ref([]);
const currentPage = ref(1);
const pageLimit = ref(12);
const totalPage = ref(0);
const loading = ref(true);
const loadingMore = ref(false);

const requestHeaders = computed(() => ({
  lang: locale.value || lang.value || "ar",
}));

const extractCategories = (response) => {
  const body = response?.data || response;

  if (!body || (body.key && body.key !== "success")) {
    return { items: [], pagination: null };
  }

  const payload = body.data || body;

  if (Array.isArray(payload)) {
    return { items: payload, pagination: null };
  }

  if (Array.isArray(payload?.categories)) {
    return {
      items: payload.categories,
      pagination: payload.pagination || null,
    };
  }

  return {
    items: Array.isArray(payload?.data) ? payload.data : [],
    pagination: payload?.pagination || null,
  };
};

const fetchCategory = async ({ append = false } = {}) => {
  if (append) loadingMore.value = true;
  else loading.value = true;

  try {
    const res = await axios.get(`all-categories?page=${currentPage.value}`, {
      headers: requestHeaders.value,
    });

    const { items, pagination } = extractCategories(res);

    categories.value = append ? [...categories.value, ...items] : items;
    totalPage.value = pagination?.total_items || categories.value.length;
    pageLimit.value = pagination?.per_page || 12;
  } catch (err) {
    console.error("[categories] failed to load categories", err);
    if (!append) {
      categories.value = [];
      totalPage.value = 0;
    }
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
};

const loadMore = () => {
  if (loadingMore.value || categories.value.length >= totalPage.value) return;
  currentPage.value += 1;
  fetchCategory({ append: true });
};

await fetchCategory();
</script>

<style scoped>
.categories-card {
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  border: 1px solid rgba(6, 23, 148, 0.12);
  background: var(--Color-Style-White, #fcfcfc);
}

.skeleton-img {
  width: 100%;
  height: 150px;
  background-color: #e0e0e0;
  animation: pulse 1.5s infinite;
}

.skeleton-text {
  height: 20px;
  margin: 16px;
  background-color: #e0e0e0;
  animation: pulse 1.5s infinite;
  border-radius: 4px;
}

@keyframes pulse {
  0% {
    background-color: #e0e0e0;
  }

  50% {
    background-color: #f0f0f0;
  }

  100% {
    background-color: #e0e0e0;
  }
}
</style>
