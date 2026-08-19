<template>
  <div class="pdf-flip-viewer">
    <div v-if="loading" class="pdf-flip-viewer__state">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <span>{{ $t("Catalogs.loading_pdf") }}</span>
    </div>

    <div v-else-if="errorMessage" class="pdf-flip-viewer__state pdf-flip-viewer__state--error">
      <i class="fa-solid fa-triangle-exclamation"></i>
      <span>{{ errorMessage }}</span>
      <a
        v-if="src"
        :href="src"
        class="pdf-flip-viewer__fallback-link"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ $t("Catalogs.open_pdf") }}
      </a>
    </div>

    <template v-else>
      <div class="pdf-flip-viewer__stage">
        <button
          type="button"
          class="pdf-flip-viewer__nav pdf-flip-viewer__nav--prev"
          :disabled="currentPageIndex <= 0 || isFlipping"
          :aria-label="$t('Catalogs.previous_page')"
          @click="flipPrevious"
        >
          <i class="fas fa-chevron-left"></i>
        </button>

        <div
          class="pdf-flip-viewer__book-shell"
          :style="{ transform: `scale(${zoomScale})` }"
        >
          <div ref="bookRef" class="pdf-flip-viewer__book"></div>
        </div>

        <button
          type="button"
          class="pdf-flip-viewer__nav pdf-flip-viewer__nav--next"
          :disabled="currentPageIndex >= pageImages.length - 1 || isFlipping"
          :aria-label="$t('Catalogs.next_page')"
          @click="flipNext"
        >
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>

      <div class="pdf-flip-viewer__toolbar">
        <span class="pdf-flip-viewer__zoom-label">{{ zoom }}%</span>

        <div class="pdf-flip-viewer__toolbar-group">
          <button
            type="button"
            class="pdf-flip-viewer__tool-btn"
            :aria-label="$t('Catalogs.zoom_out')"
            @click="emit('zoom-out')"
          >
            <i class="fas fa-minus"></i>
          </button>
          <input
            class="pdf-flip-viewer__zoom-range"
            type="range"
            min="70"
            max="130"
            step="5"
            :value="zoom"
            @input="emit('update:zoom', Number($event.target.value))"
          />
          <button
            type="button"
            class="pdf-flip-viewer__tool-btn"
            :aria-label="$t('Catalogs.zoom_in')"
            @click="emit('zoom-in')"
          >
            <i class="fas fa-plus"></i>
          </button>
          <span class="pdf-flip-viewer__page-indicator">
            {{ displayPage }} / {{ pageImages.length }}
          </span>
        </div>
      </div>

      <div v-if="thumbnails.length" class="pdf-flip-viewer__thumbs">
        <button
          v-for="(thumb, index) in thumbnails"
          :key="`thumb-${index}`"
          type="button"
          class="pdf-flip-viewer__thumb"
          :class="{ active: index === currentPageIndex }"
          @click="goToPage(index)"
        >
          <img :src="thumb" :alt="title ? `${title} - ${index + 1}` : `Page ${index + 1}`" />
          <small>{{ index + 1 }}</small>
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    default: "",
  },
  zoom: {
    type: Number,
    default: 100,
  },
});

const emit = defineEmits(["zoom-in", "zoom-out", "update:zoom", "ready", "error"]);

const { t } = useI18n({ useScope: "global" });

const bookRef = ref(null);
const pageFlipInstance = ref(null);
const pageImages = ref([]);
const thumbnails = ref([]);
const loading = ref(true);
const errorMessage = ref("");
const isFlipping = ref(false);
const currentPageIndex = ref(0);

const zoomScale = computed(() => props.zoom / 100);
const displayPage = computed(() =>
  pageImages.value.length ? currentPageIndex.value + 1 : 0,
);

const destroyFlipbook = () => {
  if (pageFlipInstance.value) {
    pageFlipInstance.value.destroy();
    pageFlipInstance.value = null;
  }
};

const renderPdfPages = async (pdfUrl) => {
  const pdfjs = await import("pdfjs-dist/build/pdf.mjs");

  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  let data;
  try {
    const response = await fetch(pdfUrl, { mode: "cors" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    data = await response.arrayBuffer();
  } catch {
    // Fallback: let pdf.js fetch the URL directly
    data = undefined;
  }

  const loadingTask = pdfjs.getDocument(
    data ? { data } : { url: pdfUrl, withCredentials: false },
  );
  const pdf = await loadingTask.promise;
  const images = [];
  const thumbs = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1.35 });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport,
      canvas,
    }).promise;

    images.push(canvas.toDataURL("image/jpeg", 0.88));

    const thumbViewport = page.getViewport({ scale: 0.28 });
    const thumbCanvas = document.createElement("canvas");
    const thumbContext = thumbCanvas.getContext("2d");
    thumbCanvas.width = thumbViewport.width;
    thumbCanvas.height = thumbViewport.height;

    await page.render({
      canvasContext: thumbContext,
      viewport: thumbViewport,
      canvas: thumbCanvas,
    }).promise;

    thumbs.push(thumbCanvas.toDataURL("image/jpeg", 0.7));
  }

  return { images, thumbs };
};

const initFlipbook = async (images) => {
  await nextTick();
  if (!bookRef.value || !images.length) return;

  destroyFlipbook();

  const { PageFlip } = await import("page-flip");
  const flipbook = new PageFlip(bookRef.value, {
    width: 480,
    height: 640,
    size: "stretch",
    minWidth: 280,
    maxWidth: 560,
    minHeight: 360,
    maxHeight: 720,
    usePortrait: true,
    drawShadow: true,
    maxShadowOpacity: 0.5,
    flippingTime: 780,
    showCover: true,
    mobileScrollSupport: true,
    useMouseEvents: true,
    swipeDistance: 30,
    showPageCorners: true,
  });

  flipbook.loadFromImages(images);

  flipbook.on("changeState", (state) => {
    isFlipping.value = state === "flipping";
  });

  flipbook.on("flip", (event) => {
    currentPageIndex.value = event.data;
  });

  pageFlipInstance.value = flipbook;
  currentPageIndex.value = flipbook.getCurrentPageIndex();
};

const loadPdf = async () => {
  if (!import.meta.client || !props.src) {
    loading.value = false;
    errorMessage.value = t("Catalogs.pdf_unavailable");
    return;
  }

  loading.value = true;
  errorMessage.value = "";
  destroyFlipbook();
  pageImages.value = [];
  thumbnails.value = [];
  currentPageIndex.value = 0;

  try {
    const { images, thumbs } = await renderPdfPages(props.src);
    if (!images.length) {
      throw new Error("empty-pdf");
    }

    pageImages.value = images;
    thumbnails.value = thumbs.slice(0, 12);
    loading.value = false;

    await initFlipbook(images);
    emit("ready", { pages: images.length });
  } catch (error) {
    console.error("PDF flip viewer failed:", error);
    loading.value = false;
    errorMessage.value = t("Catalogs.pdf_load_error");
    emit("error", error);
  }
};

const flipNext = () => {
  pageFlipInstance.value?.flipNext();
};

const flipPrevious = () => {
  pageFlipInstance.value?.flipPrev();
};

const goToPage = (index) => {
  if (!pageFlipInstance.value) return;
  pageFlipInstance.value.turnToPage(index);
  currentPageIndex.value = index;
};

watch(
  () => props.src,
  () => {
    loadPdf();
  },
);

onMounted(() => {
  loadPdf();
});

onBeforeUnmount(() => {
  destroyFlipbook();
});
</script>

<style lang="scss" scoped>
.pdf-flip-viewer {
  background: #1f2430;
  padding: 28px 24px 24px;
  border-radius: 14px;
}

.pdf-flip-viewer__state {
  min-height: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #fff;
  text-align: center;

  i {
    font-size: 28px;
  }

  &--error {
    color: #ffd7d7;
  }
}

.pdf-flip-viewer__fallback-link {
  margin-top: 8px;
  color: #8eb6ff;
  text-decoration: underline;
}

.pdf-flip-viewer__stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 560px;
  padding: 0 56px;
}

.pdf-flip-viewer__book-shell {
  width: min(100%, 980px);
  min-height: 520px;
  transform-origin: center center;
  transition: transform 0.2s ease;
}

.pdf-flip-viewer__book {
  width: 100%;
  min-height: 520px;
}

.pdf-flip-viewer__nav {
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

.pdf-flip-viewer__nav--prev {
  inset-inline-start: 0;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.pdf-flip-viewer__nav--next {
  inset-inline-end: 0;
  background: #1d6cff;
  color: #fff;
  box-shadow: 0 8px 20px rgba(29, 108, 255, 0.35);
}

.pdf-flip-viewer__toolbar {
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

.pdf-flip-viewer__zoom-label {
  min-width: 48px;
  font-size: 14px;
  font-weight: 600;
}

.pdf-flip-viewer__toolbar-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.pdf-flip-viewer__tool-btn {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}

.pdf-flip-viewer__zoom-range {
  width: 120px;
  accent-color: #1d6cff;
}

.pdf-flip-viewer__page-indicator {
  min-width: 64px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  text-align: center;
  font-size: 13px;
}

.pdf-flip-viewer__thumbs {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 14px;
  margin-top: 22px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.pdf-flip-viewer__thumb {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  img {
    width: 72px;
    height: 92px;
    object-fit: cover;
    border-radius: 4px;
    border: 2px solid transparent;
    background: #fff;
  }

  small {
    color: #d0d5dd;
    font-size: 12px;
  }

  &.active img {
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

:deep(.stf__item) {
  background: #fff;
}

@media (max-width: 768px) {
  .pdf-flip-viewer__stage {
    min-height: 420px;
    padding: 0 44px;
  }
}
</style>
