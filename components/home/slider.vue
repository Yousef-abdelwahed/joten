<template>
  <section>
    <div class="slider categoryClass container" dir="ltr">
      <!-- start to slider -->
      <Carousel
        :key="`carousel-${slider?.length || 0}-${currentNumVisible}`"
        :value="slider"
        :numVisible="safeNumVisible"
        :numScroll="safeNumScroll"
        :responsiveOptions="safeResponsiveOptions"
        :autoplayInterval="5000"
        :transitionInterval="3000"
        class="dir-slider"
        v-if="!loading && shouldUseCarousel"
      >
        <template #item="slotProps">
          <div
            class="titleOnlyClass aos-init aos-animate"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            <!-- With routing enabled -->
            <nuxtLink
              v-if="!disableRouting"
              :to="getItemPath(slotProps.data.id)"
              class="slider-link slider-item"
            >
              <img
                :src="slotProps.data.image"
                @error="handleImageError($event)"
                loading="lazy"
                :alt="slotProps.data.name || 'Category'"
                class="slider-img"
              />
            </nuxtLink>

            <!-- Without routing (static display) -->
            <div v-else class="slider-link slider-item non-clickable">
              <img
                :src="slotProps.data.image"
                @error="handleImageError($event)"
                loading="lazy"
                :alt="slotProps.data.name || 'Category'"
                class="slider-img"
              />
            </div>

            <div class="text">{{ slotProps.data.name }}</div>
          </div>
        </template>
      </Carousel>

      <div class="static-slider-list" v-else-if="!loading && slider?.length">
        <div
          class="titleOnlyClass aos-init aos-animate"
          v-for="item in slider"
          :key="item.id"
          data-aos="fade-up"
          data-aos-delay="200"
        >
          <nuxtLink
            v-if="!disableRouting"
            :to="getItemPath(item.id)"
            class="slider-link slider-item"
          >
            <img
              :src="item.image"
              @error="handleImageError($event)"
              loading="lazy"
              :alt="item.name || 'Category'"
              class="slider-img"
            />
          </nuxtLink>

          <div v-else class="slider-link slider-item non-clickable">
            <img
              :src="item.image"
              @error="handleImageError($event)"
              loading="lazy"
              :alt="item.name || 'Category'"
              class="slider-img"
            />
          </div>

          <div class="text">{{ item.name }}</div>
        </div>
      </div>

      <!-- start to loading -->
      <div
        class="position-relative d-flex justify-content-around"
        v-else-if="loading"
      >
        <div
          class="category_item slider-link"
          v-for="i in 6"
          :key="i"
          :class="'item-' + i"
        >
          <Skeleton shape="circle" size="100%"></Skeleton>
        </div>
      </div>

      <!-- if no order show this  -->
      <GlobalNoData
        additionalClasses="my-custom-class-no-data"
        :noData_text="noDataText"
        v-if="!loading && !slider?.length"
      />
    </div>
  </section>
</template>

  <script setup>
import { useI18n } from "vue-i18n";
const props = defineProps({
  slider: {
    type: Array,
    default: () => [],
  },

  loading: {
    type: Boolean,
    default: false,
  },

  numVisible: {
    type: Number,
    default: 1,
  },

  numScroll: {
    type: Number,
    default: 1,
  },

  responsiveOptions: {
    type: Array,
    default: () => [],
  },

  noDataText: {
    type: String,
  },

  // Routing control props
  disableRouting: {
    type: Boolean,
    default: false,
  },

  routePattern: {
    type: String,
    default: "/category/",
  },
});

// Emits
const emit = defineEmits(["item-click"]);

const { locale } = useI18n();

const getItemPath = (id) =>
  withLocalePath(`${props.routePattern}${id}`, locale.value);

const defaultImage = "/images/defaultCategory.png"; // غيرها بمسار الصورة الافتراضية
const screenWidth = ref(0);

const sortedResponsiveOptions = computed(() =>
  [...props.responsiveOptions].sort((a, b) => {
    const breakpointA = parseInt(a.breakpoint, 10);
    const breakpointB = parseInt(b.breakpoint, 10);

    return breakpointA - breakpointB;
  }),
);

const activeResponsiveOption = computed(() => {
  if (!screenWidth.value) return null;

  return (
    sortedResponsiveOptions.value.find((option) => {
      const breakpoint = parseInt(option.breakpoint, 10);

      return screenWidth.value <= breakpoint;
    }) || null
  );
});

const currentNumVisible = computed(
  () => activeResponsiveOption.value?.numVisible || props.numVisible,
);
const currentNumScroll = computed(
  () => activeResponsiveOption.value?.numScroll || props.numScroll,
);
const sliderCount = computed(() => props.slider?.length || 0);
/** Never ask Carousel for more visible items than exist (PrimeVue null itemsContainer crash). */
const safeNumVisible = computed(() =>
  Math.max(1, Math.min(currentNumVisible.value, sliderCount.value || 1)),
);
const safeNumScroll = computed(() =>
  Math.max(1, Math.min(currentNumScroll.value, safeNumVisible.value)),
);
const safeResponsiveOptions = computed(() =>
  (props.responsiveOptions || []).map((option) => ({
    ...option,
    numVisible: Math.max(
      1,
      Math.min(option.numVisible || 1, sliderCount.value || 1),
    ),
    numScroll: Math.max(
      1,
      Math.min(
        option.numScroll || 1,
        Math.min(option.numVisible || 1, sliderCount.value || 1),
      ),
    ),
  })),
);
const shouldUseCarousel = computed(
  () => sliderCount.value > safeNumVisible.value,
);

const updateScreenWidth = () => {
  if (typeof window === "undefined") return;

  screenWidth.value = window.innerWidth;
};

onMounted(() => {
  updateScreenWidth();
  window.addEventListener("resize", updateScreenWidth);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateScreenWidth);
});

function handleImageError(event) {
  event.target.src = defaultImage;
}
</script>

<style lang="scss">
.non-clickable {
  width: 130px;
  height: 130px;
  // border-radius: 0 !important;
  // border: none;
}
.my-custom-class-no-data {
  margin-top: -70px;
}
.slider-item {
  position: relative;
  font-family: "main_font" !important;

  .slider_text {
    position: absolute;
    top: 0;
    left: 0;
    background: rgba(0, 0, 0, 30%);
    width: 100%;
    height: 100%;
    color: #fff;
    gap: 15px;
    display: flex;
    flex-direction: column;
    text-align: center;
    justify-content: center;
    align-items: center;
  }

  .slider-img {
    display: block;
  }
  .title-banner {
    font-size: 25px;
    font-weight: bold;
    color: var(--wh);
    margin-bottom: 0;
  }
  .desc-banner {
    font-size: 16px;
    font-weight: 400;
    color: var(--wh);
  }

  .custom-btn {
    @media (max-width: 768px) {
      min-width: auto;
    }
  }
}

.titleOnlyClass {
  align-items: center;
  display: flex;
  flex-direction: column;

  .text {
    color: #221c4d;
    z-index: 1;
    margin-top: 20px;
    font-size: 15px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 150px;
    text-align: center;
    font-weight: bold;
    html[lang="en"] & {
      direction: ltr;
    }
    html[lang="ar"] & {
      direction: rtl;
    }
    @media (max-width: 550px) {
      width: 100px;
    }
  }
}

.slider-text {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  flex: 1;
  padding: 0 5px 15px;
}

.title-slider {
  font-size: 16px;
  font-weight: 400;
  margin-bottom: 15px;
  @media (max-width: 550px) {
    font-size: 14px;
  }
}

.p-carousel-container {
  margin-bottom: 40px;
}

.static-slider-list {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 28px;
  flex-wrap: wrap;
  margin-bottom: 40px;
}

.dir-slider {
  .p-carousel-indicators {
    margin-top: 24px;
    gap: 8px;
  }

  .p-carousel-indicator {
    margin: 0;

    button {
      width: 9px;
      height: 9px;
      border: 0;
      border-radius: 999px;
      background: #d5dce7;
      transition:
        width 0.2s ease,
        background-color 0.2s ease;
    }

    &.p-highlight button {
      width: 26px;
      background: #1685ff;
    }
  }
}
</style>
