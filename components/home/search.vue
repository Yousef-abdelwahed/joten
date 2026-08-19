<template>
  <div class="search-overlay" :class="{ show: searchShow }" @click.self="closeSearch">
    <div class="search-panel">
      <form @submit.prevent="handleSearch" class="search-form">
        <div class="search-input-group">
          <button
            type="submit"
            class="submit-btn"
            :disabled="!trimmedQuery"
            :aria-label="t('Global.search_product_placeholder')"
            :title="t('Global.search_product_placeholder')"
          >
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          </button>
          <input
            ref="searchInput"
            type="text"
            v-model="searchQuery"
            :placeholder="t('Global.search_product_placeholder')"
            class="search-input"
            :class="{ 'has-value': searchQuery }"
            autocomplete="off"
            @focus="openDropdown"
            @keydown.esc.prevent="closeSearch"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="clear-btn"
            :aria-label="clearSearchLabel"
            :title="clearSearchLabel"
            @click="clearSearch"
          >
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      </form>

      <div v-if="showDropdown" class="search-dropdown">
        <div v-if="isLoading" class="search-state">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <span>{{ t("Global.research_results") }}</span>
        </div>

        <template v-else-if="results.length">
          <button
            v-for="item in results"
            :key="`${item.type}-${item.id}`"
            type="button"
            class="result-item"
            @click="goToResult(item)"
          >
            <span class="result-thumb" :style="getThumbStyle(item)">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.name"
                loading="lazy"
                @error="handleImageError"
              />
            </span>
            <span class="result-copy">
              <span class="result-name">{{ item.name }}</span>
              <span v-if="item.meta" class="result-meta">{{ item.meta }}</span>
            </span>
            <i class="fa-solid fa-chevron-left result-arrow" aria-hidden="true"></i>
          </button>

          <button type="button" class="view-all" @click="handleSearch">
            <span>{{ t("Global.research_results") }}</span>
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
        </template>

        <div v-else-if="trimmedQuery.length >= minSearchLength" class="search-state">
          <i class="fa-regular fa-circle-xmark"></i>
          <span>{{ t("NoData.no_products") }}</span>
        </div>

        <div v-else class="search-state muted">
          <i class="fa-solid fa-keyboard"></i>
          <span>{{ t("Global.search_product_placeholder") }}</span>
        </div>
      </div>
    </div>

  </div>

  <button
    type="button"
    @click="toggleSearch"
    class="notification search-btn-from"
    :aria-label="t('Global.search_product_placeholder')"
    :title="t('Global.search_product_placeholder')"
  >
    <i class="fas fa-search" aria-hidden="true"></i>
  </button>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const emit = defineEmits(["search"]);

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const axios = useApi();
const { response } = responseApi();

const searchInput = ref(null);
const searchQuery = ref("");
const searchShow = ref(false);
const dropdownOpen = ref(false);
const isLoading = ref(false);
const searchType = ref("product");
const rawResults = ref([]);
const debounceTimer = ref(null);
const minSearchLength = 2;
const defaultImage = "/images/defaultCategory.png";

const trimmedQuery = computed(() => searchQuery.value.trim());
const activeLocale = computed(() => getPathLocale(route.path) || "ar");
const showDropdown = computed(() => searchShow.value && dropdownOpen.value);
const clearSearchLabel = computed(() =>
  activeLocale.value === "en" ? "Clear search" : "مسح البحث",
);

const results = computed(() => {
  return rawResults.value.slice(0, 5).map((item) => {
    if (searchType.value === "color") {
      return {
        id: item.id,
        type: "color",
        name: item.name || item.color_name || item.number || trimmedQuery.value,
        meta: item.number || item.color_name || "",
        image: item.image || "",
        color: item.hexa_num || item.color || "",
      };
    }

    return {
      id: item.id,
      type: "product",
      name: item.name || trimmedQuery.value,
      meta: item.min_price || item.price || item.category_name || "",
      image: item.image || "",
      color: "",
    };
  });
});

const localizedPath = (path) => withLocalePath(path, activeLocale.value);

const openDropdown = () => {
  dropdownOpen.value = true;
};

const closeSearch = () => {
  searchShow.value = false;
  dropdownOpen.value = false;
};

const toggleSearch = async () => {
  searchShow.value = !searchShow.value;
  dropdownOpen.value = searchShow.value;

  if (searchShow.value) {
    await nextTick();
    searchInput.value?.focus();
  }
};

const clearSearch = () => {
  searchQuery.value = "";
  rawResults.value = [];
  dropdownOpen.value = true;
  searchInput.value?.focus();
};

const handleImageError = (event) => {
  event.target.src = defaultImage;
};

const handleSearch = () => {
  if (!trimmedQuery.value) return;

  emit("search", trimmedQuery.value);
  router.push({
    path: localizedPath("/search"),
    query: {
      search: trimmedQuery.value,
    },
  });
  closeSearch();
};

const goToResult = (item) => {
  const { getProductPath, getProductPathById } = useProductUrl();
  const { getColorPath, getColorPathById } = useColorUrl();
  const path =
    item.type === "color"
      ? getColorPath(item) ||
        getColorPathById(item.id, item.seo_url || item.name || item.slug)
      : getProductPath(item) ||
        getProductPathById(item.id, item.seo_url || item.name || item.slug);

  router.push(localizedPath(path));
  closeSearch();
};

const getThumbStyle = (item) => {
  if (item.image) return {};
  if (item.color) return { backgroundColor: item.color };
  return {};
};

const fetchResults = async () => {
  if (trimmedQuery.value.length < minSearchLength) {
    rawResults.value = [];
    return;
  }

  isLoading.value = true;

  try {
    const res = await axios.post("search", {
      searchTerm: trimmedQuery.value,
      page: 1,
    });

    if (response(res) === "success") {
      searchType.value = res.data.data.type || "product";
      rawResults.value = res.data.data.data?.data || [];
    } else {
      rawResults.value = [];
    }
  } catch (error) {
    console.error("Error fetching dropdown search results:", error);
    rawResults.value = [];
  } finally {
    isLoading.value = false;
  }
};

watch(trimmedQuery, () => {
  dropdownOpen.value = true;
  clearTimeout(debounceTimer.value);
  debounceTimer.value = setTimeout(fetchResults, 300);
});

onBeforeUnmount(() => {
  clearTimeout(debounceTimer.value);
});
</script>

<style lang="scss" scoped>
.search-btn-from {
  width: 45px;
  height: 45px;
  margin-inline-end: 10px;

  .fa-search {
    font-size: 17px;
  }

  @media (max-width: 550px) {
    width: 35px;
    height: 35px;
  }

  @media (max-width: 380px) {
    width: 30px;
    height: 30px;
    margin-inline-end: 0;
    padding: 6px;
    border-radius: 8px;

    .fa-search {
      font-size: 15px;
    }
  }
}

.search-overlay {
  position: fixed;
  inset: 0 0 auto;
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 100vh;
  padding: 8px 14px;
  background: rgba(15, 17, 36, 0);
  pointer-events: none;
  transform: translateY(-110%);
  transition:
    transform 0.35s ease,
    background-color 0.25s ease;

  &.show {
    pointer-events: auto;
    transform: translateY(0);
    background: rgba(15, 17, 36, 0.34);
  }

  @media (max-width: 550px) {
    padding: 14px 12px;
    background: rgba(15, 17, 36, 0.72);
  }
}

.search-panel {
  position: relative;
  width: min(760px, calc(100vw - 64px));
  margin-inline: auto;

  @media (max-width: 550px) {
    width: 100%;
  }
}

.search-form {
  width: 100%;
}

.search-input-group {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 14px;
  border: 1px solid #dce2ef;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16);

  &:focus-within {
    border-color: var(--main);
    box-shadow: 0 18px 40px rgba(6, 23, 148, 0.18);
  }
}

.submit-btn,
.clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--main);
  padding: 0;
}

.submit-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;

  &:disabled {
    color: #9ca3af;
    cursor: not-allowed;
  }
}

.clear-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #697386;

  &:hover {
    background: #f1f5f9;
    color: var(--main);
  }
}

.search-input {
  width: 100%;
  height: 44px;
  border: none;
  outline: none;
  background: transparent;
  color: #111827;
  font-family: "main_font", sans-serif;
  font-size: 15px;
  font-weight: 400;

  &::placeholder {
    color: #7b8496;
  }

  &.has-value {
    font-weight: 500;
  }
}

.search-dropdown {
  position: absolute;
  inset-inline: 0;
  top: calc(100% + 8px);
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 24px 55px rgba(15, 23, 42, 0.2);
}

.result-item,
.view-all,
.search-state {
  min-height: 66px;
  width: 100%;
  border: 0;
  border-bottom: 1px solid #eef1f5;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 14px;
  text-align: start;
}

.result-item {
  transition: background-color 0.18s ease;

  &:hover {
    background: #f8fafc;
  }
}

.result-thumb {
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  overflow: hidden;
  border: 1px solid #eef1f5;
  border-radius: 6px;
  background: #f3f4f6;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.result-copy {
  min-width: 0;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.result-name,
.result-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-name {
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}

.result-meta {
  color: #6b7280;
  font-size: 12px;
}

.result-arrow {
  color: #9ca3af;
  font-size: 12px;
}

.view-all {
  justify-content: center;
  min-height: 50px;
  color: var(--main);
  font-size: 14px;
  font-weight: 700;

  i {
    font-size: 12px;
  }
}

.search-state {
  justify-content: center;
  color: #4b5563;
  font-size: 14px;

  &.muted {
    color: #7b8496;
  }
}
</style>
