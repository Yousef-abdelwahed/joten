<template>
  <div class="catalog-viewer">
    <div class="catalog-viewer__stage">
      <button
        type="button"
        class="catalog-viewer__nav catalog-viewer__nav--prev"
        :disabled="currentPage <= 1 || isFlipping"
        :aria-label="$t('Catalogs.previous_page')"
        @click="flipPrevious"
      >
        <i class="fas fa-chevron-left"></i>
      </button>

      <div
        class="catalog-viewer__book-shell"
        :style="{ transform: `scale(${zoomScale})` }"
      >
        <ClientOnly>
          <div ref="bookRef" class="catalog-viewer__book"></div>

          <div
            :key="pagesSourceKey"
            ref="pagesSourceRef"
            class="catalog-viewer__pages-source"
            aria-hidden="true"
          >
            <div
              v-for="sheet in bookSheets"
              :key="sheet.key"
              class="catalog-viewer__flip-page"
              data-density="soft"
            >
              <ColorsCatalogPageSheet
                :page="sheet.page"
                :side="sheet.side"
                :color-label-fn="colorLabel"
              />
            </div>
          </div>

          <template #fallback>
            <div class="catalog-viewer__book-fallback">
              <ColorsCatalogPageSheet
                v-if="pages[0]"
                :page="pages[0]"
                side="left"
                :color-label-fn="colorLabel"
              />
              <ColorsCatalogPageSheet
                v-if="pages[0]"
                :page="pages[0]"
                side="right"
                :color-label-fn="colorLabel"
              />
            </div>
          </template>
        </ClientOnly>
      </div>

      <button
        type="button"
        class="catalog-viewer__nav catalog-viewer__nav--next"
        :disabled="currentPage >= totalPages || isFlipping"
        :aria-label="$t('Catalogs.next_page')"
        @click="flipNext"
      >
        <i class="fas fa-chevron-right"></i>
      </button>
    </div>

    <div class="catalog-viewer__toolbar">
      <span class="catalog-viewer__zoom-label">{{ zoom }}%</span>

      <div class="catalog-viewer__toolbar-group">
        <button
          type="button"
          class="catalog-viewer__tool-btn"
          aria-hidden="true"
        >
          <i class="fas fa-ellipsis-h"></i>
        </button>
        <button
          type="button"
          class="catalog-viewer__tool-btn"
          aria-hidden="true"
        >
          <i class="fas fa-search"></i>
        </button>
        <button
          type="button"
          class="catalog-viewer__tool-btn"
          :aria-label="$t('Catalogs.zoom_out')"
          @click="$emit('zoom-out')"
        >
          <i class="fas fa-minus"></i>
        </button>
        <input
          class="catalog-viewer__zoom-range"
          type="range"
          min="70"
          max="130"
          step="5"
          :value="zoom"
          @input="$emit('update:zoom', Number($event.target.value))"
        />
        <button
          type="button"
          class="catalog-viewer__tool-btn"
          :aria-label="$t('Catalogs.zoom_in')"
          @click="$emit('zoom-in')"
        >
          <i class="fas fa-plus"></i>
        </button>
        <span class="catalog-viewer__page-indicator"
          >{{ currentPage }} / {{ totalPages }}</span
        >
        <button
          type="button"
          class="catalog-viewer__tool-btn"
          :aria-label="$t('Catalogs.first_page')"
          @click="goToSpread(1)"
        >
          <i class="fas fa-home"></i>
        </button>
      </div>
    </div>

    <div class="catalog-viewer__thumbs">
      <button
        v-for="thumb in thumbnails"
        :key="thumb.id"
        type="button"
        class="catalog-viewer__thumb"
        :class="{ active: thumb.id === currentPage }"
        @click="goToSpread(thumb.id)"
      >
        <span :style="{ background: thumb.thumbnailColor }"></span>
        <small>{{ thumb.id }}</small>
      </button>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
const props = defineProps({
  pages: {
    type: Array,
    default: () => [],
  },
  currentPage: {
    type: Number,
    required: true,
  },
  totalPages: {
    type: Number,
    required: true,
  },
  zoom: {
    type: Number,
    default: 100,
  },
  thumbnails: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  "update:currentPage",
  "select-page",
  "zoom-in",
  "zoom-out",
  "update:zoom",
]);

const { t } = useI18n({ useScope: "global" });

const bookRef = ref(null);
const pagesSourceRef = ref(null);
const pageFlipInstance = ref(null);
const pagesSourceKey = ref(0);
const isFlipping = ref(false);
const isReady = ref(false);

const zoomScale = computed(() => props.zoom / 100);

const bookSheets = computed(() =>
  props.pages.flatMap((page) => [
    { key: `${page.id}-left`, page, side: "left" },
    { key: `${page.id}-right`, page, side: "right" },
  ]),
);

const colorLabel = (number) => t("Catalogs.color_label", { number });

const spreadFromFlipIndex = (index) => Math.floor(index / 2) + 1;

const flipIndexFromSpread = (spread) => Math.max(0, (spread - 1) * 2);

const destroyFlipbook = () => {
  const hadInstance = Boolean(pageFlipInstance.value);

  if (pageFlipInstance.value) {
    pageFlipInstance.value.destroy();
    pageFlipInstance.value = null;
  }

  isReady.value = false;

  if (hadInstance) {
    pagesSourceKey.value += 1;
  }
};

const initFlipbook = async () => {
  if (!import.meta.client || !bookRef.value) {
    return;
  }

  destroyFlipbook();

  await nextTick();

  if (!pagesSourceRef.value) {
    return;
  }

  const pageNodes = pagesSourceRef.value.querySelectorAll(
    ".catalog-viewer__flip-page",
  );
  if (!pageNodes.length) {
    return;
  }

  const { PageFlip } = await import("page-flip");

  const flipbook = new PageFlip(bookRef.value, {
    width: 460,
    height: 430,
    size: "stretch",
    minWidth: 260,
    maxWidth: 520,
    minHeight: 320,
    maxHeight: 520,
    usePortrait: false,
    drawShadow: true,
    maxShadowOpacity: 0.55,
    flippingTime: 780,
    showCover: false,
    mobileScrollSupport: true,
    useMouseEvents: true,
    swipeDistance: 30,
    showPageCorners: true,
  });

  flipbook.loadFromHTML(pageNodes);

  flipbook.on("changeState", (state) => {
    isFlipping.value = state === "flipping";
  });

  flipbook.on("flip", (event) => {
    const spread = spreadFromFlipIndex(event.data);
    emit("update:currentPage", spread);
    emit("select-page", spread);
  });

  pageFlipInstance.value = flipbook;
  isReady.value = true;

  const targetIndex = flipIndexFromSpread(props.currentPage);
  if (targetIndex > 0) {
    flipbook.turnToPage(targetIndex);
  }
};

const flipNext = () => {
  pageFlipInstance.value?.flipNext();
};

const flipPrevious = () => {
  pageFlipInstance.value?.flipPrev();
};

const goToSpread = (spread) => {
  if (!pageFlipInstance.value) {
    emit("update:currentPage", spread);
    emit("select-page", spread);
    return;
  }

  pageFlipInstance.value.turnToPage(flipIndexFromSpread(spread));
};

watch(
  () => props.pages,
  async () => {
    await nextTick();
    initFlipbook();
  },
  { deep: true },
);

watch(
  () => props.currentPage,
  (spread) => {
    if (!pageFlipInstance.value || !isReady.value || isFlipping.value) {
      return;
    }

    const currentIndex = pageFlipInstance.value.getCurrentPageIndex();
    const targetIndex = flipIndexFromSpread(spread);

    if (currentIndex !== targetIndex) {
      pageFlipInstance.value.turnToPage(targetIndex);
    }
  },
);

onMounted(() => {
  initFlipbook();
});

onBeforeUnmount(() => {
  destroyFlipbook();
});
</script>

<style lang="scss" scoped>
.catalog-viewer {
  background: #1f2430;
  padding: 28px 24px 24px;
  border-radius: 0;
}

.catalog-viewer__stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 520px;
  padding: 0 56px;
}

.catalog-viewer__book-shell {
  width: min(100%, 980px);
  min-height: 430px;
  transform-origin: center center;
  transition: transform 0.2s ease;
}

.catalog-viewer__book {
  width: 100%;
  min-height: 430px;
}

.catalog-viewer__book-fallback {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: 430px;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.28);
}

.catalog-viewer__pages-source {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.catalog-viewer__flip-page {
  width: 460px;
  height: 430px;
  background: #fff;
}

.catalog-viewer__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.catalog-viewer__nav--prev {
  inset-inline-start: 0;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.catalog-viewer__nav--next {
  inset-inline-end: 0;
  background: #1d6cff;
  color: #fff;
  box-shadow: 0 8px 20px rgba(29, 108, 255, 0.35);
}

.catalog-viewer__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 18px;
  padding: 12px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
}

.catalog-viewer__zoom-label {
  min-width: 48px;
  font-size: 14px;
  font-weight: 600;
}

.catalog-viewer__toolbar-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.catalog-viewer__tool-btn {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}

.catalog-viewer__zoom-range {
  width: 120px;
  accent-color: #1d6cff;
}

.catalog-viewer__page-indicator {
  min-width: 64px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  text-align: center;
  font-size: 13px;
}

.catalog-viewer__thumbs {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 18px;
  margin-top: 22px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.catalog-viewer__thumb {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  span {
    width: 72px;
    height: 92px;
    border-radius: 4px;
    border: 2px solid transparent;
    transition: border-color 0.2s ease;
  }

  small {
    color: #d0d5dd;
    font-size: 12px;
  }

  &.active span {
    border-color: #1d6cff;
    box-shadow: 0 0 0 1px #1d6cff;
  }
}

:deep(.stf__wrapper) {
  margin: 0 auto;
}

:deep(.stf__block) {
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.28);
}
</style>
