<template>
  <section class="featured-palette" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="container">
      <h2 class="palette-title">
        {{ header || $t("Home.trending_colors") }}
      </h2>
      <p v-if="description" class="palette-description">{{ description }}</p>

      <div
        v-if="displayTabs.length"
        class="palette-tabs"
        role="tablist"
        :aria-label="$t('Home.color_groups')"
      >
        <button
          v-for="tab in displayTabs"
          :key="tab.key"
          type="button"
          class="palette-tab"
          :class="{ active: activeTab === tab.key }"
          role="tab"
          :aria-selected="activeTab === tab.key"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="activeColors.length" class="palette-grid">
        <NuxtLink
          v-for="color in activeColors"
          :key="`${color.id || color.name}`"
          class="palette-card"
          :style="{ backgroundColor: color.value }"
          :to="colorLink(color)"
        >
          <button
            type="button"
            class="favorite-btn"
            :class="{ active: favoritedColors[favoriteColorId(color)] }"
            :aria-label="$t('Home.add_to_favorites')"
            :disabled="
              !favoriteColorId(color) ||
              loadingFavoriteColors[favoriteColorId(color)]
            "
            @click.prevent.stop="addToFavautire(color)"
          >
            <i
              v-if="loadingFavoriteColors[favoriteColorId(color)]"
              class="fa-solid fa-spinner fa-spin"
            ></i>
            <i
              v-else
              :class="
                favoritedColors[favoriteColorId(color)]
                  ? 'fas fa-heart'
                  : 'far fa-heart'
              "
            ></i>
          </button>
          <span
            class="color-name"
            :class="{ light: shouldUseLightText(color.value) }"
          >
            {{ color.name }}
          </span>
        </NuxtLink>
      </div>

      <NuxtLink
        :to="withLocalePath('/colors', locale)"
        class="explore-colors"
      >
        {{ $t("Home.explore_all_colors") }}
      </NuxtLink>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  header: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  tabs: {
    type: Array,
    default: () => [],
  },
  palettes: {
    type: Object,
    default: () => ({}),
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const activeTab = ref("");
const axios = useApi();
const { locale, t } = useI18n({ useScope: "global" });
const { getColorPath } = useColorUrl();
const { successToast, errorToast } = toastMsg();
const loadingFavoriteColors = ref({});
const favoritedColors = ref({});

const tokenCookie = useCookie("token");
const { getGuestId } = useGuestUser();

const config = computed(() => {
  const headers = {
    lang: locale.value,
  };
  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  }
  return { headers };
});

const displayTabs = computed(() => props.tabs || []);

const hasContent = computed(
  () =>
    displayTabs.value.length > 0 ||
    Object.keys(props.palettes || {}).length > 0,
);

const activeColors = computed(() => {
  if (activeTab.value && props.palettes?.[activeTab.value]?.length) {
    return props.palettes[activeTab.value];
  }

  const firstKey = displayTabs.value[0]?.key;
  return firstKey ? props.palettes?.[firstKey] || [] : [];
});

const favoriteColorId = (color) => color.id;

const colorLink = (color) =>
  color.id
    ? withLocalePath(getColorPath(color), locale.value)
    : withLocalePath("/colors", locale.value);

const normalizeHex = (value = "") => {
  const color = String(value).trim();

  if (!color.startsWith("#")) return "";

  const hex = color.slice(1);
  if (hex.length === 3) {
    return hex
      .split("")
      .map((part) => part + part)
      .join("");
  }

  return hex.length >= 6 ? hex.slice(0, 6) : "";
};

const getRgbFromColor = (value = "") => {
  const color = String(value).trim();
  const hex = normalizeHex(color);

  if (hex) {
    return {
      r: Number.parseInt(hex.slice(0, 2), 16),
      g: Number.parseInt(hex.slice(2, 4), 16),
      b: Number.parseInt(hex.slice(4, 6), 16),
    };
  }

  const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!rgbMatch) return null;

  return {
    r: Number(rgbMatch[1]),
    g: Number(rgbMatch[2]),
    b: Number(rgbMatch[3]),
  };
};

const shouldUseLightText = (value = "") => {
  const rgb = getRgbFromColor(value);
  if (!rgb) return false;

  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance < 0.55;
};

const syncFavoriteState = (colors) => {
  colors.forEach((color) => {
    if (color.id) {
      favoritedColors.value[color.id] = Boolean(color.isFavorite);
    }
  });
};

watch(
  () => props.tabs,
  (tabs) => {
    if (tabs?.length && !activeTab.value) {
      activeTab.value = tabs[0].key;
    }
  },
  { immediate: true },
);

watch(
  activeColors,
  (colors) => {
    syncFavoriteState(colors);
  },
  { immediate: true },
);

const addToFavautire = async (color) => {
  const colorId = favoriteColorId(color);

  if (!colorId || loadingFavoriteColors.value[colorId]) {
    return;
  }

  loadingFavoriteColors.value[colorId] = true;
  const previous = Boolean(favoritedColors.value[colorId]);

  try {
    const fd = new FormData();
    let url = `favorite-color/${colorId}`;

    if (!tokenCookie.value) {
      const guestId = await getGuestId();
      if (!guestId) {
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, config.value);
    if (res.data.key === "success") {
      favoritedColors.value[colorId] = !previous;
      successToast(res.data.msg);
    } else {
      errorToast(res.data.msg);
    }
  } catch (err) {
    console.error(err);
  } finally {
    loadingFavoriteColors.value[colorId] = false;
  }
};
</script>

<style lang="scss" scoped>
.featured-palette {
  padding: 68px 0 86px;
  background: #fff;
}

.palette-title {
  margin: 0 0 58px;
  color: #202938;
  font-size: 34px;
  font-weight: 500;
  line-height: 1.3;
  text-align: center;
}

.palette-description {
  margin: -42px auto 58px;
  max-width: 720px;
  color: #697085;
  text-align: center;
  line-height: 1.7;
}

.palette-tabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  max-width: 1218px;
  margin: 0 auto 50px;
  border: 1px solid #dfe4e9;
  // direction: ltr;
}

.palette-tab {
  min-height: 56px;
  padding: 10px 18px;
  border: 0;
  border-left: 1px solid #dfe4e9;
  background: #fff;
  color: #5d6774;
  font-size: 16px;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;

  &:first-child {
    border-left: 0;
  }

  &.active {
    background: #18ba81;
    color: #fff;
  }
}

.palette-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 5px;
  max-width: 1220px;
  margin: 0 auto;
}

.palette-card {
  --card-ease: cubic-bezier(0.22, 1, 0.36, 1);

  position: relative;
  z-index: 0;
  display: flex;
  min-height: 150px;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 18px 14px;
  overflow: hidden;
  color: #242833;
  text-decoration: none;
  border-radius: 4px;
  box-shadow: 0 0 0 rgba(15, 23, 42, 0);
  transform: translateY(0) scale(1);
  transition:
    transform 0.4s var(--card-ease),
    box-shadow 0.4s var(--card-ease),
    z-index 0s;
  will-change: transform, box-shadow;

  /* Soft wet sheen that sweeps on hover */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0) 35%,
      rgba(255, 255, 255, 0.28) 50%,
      rgba(255, 255, 255, 0) 65%
    );
    transform: translateX(-120%) skewX(-12deg);
    transition: transform 0.65s var(--card-ease);
    z-index: 1;
  }

  &:hover,
  &:focus-visible {
    z-index: 2;
    transform: translateY(-8px) scale(1.05);
    box-shadow:
      0 18px 36px -12px rgba(15, 23, 42, 0.28),
      0 8px 16px -8px rgba(15, 23, 42, 0.14);
    outline: none;

    &::after {
      transform: translateX(120%) skewX(-12deg);
    }

    .favorite-btn {
      transform: scale(1.08);
      box-shadow: 0 6px 14px rgba(15, 23, 42, 0.16);
    }

    .color-name {
      transform: translateY(-2px);
    }
  }
}

.favorite-btn {
  position: absolute;
  top: 11px;
  right: 11px;
  z-index: 2;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.82);
  color: #7d8795;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  transition:
    transform 0.3s var(--card-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    box-shadow 0.3s ease,
    color 0.2s ease,
    background-color 0.2s ease;

  &.active {
    color: #18ba81;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.8;
  }
}

.color-name {
  position: relative;
  z-index: 2;
  max-width: 100%;
  color: #242833;
  font-size: 14px;
  line-height: 1.4;
  text-align: end;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: transform 0.35s var(--card-ease, cubic-bezier(0.22, 1, 0.36, 1));

  &.light {
    color: #fff;
  }
}

@media (prefers-reduced-motion: reduce) {
  .palette-card,
  .palette-card::after,
  .favorite-btn,
  .color-name {
    transition: none !important;
  }

  .palette-card:hover,
  .palette-card:focus-visible {
    transform: none;

    &::after {
      transform: translateX(-120%) skewX(-12deg);
    }

    .favorite-btn,
    .color-name {
      transform: none;
    }
  }
}

.explore-colors {
  width: fit-content;
  min-width: 218px;
  min-height: 58px;
  margin: 40px auto 0;
  padding: 14px 28px;
  border: 1px solid #cfd6df;
  color: #5c6775;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  font-size: 16px;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;

  &:hover {
    border-color: #18ba81;
    color: #18ba81;
  }
}

@media (max-width: 992px) {
  .featured-palette {
    padding: 54px 0 68px;
  }

  .palette-title {
    margin-bottom: 36px;
    font-size: 28px;
  }

  .palette-description {
    margin: -20px auto 36px;
  }

  .palette-tabs {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin-bottom: 34px;
  }

  .palette-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 550px) {
  .featured-palette {
    padding: 42px 0 54px;
  }

  .palette-title {
    font-size: 24px;
  }

  .palette-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    max-width: none;
    margin-bottom: 28px;
    border: 0;
  }

  .palette-tab {
    min-height: 64px;
    padding: 10px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #fff;
    color: #5d6774;
    font-size: 13px;
    line-height: 1.5;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: normal;
    word-break: break-word;

    &:first-child {
      border-top: 1px solid #e5e7eb;
    }

    &.active {
      background: #18ba81;
      border-color: #18ba81;
      color: #fff;
    }
  }

  .palette-grid {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }

  .palette-card {
    min-height: 128px;
  }

  .explore-colors {
    width: 100%;
    min-width: 0;
  }
}
</style>
