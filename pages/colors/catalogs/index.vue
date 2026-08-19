<template>
  <div class="catalogs-page">
    <div class="container catalogs-page__container">
      <GlobalBreadcrumb :items="breadcrumbItems" />

      <div class="catalogs-layout">
        <aside class="catalogs-sidebar">
          <h2 class="catalogs-sidebar__title">{{ $t("Catalogs.shop_by") }}</h2>

          <div class="catalogs-filter">
            <button
              type="button"
              class="catalogs-filter__toggle"
              :aria-expanded="expandedFilters.category"
              @click="toggleFilter('category')"
            >
              <span>{{ $t("Catalogs.category") }}</span>
              <i
                class="fas"
                :class="
                  expandedFilters.category ? 'fa-chevron-up' : 'fa-chevron-down'
                "
              ></i>
            </button>

            <div
              v-show="expandedFilters.category"
              class="catalogs-filter__body"
            >
              <label
                v-for="option in categoryOptions"
                :key="option.key"
                class="catalogs-filter__option"
              >
                <input
                  v-model="selectedCategories"
                  type="checkbox"
                  :value="option.key"
                />
                <span class="catalogs-filter__label">{{ option.label }}</span>
                <span class="catalogs-filter__count">({{ option.count }})</span>
              </label>
            </div>
          </div>

          <div class="catalogs-filter">
            <button
              type="button"
              class="catalogs-filter__toggle"
              :aria-expanded="expandedFilters.productType"
              @click="toggleFilter('productType')"
            >
              <span>{{ $t("Catalogs.product_type") }}</span>
              <i
                class="fas"
                :class="
                  expandedFilters.productType
                    ? 'fa-chevron-up'
                    : 'fa-chevron-down'
                "
              ></i>
            </button>

            <div
              v-show="expandedFilters.productType"
              class="catalogs-filter__body"
            >
              <label
                v-for="option in subCategoryOptions"
                :key="option.key"
                class="catalogs-filter__option"
              >
                <input
                  v-model="selectedSubCategories"
                  type="checkbox"
                  :value="option.key"
                />
                <span class="catalogs-filter__label">{{ option.label }}</span>
                <span class="catalogs-filter__count">({{ option.count }})</span>
              </label>
            </div>
          </div>
        </aside>

        <section class="catalogs-main">
          <div class="catalogs-toolbar">
            <p class="catalogs-toolbar__count">
              {{
                $t("Catalogs.showing_range", {
                  from: rangeFrom,
                  to: rangeTo,
                  total: filteredCatalogs.length,
                })
              }}
            </p>
            <div class="catalogs-toolbar__left">
              <div
                class="catalogs-view-toggle"
                role="group"
                :aria-label="$t('Catalogs.view_mode')"
              >
                <button
                  type="button"
                  class="catalogs-view-toggle__btn"
                  :class="{ active: viewMode === 'grid' }"
                  :aria-label="$t('Catalogs.grid_view')"
                  @click="viewMode = 'grid'"
                >
                  <i class="fas fa-th-large"></i>
                </button>
                <button
                  type="button"
                  class="catalogs-view-toggle__btn"
                  :class="{ active: viewMode === 'list' }"
                  :aria-label="$t('Catalogs.list_view')"
                  @click="viewMode = 'list'"
                >
                  <i class="fas fa-list"></i>
                </button>
              </div>

              <label class="catalogs-sort">
                <select v-model="sortBy" class="catalogs-sort__select">
                  <option value="newest">
                    {{ $t("Catalogs.newest_first") }}
                  </option>
                  <option value="oldest">
                    {{ $t("Catalogs.oldest_first") }}
                  </option>
                  <option value="title">{{ $t("Catalogs.title_az") }}</option>
                </select>
                <i class="fas fa-chevron-down catalogs-sort__icon"></i>
              </label>
            </div>
          </div>

          <div
            class="catalogs-grid"
            :class="{ 'catalogs-grid--list': viewMode === 'list' }"
          >
            <ColorsCatalogCard
              v-for="catalog in paginatedCatalogs"
              :key="catalog.id"
              :catalog="catalog"
              :list-view="viewMode === 'list'"
              @toggle-favorite="toggleFavorite"
              @download="handleDownload"
              @view="handleView"
            />
          </div>

          <GlobalNoData
            v-if="!paginatedCatalogs.length"
            class="catalogs-empty"
            :noData_text="$t('Catalogs.no_catalogs')"
          />

          <GlobalLoadMore
            :shown="paginatedCatalogs.length"
            :total="filteredCatalogs.length"
            :loading="loadingMore"
            @load-more="loadMore"
          />
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
definePageMeta({
  titleKey: "Home.color_catalogs",
});

const { t } = useI18n({ useScope: "global" });
const { locale } = useI18n();
const router = useRouter();
const { items, fetchCatalogs, toggleFavorite } = useCatalogsData();

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.color_catalogs" },
]);

const pageSize = 6;
const currentPage = ref(1);
const loadingMore = ref(false);
const viewMode = ref("grid");
const sortBy = ref("newest");
const selectedCategories = ref([]);
const selectedSubCategories = ref([]);

const expandedFilters = reactive({
  category: true,
  productType: false,
});

const categoryOptions = computed(() => {
  const grouped = new Map();

  items.value.forEach((item) => {
    const current = grouped.get(item.category) || {
      key: item.category,
      label: item.categoryLabel || item.category,
      count: 0,
    };

    current.count += 1;
    grouped.set(item.category, current);
  });

  return Array.from(grouped.values());
});

const subCategoryOptions = computed(() => {
  const grouped = new Map();

  items.value.forEach((item) => {
    if (!item.subCategory || item.subCategory === "all") return;

    const current = grouped.get(item.subCategory) || {
      key: item.subCategory,
      label: item.subCategoryLabel || item.subCategory,
      count: 0,
    };

    current.count += 1;
    grouped.set(item.subCategory, current);
  });

  return Array.from(grouped.values());
});

const filteredCatalogs = computed(() => {
  const hasCategoryFilters = categoryOptions.value.length > 0;
  const hasSubCategoryFilters = subCategoryOptions.value.length > 0;

  let result = items.value.filter((item) => {
    const matchesCategory =
      !hasCategoryFilters ||
      selectedCategories.value.includes(item.category);
    const matchesSubCategory =
      !hasSubCategoryFilters ||
      selectedSubCategories.value.includes(item.subCategory);

    return matchesCategory && matchesSubCategory;
  });

  result = [...result].sort((a, b) => {
    if (sortBy.value === "oldest") {
      return a.createdAt.localeCompare(b.createdAt);
    }

    if (sortBy.value === "title") {
      return a.title.localeCompare(b.title, "ar");
    }

    return b.createdAt.localeCompare(a.createdAt);
  });

  return result;
});

const paginatedCatalogs = computed(() => {
  return filteredCatalogs.value.slice(0, currentPage.value * pageSize);
});

const rangeFrom = computed(() => {
  if (!filteredCatalogs.value.length) return 0;
  return 1;
});

const rangeTo = computed(() => {
  if (!filteredCatalogs.value.length) return 0;
  return paginatedCatalogs.value.length;
});

const toggleFilter = (key) => {
  expandedFilters[key] = !expandedFilters[key];
};

const loadMore = () => {
  if (
    loadingMore.value ||
    paginatedCatalogs.value.length >= filteredCatalogs.value.length
  ) {
    return;
  }
  loadingMore.value = true;
  currentPage.value += 1;
  loadingMore.value = false;
};

const handleDownload = (id) => {
  const catalog = items.value.find((item) => item.id === id);

  if (catalog?.file) {
    window.open(catalog.file, "_blank", "noopener,noreferrer");
  }
};

const handleView = (id) => {
  router.push(withLocalePath(`/colors/catalogs/${id}`, locale.value));
};

watch([selectedCategories, selectedSubCategories, sortBy], () => {
  currentPage.value = 1;
});

watch(
  categoryOptions,
  (options) => {
    const keys = options.map((option) => option.key);

    if (!selectedCategories.value.length && keys.length) {
      selectedCategories.value = keys;
    }
  },
  { immediate: true },
);

watch(
  subCategoryOptions,
  (options) => {
    const keys = options.map((option) => option.key);

    if (!selectedSubCategories.value.length && keys.length) {
      selectedSubCategories.value = keys;
    }
  },
  { immediate: true },
);

await fetchCatalogs();
</script>

<style lang="scss" scoped>
.catalogs-page {
  padding: 32px 0 56px;
  background: #f4f6fb;
  min-height: 60vh;
}

.catalogs-page__container {
  max-width: 1320px;
}

.catalogs-layout {
  display: grid;
  grid-template-columns: minmax(240px, 280px) minmax(0, 1fr);
  gap: 28px;
  align-items: start;

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
}

.catalogs-sidebar {
  padding: 22px 20px;
  border: 1px solid rgba(6, 23, 148, 0.1);
  border-radius: 12px;
  background: #fff;
}

.catalogs-sidebar__title {
  margin: 0 0 18px;
  color: #172033;
  font-size: 18px;
  font-weight: 700;
}

.catalogs-filter + .catalogs-filter {
  border-top: 1px solid rgba(6, 23, 148, 0.08);
}

.catalogs-filter__toggle {
  width: 100%;
  min-height: 52px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #172033;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;

  i {
    color: #667085;
    font-size: 12px;
  }
}

.catalogs-filter__body {
  padding-bottom: 14px;
}

.catalogs-filter__option {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  color: #344054;
  font-size: 14px;
  cursor: pointer;

  input {
    width: 16px;
    height: 16px;
    accent-color: var(--main, #222D5A);
  }
}

.catalogs-filter__label {
  flex: 1;
}

.catalogs-filter__count {
  color: #98a2b3;
  font-size: 13px;
}

.catalogs-main {
  min-width: 0;
}

.catalogs-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
}

.catalogs-toolbar__left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.catalogs-view-toggle {
  display: inline-flex;
  padding: 4px;
  border: 1px solid rgba(6, 23, 148, 0.12);
  border-radius: 10px;
  background: #fff;
}

.catalogs-view-toggle__btn {
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #667085;
  cursor: pointer;

  &.active {
    background: rgba(6, 23, 148, 0.08);
    color: var(--main, #222D5A);
  }
}

.catalogs-sort {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.catalogs-sort__select {
  min-width: 170px;
  min-height: 46px;
  padding: 0 36px 0 14px;
  border: 1px solid rgba(6, 23, 148, 0.12);
  border-radius: 10px;
  background: #fff;
  color: #344054;
  font-size: 14px;
  appearance: none;
  cursor: pointer;
}

.catalogs-sort__icon {
  position: absolute;
  inset-inline-end: 12px;
  pointer-events: none;
  color: #667085;
  font-size: 12px;
}

.catalogs-toolbar__count {
  margin: 0;
  color: #667085;
  font-size: 14px;
  white-space: nowrap;
}

.catalogs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.catalogs-grid--list {
  grid-template-columns: 1fr;
  gap: 16px;
}

.catalogs-empty {
  margin-top: 24px;
}

.catalogs-pagination {
  margin-top: 36px;
}
</style>
