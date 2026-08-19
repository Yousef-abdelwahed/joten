<template>
  <div class="trending-colors-page">
    <section
      v-if="showBanner && pageBanner"
      class="trending-colors-page__hero"
      :style="heroStyle"
      role="img"
      :aria-label="pageTitle"
    />

    <div
      class="trending-colors-page__header"
      :class="{
        'trending-colors-page__header--with-hero': showBanner && pageBanner,
      }"
    >
      <div class="container trending-colors-page__container">
        <header
          v-if="pageTitle || pageDescription"
          class="trending-colors-page__intro"
        >
          <h1 v-if="pageTitle" class="trending-colors-page__title">
            {{ pageTitle }}
          </h1>
          <div
            v-if="pageDescription"
            class="trending-colors-page__desc"
            v-html="pageDescription"
          ></div>
        </header>

        <div class="trending-colors-page__search-wrap">
          <label class="trending-colors-page__search">
            <i class="fas fa-search" aria-hidden="true"></i>
            <input
              v-model="searchQuery"
              type="search"
              :placeholder="$t('TrendingColors.search_placeholder')"
            />
          </label>
        </div>

        <div
          class="trending-colors-page__filters"
          role="tablist"
          :aria-label="$t('TrendingColors.filters_label')"
        >
          <button
            v-for="filter in colorFilters"
            :key="filter.key"
            type="button"
            class="trending-colors-page__filter"
            :class="{ active: activeFamily === filter.key }"
            role="tab"
            :aria-selected="activeFamily === filter.key"
            @click="toggleFamily(filter.key)"
          >
            <span
              class="trending-colors-page__filter-swatch"
              :style="{ background: filter.swatch }"
            ></span>
            <small>{{ filter.label }}</small>
          </button>
        </div>
      </div>
    </div>

    <div class="trending-colors-page__controls">
      <div class="container trending-colors-page__container">
        <div class="trending-colors-page__toolbar">
          <div class="trending-colors-page__toolbar-meta">
            <div
              class="trending-colors-page__grid-size"
              role="group"
              :aria-label="$t('TrendingColors.grid_size')"
            >
              <i class="fas fa-th" aria-hidden="true"></i>
              <input
                v-model.number="gridColumns"
                class="trending-colors-page__grid-slider"
                type="range"
                min="2"
                max="5"
                step="1"
              />
              <i class="fas fa-th-large" aria-hidden="true"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="trending-colors-page__body">
      <div class="container trending-colors-page__container">
        <div
          v-if="loading"
          class="trending-colors-page__grid trending-colors-page__grid--loading"
          :style="gridStyle"
        >
          <div
            v-for="index in skeletonCount"
            :key="`skeleton-${index}`"
            class="trending-colors-page__skeleton"
          ></div>
        </div>

        <div
          v-else-if="filteredColors.length"
          class="trending-colors-page__grid"
          :style="gridStyle"
        >
          <ColorsTrendingColorCard
            v-for="color in displayedColors"
            :key="color.id"
            :color="color"
          />
        </div>

        <GlobalNoData
          v-else-if="!loading"
          class="trending-colors-page__empty"
          :noData_text="$t('TrendingColors.no_colors')"
        />

        <GlobalLoadMore
          v-if="!loading && filteredColors.length"
          :shown="displayedColors.length"
          :total="filteredColors.length"
          count-key="TrendingColors.showing_count"
          button-key="TrendingColors.load_more"
          @load-more="loadMore"
        />
      </div>
    </div>

    <ColorsTrendingColorsHelp active-key="trending" />
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const { t } = useI18n({ useScope: "global" });
const route = useRoute();

const props = defineProps({
  endpoint: {
    type: String,
    default: "colors?page=1",
  },
  /** Pass false to hide the API banner even when colors_banner is returned */
  showBanner: {
    type: Boolean,
    default: true,
  },
  /** Optional manual banner URL (overrides API banner when set) */
  bannerSrc: {
    type: String,
    default: "",
  },
});

const { usePageBreadcrumb } = useBreadcrumb();
usePageBreadcrumb(() => {
  const currentPath = stripLocaleFromPath(route.path).toLowerCase();

  if (currentPath.startsWith("/colors/trending")) {
    return [
      { labelKey: "Home.colors", to: "/colors" },
      { labelKey: "Home.trending_colors" },
    ];
  }

  return [{ labelKey: "Home.colors" }];
});

const { header, description, banner, colors, loading, fetchTrendingColors } =
  useTrendingColorsData();

const pageBanner = computed(() => {
  const value = (props.bannerSrc || banner.value || "").trim();
  return value || "";
});

const heroStyle = computed(() => {
  if (!pageBanner.value) {
    return {};
  }

  return {
    backgroundImage: `url("${pageBanner.value}")`,
  };
});

const pageTitle = computed(
  () => header.value?.trim() || t("TrendingColors.page_title"),
);

const pageDescription = computed(() => {
  const apiDescription = description.value?.trim();
  if (apiDescription) {
    return apiDescription;
  }

  return t("TrendingColors.page_desc");
});

const searchQuery = ref("");
const activeFamily = ref("white");
const gridColumns = ref(5);
const visibleCount = ref(24);
const loadMoreStep = 24;
const windowWidth = ref(1200);

const colorFilters = computed(() => [
  { key: "white", label: t("TrendingColors.family_white"), swatch: "#F2EEE4" },
  { key: "green", label: t("TrendingColors.family_green"), swatch: "#9AB3A7" },
  { key: "blue", label: t("TrendingColors.family_blue"), swatch: "#8FA9B8" },
  {
    key: "purple",
    label: t("TrendingColors.family_purple"),
    swatch: "#C8BFD4",
  },
  { key: "red", label: t("TrendingColors.family_red"), swatch: "#B56E5E" },
  { key: "gold", label: t("TrendingColors.family_gold"), swatch: "#C8A45D" },
  { key: "brown", label: t("TrendingColors.family_brown"), swatch: "#8B6A4A" },
  { key: "black", label: t("TrendingColors.family_black"), swatch: "#3A3A3A" },
]);

const effectiveGridColumns = computed(() => {
  if (windowWidth.value <= 550) {
    return Math.min(gridColumns.value, 2);
  }

  if (windowWidth.value <= 992) {
    return Math.min(gridColumns.value, 3);
  }

  return Math.min(gridColumns.value, 5);
});

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${effectiveGridColumns.value}, minmax(0, 1fr))`,
}));

const skeletonCount = computed(() => effectiveGridColumns.value * 2);

const filteredColors = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  return colors.value.filter((color) => {
    const matchesFamily =
      activeFamily.value === "all" || color.family === activeFamily.value;

    if (!matchesFamily) {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      String(color.code || "")
        .toLowerCase()
        .includes(query) ||
      String(color.nameAr || "")
        .toLowerCase()
        .includes(query) ||
      String(color.nameEn || "")
        .toLowerCase()
        .includes(query)
    );
  });
});

const displayedColors = computed(() =>
  filteredColors.value.slice(0, visibleCount.value),
);

const loadMore = () => {
  visibleCount.value = Math.min(
    visibleCount.value + loadMoreStep,
    filteredColors.value.length,
  );
};

const toggleFamily = (key) => {
  activeFamily.value = activeFamily.value === key ? "all" : key;
};

const updateWindowWidth = () => {
  windowWidth.value = window.innerWidth;
};

watch([searchQuery, activeFamily], () => {
  visibleCount.value = loadMoreStep;
});

onMounted(() => {
  updateWindowWidth();
  window.addEventListener("resize", updateWindowWidth);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateWindowWidth);
});

await fetchTrendingColors({ endpoint: props.endpoint });
</script>

<style lang="scss" scoped>
.trending-colors-page {
  background: #f5f5f5;
}

.trending-colors-page__hero {
  width: 100%;
  min-height: clamp(220px, 28vw, 360px);
  background-color: #ebe6e0;
  background-size: cover;
  background-position: center center;
  background-repeat: no-repeat;
}

.trending-colors-page__header {
  padding: 42px 0 28px;
  background: #fff;

  &--with-hero {
    padding-top: 36px;
  }
}

.trending-colors-page__intro {
  max-width: 820px;
  margin: 0 auto 36px;
  text-align: center;
}

.trending-colors-page__title {
  margin: 0 0 14px;
  color: #172033;
  font-size: clamp(28px, 3.5vw, 40px);
  font-weight: 700;
  line-height: 1.35;
}

.trending-colors-page__desc {
  color: #667085;
  font-size: 15px;
  line-height: 1.8;

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(p) {
    margin: 0;
    color: inherit;
    font-size: inherit;
    font-weight: 400;
    line-height: inherit;
  }
}

.trending-colors-page__search-wrap {
  max-width: 920px;
  margin: 0 auto 28px;
}

.trending-colors-page__search {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 0 18px;
  border: 1px solid #d9dee7;
  border-radius: 8px;
  background: #fff;
  color: #98a2b3;

  input {
    width: 100%;
    border: 0;
    outline: none;
    background: transparent;
    color: #172033;
    font-size: 15px;

    &::placeholder {
      color: #98a2b3;
    }
  }
}

.trending-colors-page__filters {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: clamp(14px, 2.4vw, 28px);
  flex-wrap: wrap;
}

.trending-colors-page__filter {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  min-width: 54px;
  padding: 0 0 10px;
  border: 0;
  background: transparent;
  cursor: pointer;

  small {
    color: #667085;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.2;
    white-space: nowrap;
  }

  &.active {
    small {
      color: #172033;
      font-weight: 700;
    }

    &::after {
      content: "";
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      height: 3px;
      background: #172033;
    }
  }
}

.trending-colors-page__filter-swatch {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(15, 17, 36, 0.08);
}

.trending-colors-page__controls {
  padding: 18px 0 14px;
  background: #f5f5f5;
  border-top: 1px solid #eceff3;
}

.trending-colors-page__container {
  width: 100%;
}

.trending-colors-page__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.trending-colors-page__toolbar-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 18px;
  flex-wrap: wrap;
  width: 100%;
}

.trending-colors-page__grid-size {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #667085;
  font-size: 14px;
}

.trending-colors-page__grid-slider {
  width: clamp(120px, 16vw, 180px);
  height: 4px;
  margin: 0;
  accent-color: #172033;
  cursor: pointer;
}

.trending-colors-page__body {
  padding: 8px 0 32px;
  background: #f5f5f5;
}

.trending-colors-page__grid {
  display: grid;
  gap: 36px 24px;
}

.trending-colors-page__grid--loading {
  .trending-colors-page__skeleton {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 4px;
    background: #fff;
    box-shadow: 0 2px 12px rgba(15, 17, 36, 0.1);

    &::before {
      content: "";
      aspect-ratio: 1 / 1.55;
      min-height: clamp(180px, 22vw, 260px);
      background: linear-gradient(90deg, #f2f4f7 25%, #e4e7ec 50%, #f2f4f7 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }

    &::after {
      content: "";
      height: 58px;
      background: linear-gradient(90deg, #f9fafb 25%, #f2f4f7 50%, #f9fafb 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }
  }
}

.trending-colors-page__empty {
  margin: 32px 0;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

@media (max-width: 768px) {
  .trending-colors-page__hero {
    min-height: clamp(180px, 42vw, 260px);
  }

  .trending-colors-page__header {
    padding: 32px 0 24px;

    &--with-hero {
      padding-top: 28px;
    }
  }

  .trending-colors-page__intro {
    margin-bottom: 28px;
  }

  .trending-colors-page__grid {
    gap: 28px 12px;
  }

  .trending-colors-page__toolbar-meta {
    width: 100%;
    justify-content: center;
  }
}
</style>
