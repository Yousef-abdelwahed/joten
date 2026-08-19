<template>
  <section class="color-trends">
    <div class="container color-trends__container">
      <header class="color-trends__header">
        <h1 class="color-trends__title">
          {{ $t("ColorTrends.title") }}
        </h1>
        <p class="color-trends__subtitle">
          {{ $t("ColorTrends.subtitle") }}
        </p>
      </header>

      <div v-if="loading" class="color-trends__loading" aria-busy="true">
        <div
          v-for="index in 3"
          :key="`trend-skeleton-${index}`"
          class="color-trends__skeleton"
        ></div>
      </div>

      <template v-else-if="hasTrends">
        <div
          class="color-trends__tabs"
          role="tablist"
          :aria-label="$t('ColorTrends.tabs_label')"
        >
          <button
            v-for="trend in trends"
            :key="trend.id"
            type="button"
            role="tab"
            class="color-trends__tab"
            :class="{ active: activeTrendId === trend.id }"
            :aria-selected="activeTrendId === trend.id"
            @click="setActiveTrend(trend.id)"
          >
            <span
              class="color-trends__tab-dot"
              :style="resolveColorStyle(trend.previewColor)"
            ></span>
            <span>{{ getTrendLabel(trend) }}</span>
          </button>
        </div>

        <div v-if="activeTrend?.rooms?.length" class="color-trends__gallery">
          <h2 class="color-trends__gallery-title">
            {{
              $t("ColorTrends.see_in_room", {
                color: activeTrend ? getTrendLabel(activeTrend) : "",
              })
            }}
          </h2>

          <div class="color-trends__carousel-wrap" dir="ltr">
            <Carousel
              :key="`${activeTrend.id}-${activeTrend.rooms.length}`"
              :value="activeTrend.rooms"
              :num-visible="carouselVisible"
              :num-scroll="1"
              :responsive-options="carouselResponsiveOptions"
              :circular="activeTrend.rooms.length > carouselVisible"
              class="color-trends__carousel"
            >
              <template #item="{ data }">
                <div class="color-trends__room" :style="getRoomStyle(data)">
                  <img
                    v-if="data.image"
                    :src="data.image"
                    :alt="data.alt || $t('ColorTrends.room_alt')"
                    class="color-trends__room-image"
                    loading="lazy"
                    @error="handleRoomImageError($event)"
                  />
                </div>
              </template>
            </Carousel>
          </div>
        </div>

        <div v-if="activeTrend" class="color-trends__detail">
          <div class="color-trends__cta">
            <div
              class="color-trends__cta-swatch"
              :style="resolveColorStyle(activeTrend.color)"
            ></div>

            <p class="color-trends__cta-text">
              {{ $t("ColorTrends.find_products") }}
            </p>

            <NuxtLink :to="productsLink" class="color-trends__go-btn">
              {{ $t("ColorTrends.go") }}
            </NuxtLink>
          </div>
          <article
            class="color-trends__card"
            :class="{ 'color-trends__card--light': cardContrast.isLight }"
            :style="[cardStyle, cardContrastStyle]"
          >
            <div class="color-trends__card-top">
              <div class="color-trends__card-name">
                <span>{{ getTrendLabel(activeTrend) }}</span>
                <font-awesome-icon
                  :icon="cardArrowIcon"
                  class="color-trends__card-arrow"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div class="color-trends__card-code">
              <small>{{ $t("ColorTrends.color_code") }}</small>
              <strong>{{ activeTrend.code }}</strong>
            </div>
          </article>
        </div>
      </template>

      <GlobalNoData
        v-else
        class="color-trends__empty"
        :noData_text="$t('ColorTrends.empty')"
      />
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const { locale, t } = useI18n({ useScope: "global" });

const props = defineProps({
  endpoint: {
    type: String,
    default: "",
  },
});

const {
  trends,
  activeTrendId,
  activeTrend,
  loading,
  setActiveTrend,
  resolveColorStyle,
  getContrastTokens,
  fetchColorTrends,
} = useColorTrendsData();

const isFavorite = ref(false);

const hasTrends = computed(() => trends.value.length > 0);

const cardStyle = computed(() =>
  activeTrend.value ? resolveColorStyle(activeTrend.value.color) : {},
);

const cardContrast = computed(() =>
  activeTrend.value
    ? getContrastTokens(activeTrend.value.color, activeTrend.value.previewColor)
    : getContrastTokens(),
);

const cardContrastStyle = computed(() => ({
  "--card-text": cardContrast.value.text,
  "--card-text-muted": cardContrast.value.textMuted,
  "--card-icon-bg": cardContrast.value.iconBg,
  "--card-icon-bg-hover": cardContrast.value.iconBgHover,
  "--card-text-shadow": cardContrast.value.textShadow,
  "--card-overlay": cardContrast.value.overlay,
}));

const cardArrowIcon = computed(() =>
  locale.value === "ar" ? ["fas", "arrow-left"] : ["fas", "arrow-right"],
);

const roomCount = computed(() => activeTrend.value?.rooms?.length || 0);

/** Cap visible slides to item count — avoids PrimeVue null itemsContainer crash. */
const carouselVisible = computed(() =>
  Math.max(1, Math.min(4, roomCount.value || 1)),
);

const carouselResponsiveOptions = computed(() => {
  const count = roomCount.value || 1;
  return [
    {
      breakpoint: "1200px",
      numVisible: Math.max(1, Math.min(3, count)),
      numScroll: 1,
    },
    {
      breakpoint: "992px",
      numVisible: Math.max(1, Math.min(2, count)),
      numScroll: 1,
    },
    {
      breakpoint: "640px",
      numVisible: 1,
      numScroll: 1,
    },
  ];
});

const productsLink = computed(() => {
  const basePath = activeTrend.value?.productPath || "/products";
  const productEndpointId = activeTrend.value?.productEndpointId;

  if (productEndpointId) {
    return withLocalePath(`${basePath}/${productEndpointId}`, locale.value);
  }

  return withLocalePath(basePath, locale.value);
});

watch(activeTrendId, () => {
  isFavorite.value = false;
});

const getRoomStyle = (room) => {
  if (room?.image) {
    return {
      backgroundImage: `url(${room.image})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }

  return resolveColorStyle(activeTrend.value?.previewColor);
};

const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value;
};

const handleRoomImageError = (event) => {
  event.target.style.display = "none";
};

const getTrendLabel = (trend) => {
  if (!trend) return "";

  return trend.name || (trend.nameKey ? t(trend.nameKey) : "");
};

if (props.endpoint) {
  await fetchColorTrends(props.endpoint);
}
</script>

<style lang="scss" scoped>
.color-trends {
  background: #fff;
  padding: 0 0 72px;
}

.color-trends__container {
  max-width: 1320px;
}

.color-trends__header {
  text-align: center;
  margin-bottom: 34px;
}

.color-trends__loading {
  display: grid;
  gap: 16px;
  margin-top: 12px;
}

.color-trends__skeleton {
  min-height: 72px;
  border-radius: 14px;
  background: linear-gradient(90deg, #f2f4f7 25%, #e4e7ec 50%, #f2f4f7 75%);
  background-size: 200% 100%;
  animation: color-trends-pulse 1.4s ease-in-out infinite;
}

.color-trends__empty {
  margin: 24px 0 8px;
  min-height: 220px;
}

@keyframes color-trends-pulse {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.color-trends__title {
  margin: 0 0 10px;
  color: #172033;
  font-size: clamp(30px, 4vw, 42px);
  font-weight: 800;
  line-height: 1.25;
}

.color-trends__subtitle {
  margin: 0 auto;
  max-width: 760px;
  color: #667085;
  font-size: 15px;
  line-height: 1.85;
}

.color-trends__tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin-bottom: 42px;
}

.color-trends__tab {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 22px;
  border: 0;
  border-radius: 999px;
  background: #f2f4f7;
  color: #344054;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;

  &.active {
    background: #172033;
    color: #fff;
    box-shadow: 0 10px 24px rgba(23, 32, 51, 0.18);
  }
}

.color-trends__tab-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
  flex-shrink: 0;
}

.color-trends__gallery {
  margin-bottom: 34px;
}

.color-trends__gallery-title {
  margin: 0 0 22px;
  color: #172033;
  font-size: clamp(22px, 2.8vw, 30px);
  font-weight: 800;
  line-height: 1.3;
}

.color-trends__carousel-wrap {
  position: relative;
}

.color-trends__room {
  padding: 0 8px;
  min-height: clamp(180px, 22vw, 260px);
  height: clamp(180px, 22vw, 260px);
  border-radius: 4px;
  overflow: hidden;
  // background: #d8d8d8;
}

.color-trends__room-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.color-trends__detail {
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  align-items: stretch;
}

.color-trends__card {
  position: relative;
  flex: 1 1 min(616px, 50%);
  width: min(616px, 50%);
  max-width: 616px;
  min-height: 360px;
  padding: 28px;
  border-radius: 0 28px 0 0;
  color: var(--card-text, #fff);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--card-overlay, transparent);
    pointer-events: none;
  }

  > * {
    position: relative;
    z-index: 1;
  }

  @media (max-width: 992px) {
    flex: 1 1 100%;
    width: 100%;
    max-width: 100%;
  }
}

.color-trends__card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.color-trends__card-name {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: clamp(16px, 3vw, 18px);
  font-weight: 500;
  line-height: 1.2;
  color: var(--card-text, #fff);
  text-shadow: var(--card-text-shadow, none);

  .color-trends__card-arrow {
    width: 18px;
    height: 18px;
    font-size: 18px;
    flex-shrink: 0;
    opacity: 0.9;
    color: var(--card-text, #fff);
  }
}

.color-trends__favorite {
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 50%;
  background: var(--card-icon-bg, rgba(255, 255, 255, 0.16));
  color: var(--card-text, #fff);
  cursor: pointer;
  transition: background-color 0.2s ease;

  &.active,
  &:hover {
    background: var(--card-icon-bg-hover, rgba(255, 255, 255, 0.28));
  }
}

.color-trends__card-code {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--card-text, #fff);
  text-shadow: var(--card-text-shadow, none);
 

  small {
    font-size: 14px;
    color: var(--card-text-muted, rgba(255, 255, 255, 0.88));
  }

  strong {
    font-size: clamp(16px, 4vw, 18px);
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.04em;
    color: var(--card-text, #fff);
  }
}

.color-trends__cta {
  flex: 1 1 260px;
  min-width: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 24px 16px;
  text-align: center;

  @media (max-width: 992px) {
    flex: 1 1 100%;
    min-width: 0;
  }
}

.color-trends__cta-swatch {
  width: clamp(120px, 16vw, 150px);
  height: clamp(120px, 16vw, 150px);
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 1px rgba(15, 17, 36, 0.08),
    0 12px 28px rgba(15, 17, 36, 0.08);
}

.color-trends__cta-text {
  margin: 0;
  max-width: 220px;
  color: #475467;
  font-size: 15px;
  line-height: 1.7;
  font-weight: 600;
}

.color-trends__go-btn {
  min-width: 132px;
  min-height: 48px;
  padding: 0 28px;
  border-radius: 10px;
  background: #4a9b8e;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;

  &:hover {
    background: #3f877b;
    color: #fff;
  }
}

:deep(.color-trends__carousel) {
  .p-carousel-indicators {
    margin-top: 18px;
  }

  .p-carousel-indicator button {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #c7cad1;
  }

  .p-carousel-indicator.p-highlight button {
    background: #172033;
  }

  .p-carousel-prev,
  .p-carousel-next {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.92);
    color: #172033;
    box-shadow: 0 8px 20px rgba(15, 17, 36, 0.08);
  }
}
</style>
