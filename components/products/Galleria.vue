<template>
  <div class="product-galleria-root">
    <!-- SSR + navigation-safe primary image (always in HTML) -->
    <div v-if="showStaticHero" class="parent_image product-galleria-hero">
      <img
        class="galleria_img"
        :src="primaryImageSrc"
        :alt="imageAlt"
        width="640"
        height="480"
        loading="eager"
        decoding="async"
        fetchpriority="high"
        @error="onImageError"
      />
    </div>

    <ClientOnly>
      <div v-if="loading || !isMounted" class="product-galleria-skeleton">
        <Skeleton height="300px" class="product-img"></Skeleton>
        <div class="thumbnail_parent">
          <Skeleton
            v-for="i in 4"
            :key="i"
            class="thumbnail_skelton"
            :class="`thumbnail_skelton_${i}`"
          ></Skeleton>
        </div>
      </div>

      <div
        v-else-if="showInteractiveGalleria"
        class="dir product-galleria-interactive"
      >
        <Galleria
          :key="galleriaKey"
          v-model:activeIndex="activeIndex"
          :value="safeImages"
          :responsiveOptions="responsiveOptions"
          :numVisible="numVisible"
          :circular="safeImages.length > 1"
          :autoPlay="false"
          :showThumbnails="safeImages.length > 1"
          :showItemNavigators="safeImages.length > 1"
          :transitionInterval="3000"
        >
          <template #item="slotProps">
            <div class="parent_image" v-if="slotProps.item?.image">
              <img
                loading="lazy"
                class="galleria_img"
                :src="slotProps.item.image"
                :alt="imageAlt"
                style="width: 100%; display: block"
                width="640"
                height="480"
                @error="onImageError"
              />
              <img
                v-if="newImage"
                :src="newImage"
                :alt="imageAlt"
                class="fancyImg test-preview"
                width="120"
                height="120"
                loading="lazy"
                @error="onImageError"
              />
            </div>
          </template>
          <template #thumbnail="slotProps">
            <img
              v-if="slotProps.item?.image"
              loading="lazy"
              class="thumbnail_image"
              :src="slotProps.item.image"
              :alt="thumbnailAlt"
              style="display: block"
              width="160"
              height="100"
              @error="onImageError"
            />
          </template>
        </Galleria>
      </div>

      <GlobalNoData
        v-else-if="!loading && !primaryImageSrc"
        class="galleria-no-data"
        :noData_text="$t('NoData.no_Gallery')"
      />
    </ClientOnly>
  </div>
</template>

<script setup>
const DEFAULT_IMAGE = "/images/defaultCategory.png";

const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  images: {
    type: [Array, Object],
    default: () => [],
  },
  newImage: {
    type: String,
    default: "",
  },
  productName: {
    type: String,
    default: "",
  },
});

const isMounted = ref(false);
const renderGalleria = ref(false);
const isLeaving = ref(false);
const activeIndex = ref(0);

const safeImages = computed(() => {
  if (!Array.isArray(props.images)) return [];
  return props.images.filter((item) => item?.image);
});

const imageCount = computed(() => safeImages.value.length);

const primaryImageSrc = computed(() => {
  return props.newImage || safeImages.value[0]?.image || DEFAULT_IMAGE;
});

const showInteractiveGalleria = computed(
  () =>
    isMounted.value &&
    renderGalleria.value &&
    !isLeaving.value &&
    !props.loading &&
    imageCount.value > 0,
);

/** Keep a real <img> for SSR and while Galleria is off / tearing down on leave. */
const showStaticHero = computed(() => !showInteractiveGalleria.value);

const numVisible = computed(() =>
  Math.max(1, Math.min(4, imageCount.value || 1)),
);

/** Cap responsive numVisible so PrimeVue never exceeds item count. */
const responsiveOptions = computed(() => {
  const count = imageCount.value || 1;
  return [
    { breakpoint: "991px", numVisible: Math.max(1, Math.min(4, count)) },
    { breakpoint: "767px", numVisible: Math.max(1, Math.min(3, count)) },
    { breakpoint: "575px", numVisible: Math.max(1, Math.min(2, count)) },
  ];
});

const galleriaKey = computed(
  () =>
    `${imageCount.value}:${safeImages.value
      .map((item) => item?.image || item?.id || "")
      .join("|")}`,
);

const imageAlt = computed(() => props.productName || "Product image");
const thumbnailAlt = computed(() =>
  props.productName ? `${props.productName} thumbnail` : "Product thumbnail",
);

const onImageError = (event) => {
  const el = event?.target;
  if (!el || el.dataset?.fallbackApplied === "1") return;
  el.dataset.fallbackApplied = "1";
  el.src = DEFAULT_IMAGE;
};

const enableGalleria = async () => {
  if (
    !isMounted.value ||
    isLeaving.value ||
    props.loading ||
    imageCount.value < 1
  ) {
    renderGalleria.value = false;
    return;
  }
  await nextTick();
  if (
    !isMounted.value ||
    isLeaving.value ||
    props.loading ||
    imageCount.value < 1
  ) {
    renderGalleria.value = false;
    return;
  }
  renderGalleria.value = true;
};

const disableGalleria = () => {
  renderGalleria.value = false;
};

watch(
  imageCount,
  (count) => {
    if (activeIndex.value >= count) {
      activeIndex.value = 0;
    }
  },
  { immediate: true },
);

watch(
  () => [props.loading, imageCount.value, isMounted.value, isLeaving.value],
  ([loading, count, mounted, leaving]) => {
    if (!mounted || leaving || loading || count < 1) {
      disableGalleria();
      return;
    }
    enableGalleria();
  },
);

onMounted(async () => {
  isMounted.value = true;
  await enableGalleria();
});

/**
 * Tear down PrimeVue Galleria before the route changes to avoid
 * null `.style` crashes — but keep the static SSR hero visible so
 * images never flash as broken during navigation.
 */
onBeforeRouteLeave(() => {
  isLeaving.value = true;
  disableGalleria();
});

onBeforeUnmount(() => {
  isLeaving.value = true;
  disableGalleria();
  isMounted.value = false;
});
</script>

<style lang="scss" scoped>
.product-galleria-root {
  position: relative;
  width: 100%;
}

.parent_image {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 10px;
  border: 1px solid rgba(199, 203, 203, 0.8);
  border-radius: 8px;
}

.fancyImg,
.test-preview {
  position: absolute;
  inset-inline-end: 16px;
  bottom: 16px;
  width: 120px;
  height: 120px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid rgba(199, 203, 203, 0.8);
  background: #fff;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
}

.product-img {
  width: 100%;
  height: 204px !important;
  object-fit: cover;
  border-radius: 10px;
}

.galleria_img {
  width: 100%;
  display: block;
  object-fit: cover;
}

.thumbnail_parent {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 20px;
  .thumbnail_skelton {
    width: 85px !important;
    height: 85px !important;
    border-radius: 10px;
  }
  @media (max-width: 790px) {
    .thumbnail_skelton_4 {
      display: none !important;
    }

    .thumbnail_skelton {
      width: 70px !important;
      height: 70px !important;
    }
  }
}
</style>
