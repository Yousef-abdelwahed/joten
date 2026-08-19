<template>
  <section v-if="slides.length" class="home-promo-strip">
    <div
      class="home-promo-strip__slider"
      @mouseenter="stopAutoSlide"
      @mouseleave="startAutoSlide"
    >
      <div
        class="home-promo-strip__viewport"
        :dir="isSlider ? 'ltr' : undefined"
      >
        <div class="home-promo-strip__track" :style="trackStyle">
          <component
            v-for="(slide, index) in slides"
            :key="`${slide.image}-${index}`"
            :is="slide.link ? 'a' : 'div'"
            v-bind="slide.link ? { href: slide.link } : {}"
            class="home-promo-strip__slide"
            :aria-hidden="index !== activeIndex"
          >
            <img
              v-if="slide.image"
              :src="slide.image"
              :alt="slide.title"
              class="home-promo-strip__image"
              :loading="index === 0 ? 'eager' : 'lazy'"
            />
          </component>
        </div>
      </div>

      <div
        v-if="slides.length > 1"
        class="home-promo-strip__dots"
        aria-label="promo slider navigation"
      >
        <button
          v-for="(_, index) in slides"
          :key="index"
          type="button"
          class="home-promo-strip__dot"
          :class="{ active: index === activeIndex }"
          :aria-label="`Go to promo slide ${index + 1}`"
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
  title: {
    type: String,
    default: "",
  },
  logo: {
    type: String,
    default: "",
  },
  link: {
    type: String,
    default: "",
  },
  backgroundColor: {
    type: String,
    default: "",
  },
  textColor: {
    type: String,
    default: "",
  },
  variant: {
    type: String,
    default: "primary",
  },
  interval: {
    type: Number,
    default: 4500,
  },
});

const activeIndex = ref(0);
let autoSlideTimer;

const slides = computed(() => {
  if (props.banners?.length) {
    return [...props.banners]
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .filter((banner) => banner.image || banner.logo)
      .map((banner) => ({
        title: banner.title || props.title || "promo-banner",
        image: banner.image || banner.logo || "",
        link: banner.link || "",
      }));
  }

  if (!props.logo) {
    return [];
  }

  return [
    {
      title: props.title || "promo-banner",
      image: props.logo,
      link: props.link || "",
    },
  ];
});

const isSlider = computed(() => slides.value.length > 1);

const trackStyle = computed(() => ({
  transform: isSlider.value
    ? `translateX(-${activeIndex.value * 100}%)`
    : "none",
}));

const stopAutoSlide = () => {
  if (!import.meta.client || !autoSlideTimer) {
    return;
  }

  window.clearInterval(autoSlideTimer);
  autoSlideTimer = undefined;
};

const startAutoSlide = () => {
  if (!import.meta.client || slides.value.length <= 1) {
    return;
  }

  stopAutoSlide();
  autoSlideTimer = window.setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % slides.value.length;
  }, props.interval);
};

const setActive = (index) => {
  activeIndex.value = index;
  stopAutoSlide();
  startAutoSlide();
};

watch(
  () => slides.value.length,
  () => {
    activeIndex.value = 0;
    stopAutoSlide();
    startAutoSlide();
  },
);

onMounted(startAutoSlide);
onUnmounted(stopAutoSlide);
</script>

<style lang="scss" scoped>
.home-promo-strip {
  --banner-height: 138px;
  margin: 28px 0 36px;

  @media (max-width: 992px) {
    --banner-height: 112px;
    margin: 24px 0 32px;
  }

  @media (max-width: 768px) {
    --banner-height: 96px;
  }

  @media (max-width: 550px) {
    --banner-height: 80px;
    margin: 20px 0 28px;
  }
}

.home-promo-strip__slider {
  width: 100%;
}

.home-promo-strip__viewport {
  height: var(--banner-height);
  overflow: hidden;
}

.home-promo-strip__track {
  display: flex;
  height: 100%;
  transition: transform 0.45s ease;
  will-change: transform;
}

.home-promo-strip__slide {
  flex: 0 0 100%;
  display: block;
  height: var(--banner-height);
  overflow: hidden;
  text-decoration: none;
}

.home-promo-strip__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.home-promo-strip__dots {
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #fff;
}

.home-promo-strip__dot {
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

@media (max-width: 550px) {
  .home-promo-strip__dots {
    height: 24px;
  }

  .home-promo-strip__dot {
    width: 8px;
    height: 8px;

    &.active {
      width: 24px;
    }
  }
}
</style>
