<template>
  <section class="payment-slider-section">
    <div v-if="loading" class="payment-slider skeleton-wrapper">
      <div class="skeleton skeleton-img"></div>
    </div>

    <div
      v-else-if="slides.length"
      class="payment-slider aos-init aos-animate"
      data-aos="zoom-in"
      data-aos-delay="200"
      @mouseenter="stopAutoSlide"
      @mouseleave="startAutoSlide"
    >
      <div class="payment-slider__viewport" :dir="isSlider ? 'ltr' : undefined">
        <div
          class="payment-slider__track"
          :style="trackStyle"
        >
          <component
            v-for="(slide, index) in slides"
            :key="`${slide.image}-${index}`"
            :is="slide.link ? 'a' : 'div'"
            v-bind="slide.link ? { href: slide.link } : {}"
            class="payment-slide"
            :aria-hidden="index !== activeIndex"
          >
            <img
              v-if="slide.image"
              :src="slide.image"
              :alt="slide.title"
              class="payment-banner-image"
              :loading="index === 0 ? 'eager' : 'lazy'"
            />
          </component>
        </div>
      </div>

      <div
        v-if="slides.length > 1"
        class="payment-dots"
        aria-label="payment slider navigation"
      >
        <button
          v-for="(_, index) in slides"
          :key="index"
          type="button"
          class="payment-dot"
          :class="{ active: index === activeIndex }"
          :aria-label="`Go to payment slide ${index + 1}`"
          :aria-pressed="index === activeIndex"
          @click="setActive(index)"
        ></button>
      </div>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  banners: {
    type: Array,
    default: () => [],
  },
  bannerTitle: {
    type: String,
    default: "",
  },
  bannerImage: {
    type: String,
    default: "",
  },
  bannerImageMobile: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const isMobile = ref(false);
const activeIndex = ref(0);
let autoSlideTimer;

const stopAutoSlide = () => {
  if (!import.meta.client || !autoSlideTimer) {
    return;
  }

  window.clearInterval(autoSlideTimer);
  autoSlideTimer = undefined;
};

const currentBannerImage = computed(() => {
  return isMobile.value && props.bannerImageMobile
    ? props.bannerImageMobile
    : props.bannerImage;
});

const slides = computed(() => {
  if (props.banners?.length) {
    return props.banners
      .filter((banner) => banner.image)
      .map((banner) => ({
        title: banner.title || "home-banner",
        image: banner.image || "",
        link: banner.link || "",
      }));
  }

  if (!currentBannerImage.value) {
    return [];
  }

  return [
    {
      title: props.bannerTitle || "home-banner",
      image: currentBannerImage.value,
      link: "",
    },
  ];
});

const isSlider = computed(() => slides.value.length > 1);

const trackStyle = computed(() => ({
  transform: isSlider.value
    ? `translateX(-${activeIndex.value * 100}%)`
    : "none",
}));

const setActive = (index) => {
  activeIndex.value = index;
  stopAutoSlide();
  startAutoSlide();
};

const startAutoSlide = () => {
  if (!import.meta.client || slides.value.length <= 1) {
    return;
  }

  stopAutoSlide();
  autoSlideTimer = window.setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % slides.value.length;
  }, 4500);
};

const checkScreenSize = () => {
  if (!import.meta.client) {
    return;
  }

  isMobile.value = window.innerWidth <= 550;
};

watch(
  () => slides.value.length,
  () => {
    activeIndex.value = 0;
    stopAutoSlide();
    startAutoSlide();
  },
);

onMounted(() => {
  checkScreenSize();
  startAutoSlide();
  window.addEventListener("resize", checkScreenSize);
});

onUnmounted(() => {
  stopAutoSlide();

  if (import.meta.client) {
    window.removeEventListener("resize", checkScreenSize);
  }
});
</script>

<style lang="scss" scoped>
.payment-slider-section {
  margin: 28px 0 36px;

  @media (max-width: 992px) {
    margin: 24px 0 32px;
  }

  @media (max-width: 550px) {
    margin: 20px 0 28px;
  }
}

.payment-slider {
  width: 100%;
}

.payment-slider__viewport {
  overflow: hidden;
}

.payment-slider__track {
  display: flex;
  align-items: flex-start;
  transition: transform 0.45s ease;
  will-change: transform;
}

.payment-slide {
  flex: 0 0 100%;
  display: block;
  min-width: 0;
  text-decoration: none;
}

.payment-banner-image {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
  object-position: center;
  vertical-align: top;
}

.payment-dots {
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #fff;
}

.payment-dot {
  width: 10px;
  height: 10px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #d9dce2;
  cursor: pointer;
  transition:
    width 0.2s ease,
    background-color 0.2s ease;

  &.active {
    width: 30px;
    background: var(--main, #222d5a);
  }
}

.skeleton-wrapper {
  aspect-ratio: 21 / 5;
  max-height: 280px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
  background-color: #f2f4f7;
}

.skeleton {
  background-color: #e4e7ec;
  border-radius: 4px;
  position: relative;
  overflow: hidden;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: -150px;
    height: 100%;
    width: 150px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.6),
      transparent
    );
    animation: shimmer 1.5s infinite;
  }
}

.skeleton-img {
  width: 100%;
  height: 100%;
}

@media (max-width: 550px) {
  .payment-dots {
    height: 24px;
  }

  .payment-dot {
    width: 8px;
    height: 8px;

    &.active {
      width: 24px;
    }
  }
}

@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}
</style>
