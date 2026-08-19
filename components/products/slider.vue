<template>
  <div class="slider categoryClass">
    <!-- Manual Slider -->
    <div class="manual-slider" v-if="!loading">
      <!-- Navigation Arrows -->
      <button
        class="slider-nav prev-btn"
        @click="slideNext"
        :disabled="!canScrollNext"
        v-if="showArrows"
      >
        <i class="fa-solid fa-chevron-left"></i>
      </button>

      <!-- Slider Container -->
      <div class="slider-container" ref="sliderContainer">
        <div
          class="slider-track"
          :style="{ transform: `translateX(${currentIndex * itemWidth}px)` }"
          ref="sliderTrack"
        >
          <div
            class="titleOnlyClass slider-slide"
            v-for="(item, index) in currentItems"
            :key="item.id || index"
            :style="{ width: itemWidth - 1 + 'px' }"
          >
            <div class="slider-link slider-item non-clickable">
              <div class="color-option">
                <input
                  type="radio"
                  :id="'color-' + item.id"
                  :value="item.id"
                  :checked="selectedColor === item.id"
                  class="color-radio"
                  @change="onColorSelect(item)"
                />
                <label
                  :for="'color-' + item.id"
                  class="color-label"
                  :style="
                    selectedColor === item.id
                      ? { borderColor: getColorBorderColor(item) }
                      : {}
                  "
                >
                  <span
                    class="color-circle"
                    :style="getColorStyle(item)"
                  ></span>
                </label>
                <span class="color-name mb-1">{{ item.color_name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Next Arrow -->
      <button
        class="slider-nav next-btn"
        @click="slidePrev"
        :disabled="!canScrollPrev"
        v-if="showArrows"
      >
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    </div>

    <!-- start to loading -->
    <div
      class="color-option position-relative d-flex justify-content-around flex-row"
      v-else-if="loading"
    >
      <div class="color-label" v-for="i in 6" :key="i" :class="'item-' + i">
        <Skeleton size="100%"></Skeleton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";

const props = defineProps({
  slider: {
    type: Array,
    required: true,
  },

  loading: {
    type: Boolean,
    default: false,
  },

  numVisible: {
    type: Number,
    default: 4,
  },

  numScroll: {
    type: Number,
    default: 2, // Changed default to 2 as requested
  },

  responsiveOptions: {
    type: Array,
    default: () => [],
  },

  selectedColor: {
    type: [String, Number],
    default: null,
  },

  // New props for pagination
  currentPage: {
    type: Number,
    default: 1,
  },

  totalPages: {
    type: Number,
    default: 1,
  },

  hasNextPage: {
    type: Boolean,
    default: false,
  },

  hasPrevPage: {
    type: Boolean,
    default: false,
  },

  totalItems: {
    type: Number,
    default: 0,
  },

  perPage: {
    type: Number,
    default: 20,
  },

  showArrows: {
    type: Boolean,
    default: true,
  },
});

const { getColorBorderColor, getColorPreviewStyle } = useColorPreviewStyle();

// Emits
const emit = defineEmits(["color-select", "next-page", "prev-page"]);

// Refs
const sliderContainer = ref(null);
const sliderTrack = ref(null);
const currentIndex = ref(0);
const itemWidth = ref(160); // Default item width
const screenWidth = ref(window.innerWidth);

// Computed properties
const currentItems = computed(() => props.slider || []);

const getColorStyle = (color) => {
  if (color?.image) {
    return {
      backgroundImage: `url(${color.image})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }

  const rawHex = color?.hexa_num?.toString().trim();

  if (rawHex && /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)) {
    const value = rawHex.startsWith("#") ? rawHex : `#${rawHex}`;

    return { backgroundColor: value };
  }

  return { backgroundColor: "#AFA99C" };
};

// Get current responsive config
const currentResponsiveConfig = computed(() => {
  if (!props.responsiveOptions || props.responsiveOptions.length === 0) {
    return { numVisible: props.numVisible, numScroll: props.numScroll };
  }

  // Sort breakpoints from smallest to largest
  const sortedOptions = [...props.responsiveOptions].sort((a, b) => {
    const breakpointA = parseInt(a.breakpoint.replace("px", ""));
    const breakpointB = parseInt(b.breakpoint.replace("px", ""));
    return breakpointA - breakpointB; // Ascending order
  });

  // Find the appropriate responsive config based on screen width
  // Start from smallest breakpoint and find the first one that matches
  for (const option of sortedOptions) {
    const breakpoint = parseInt(option.breakpoint.replace("px", ""));
    if (screenWidth.value <= breakpoint) {
      return {
        numVisible: option.numVisible || props.numVisible,
        numScroll: option.numScroll || props.numScroll,
      };
    }
  }

  // Return default if screen is larger than all breakpoints
  return { numVisible: props.numVisible, numScroll: props.numScroll };
});

const maxVisibleItems = computed(() => {
  if (sliderContainer.value) {
    const responsiveConfig = currentResponsiveConfig.value;
    return Math.min(
      responsiveConfig.numVisible,
      Math.floor(sliderContainer.value.offsetWidth / itemWidth.value),
    );
  }
  return currentResponsiveConfig.value.numVisible;
});

const maxIndex = computed(() => {
  const totalItems = currentItems.value.length;
  const visibleItems = maxVisibleItems.value;
  return Math.max(0, totalItems - visibleItems);
});

const isLastSlide = computed(() => {
  return currentIndex.value >= maxIndex.value;
});

const canScrollNext = computed(() => {
  return (
    currentIndex.value < maxIndex.value ||
    (props.hasNextPage && props.totalItems > props.perPage)
  );
});

const canScrollPrev = computed(() => {
  return (
    currentIndex.value > 0 ||
    (props.hasPrevPage && props.totalItems > props.perPage)
  );
});

// Methods
const calculateItemWidth = () => {
  if (sliderContainer.value) {
    const containerWidth = sliderContainer.value.offsetWidth;
    const responsiveConfig = currentResponsiveConfig.value;
    const numVisible = responsiveConfig.numVisible || 4;
    itemWidth.value = Math.floor(containerWidth / numVisible);
  }
};

const updateScreenWidth = () => {
  screenWidth.value = window.innerWidth;
  // Recalculate item width when screen size changes
  calculateItemWidth();
};

const slideNext = async () => {
  if (
    isLastSlide.value &&
    props.hasNextPage &&
    props.totalItems > props.perPage
  ) {
    // If we're at the last slide and there's a next page in pagination
    emit("next-page");
    currentIndex.value = 0; // Reset to beginning for new page
  } else if (currentIndex.value < maxIndex.value) {
    // Otherwise, scroll by numScroll items
    const responsiveConfig = currentResponsiveConfig.value;
    const scrollAmount = Math.min(
      responsiveConfig.numScroll,
      maxIndex.value - currentIndex.value,
    );
    currentIndex.value += scrollAmount;
  }
};

const slidePrev = async () => {
  if (
    currentIndex.value === 0 &&
    props.hasPrevPage &&
    props.totalItems > props.perPage
  ) {
    // If we're at the beginning and there's a previous page in pagination
    emit("prev-page");
    // Note: Parent should set currentIndex to the end of previous page
  } else if (currentIndex.value > 0) {
    // Otherwise, scroll back by numScroll items
    const responsiveConfig = currentResponsiveConfig.value;
    const scrollAmount = Math.min(
      responsiveConfig.numScroll,
      currentIndex.value,
    );
    currentIndex.value -= scrollAmount;
  }
};

const resetSlider = () => {
  currentIndex.value = 0;
};

// Function to handle color selection
const onColorSelect = (color) => {
  emit("color-select", color);
};

// Lifecycle hooks
onMounted(() => {
  nextTick(() => {
    calculateItemWidth();
    window.addEventListener("resize", updateScreenWidth);
  });
});

// Watch for changes in slider data
watch(
  () => props.slider,
  () => {
    resetSlider();
  },
  { deep: true },
);

// Watch for screen width changes to trigger responsive behavior
watch(screenWidth, () => {
  resetSlider();
});

// Watch for responsive options changes
watch(
  () => props.responsiveOptions,
  () => {
    calculateItemWidth();
    resetSlider();
  },
  { deep: true },
);

// Cleanup
onUnmounted(() => {
  window.removeEventListener("resize", updateScreenWidth);
});

// Expose methods for parent component
defineExpose({
  resetSlider,
  slideNext,
  slidePrev,
});
</script>

<style lang="scss" scoped>
// Manual Slider Styles
.manual-slider {
  position: relative;
  display: flex;
  align-items: center;
  overflow: hidden;
  margin-bottom: 20px;
}

.slider-container {
  flex: 1;
  overflow: hidden;
  border-radius: 12px;
  position: relative;
}

.slider-track {
  display: flex;
  transition: transform 0.3s ease-in-out;
  will-change: transform;
  direction: rtl;
  justify-content: flex-start;
}

.slider-slide {
  flex-shrink: 0;
  padding: 0 10px;
  box-sizing: border-box;
}

.slider-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.9);
  border: 2px solid var(--main, #007bff);
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  &:hover:not(:disabled) {
    background: var(--main, #007bff);
    color: white;
  }

  &:disabled {
    opacity: 0.5;
    cursor: no-drop;
    background: rgba(200, 200, 200, 0.5);
    border-color: #ccc;
  }

  i {
    font-size: 13px;
    color: var(--main, #007bff);
    transition: color 0.3s ease;
  }

  &:hover:not(:disabled) i {
    color: white;
  }
}

.prev-btn {
  left: 0px;
}

.next-btn {
  right: 0px;
}

// Responsive design for arrows
@media (max-width: 768px) {
  .slider-nav {
    width: 35px;
    height: 35px;

    i {
      font-size: 14px;
    }
  }
}

.non-clickable {
  width: 170px;
  height: 180px;
  border-radius: 0 !important;
  border: none;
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
}

.titleOnlyClass {
  .text {
    z-index: 1;
    margin-top: 20px;
    font-size: 15px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 150px;
    text-align: center;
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

// Color option styles
.color-option {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  text-align: center;

  .color-radio {
    position: absolute;
    opacity: 0;

    &:checked + .color-label {
      border-color: var(--main) !important;
    }
  }

  .color-label {
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
    border: 3px solid transparent;
    box-shadow: 0 0 3px rgba(6, 23, 148, 0.2392156863);
    border-radius: 8px;
    transition: all 0.3s ease;
    margin-bottom: 20px;

    // new style
    width: 85px;
    height: 85px;
    border-radius: 12px;
    overflow: hidden;
    -webkit-transform: rotateZ(-45deg);
    transform: rotateZ(-45deg);

    .color-circle {
      width: 100%;
      height: 100px;
      transition: all 0.3s ease;
      border-radius: 8px;
    }

    .color-name {
      font-size: 14px;
      color: #333;
    }

    .color-code {
      font-size: 12px;
      color: #777;
    }
  }
}

.color-code,
.color-name {
  font-size: 13px;
}
</style>
