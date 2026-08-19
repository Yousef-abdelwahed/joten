<template>
  <div>
    <div class="row" v-if="!loading">
      <div
        class="col-12 col-lg-4 col-md-6 mb-4"
        v-for="product in colorData"
        :key="product.id"
      >
        <nuxt-link
          :to="getColorPath(product)"
          class="swatch-card"
          :style="getCardThemeStyle(product)"
        >
          <div
            class="hint-color swatch-circle"
            :style="getColorStyle(product)"
          ></div>

          <div class="main-info">
            <h3 class="color-title">{{ product?.name }}</h3>
            <p class="color-code">{{ product?.number }}</p>
            <span v-if="product?.price" class="color-price">{{
              product.price
            }}</span>
            <span class="more-btn">{{ $t("order.more_info") }}</span>
          </div>
        </nuxt-link>
      </div>
    </div>

    <div class="row" v-if="loading">
      <div class="col-12 col-lg-4 col-md-6 mb-4" v-for="i in 4" :key="i">
        <div class="swatch-card swatch-card--skeleton">
          <Skeleton class="hint-color flex-shrink-0"></Skeleton>
          <div class="main-info d-flex flex-column w-100">
            <Skeleton class="mb-3" width="80%" height=".7rem"></Skeleton>
            <Skeleton class="mb-3" width="20%" height=".7rem"></Skeleton>
            <Skeleton width="40%" height=".7rem"></Skeleton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const { getColorPath } = useColorUrl();

defineProps({
  colorData: {
    type: Array,
    required: true,
    default: () => [],
  },
  loading: {
    type: Boolean,
    required: true,
  },
});

const FALLBACK_COLOR = "#AFA99C";

const normalizeHex = (value) => {
  const rawHex = value?.toString().trim();
  if (!rawHex || !/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)) {
    return null;
  }
  const withHash = rawHex.startsWith("#") ? rawHex : `#${rawHex}`;
  if (withHash.length === 4) {
    const [, r, g, b] = withHash;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return withHash.toUpperCase();
};

const resolveCardColor = (color) =>
  normalizeHex(color?.hexa_num) || FALLBACK_COLOR;

const hexToRgbChannels = (hex) => {
  const value = normalizeHex(hex) || FALLBACK_COLOR;
  const int = Number.parseInt(value.slice(1), 16);
  return `${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}`;
};

const getCardThemeStyle = (color) => {
  const paintColor = resolveCardColor(color);
  return {
    "--paint-color": paintColor,
    "--paint-color-rgb": hexToRgbChannels(paintColor),
  };
};

const getColorStyle = (color) => {
  if (color?.image) {
    return {
      backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0.08) 100%), url(${color.image})`,
      backgroundSize: "cover, cover",
      backgroundPosition: "center, center",
    };
  }

  // Let CSS sheen/noise layers sit over the paint color.
  return {};
};
</script>

<style lang="scss" scoped>
.swatch-card {
  --paint-color: #afa99c;
  --paint-color-rgb: 175, 169, 156;
  --ease-brush: cubic-bezier(0.22, 1, 0.36, 1);
  --text-color: #222d5a;
  --muted-color: #6b7280;
  --paint-sheen: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.28) 0%,
    rgba(255, 255, 255, 0.05) 40%,
    rgba(0, 0, 0, 0.12) 100%
  );
  --paint-noise: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(%23n)" opacity="0.04"/></svg>');
  /* Soft brush edge that ends inside the viewBox — no harsh diagonal cutoffs */
  --brush-mask-main: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 100" preserveAspectRatio="none"><path d="M0,0 L420,0 C440,10 430,25 460,35 C435,50 470,65 440,80 C460,90 430,100 410,100 L0,100 Z" fill="%23000"/><circle cx="472" cy="22" r="2" fill="%23000"/><circle cx="482" cy="52" r="1.5" fill="%23000"/><circle cx="468" cy="78" r="2.2" fill="%23000"/></svg>');
  --brush-mask-depth: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 100" preserveAspectRatio="none"><path d="M0,0 L400,0 C425,12 415,28 445,40 C420,55 450,70 425,85 C440,95 415,100 395,100 L0,100 Z" fill="%23000"/></svg>');

  position: relative;
  z-index: 0;
  display: flex;
  align-items: center;
  gap: 20px;
  width: 100%;
  overflow: hidden !important;
  isolation: isolate;
  height: 100%;
  min-height: 148px;
  padding: 24px;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  background-color: #ffffff;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(34, 45, 90, 0.06);
  transition:
    transform 0.4s ease,
    box-shadow 0.4s ease;

  /* Primary organic brush stroke — clipped to card radii */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    pointer-events: none;
    border-radius: inherit;
    background-color: var(--paint-color);
    background-image: var(--paint-sheen), var(--paint-noise);
    background-size: 100% 100%, 120px 120px;
    background-repeat: no-repeat, repeat;
    box-shadow:
      inset 0 2px 6px rgba(255, 255, 255, 0.4),
      inset 0 -3px 8px rgba(0, 0, 0, 0.15);
    -webkit-mask-image: var(--brush-mask-main);
    mask-image: var(--brush-mask-main);
    -webkit-mask-size: 100% 100%;
    mask-size: 100% 100%;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    transform: translateX(101%);
    transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform;
  }

  /* Secondary offset layer for 3D paint depth */
  &::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    pointer-events: none;
    border-radius: inherit;
    background-color: var(--paint-color);
    background-image: var(--paint-sheen);
    opacity: 0.4;
    -webkit-mask-image: var(--brush-mask-depth);
    mask-image: var(--brush-mask-depth);
    -webkit-mask-size: 100% 100%;
    mask-size: 100% 100%;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    transform: translateX(101%);
    transition: transform 0.65s var(--ease-brush);
    will-change: transform;
  }

  .hint-color,
  .swatch-circle {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    width: 100px !important;
    height: 100px !important;
    border-radius: 50%;
    background-color: var(--paint-color);
    background-image:
      linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.3) 0%,
        rgba(0, 0, 0, 0.1) 100%
      ),
      var(--paint-noise);
    background-size: 100% 100%, 80px 80px;
    background-repeat: no-repeat, repeat;
    box-shadow:
      inset 0 2px 4px rgba(255, 255, 255, 0.4),
      inset 0 -2px 6px rgba(0, 0, 0, 0.12),
      0 0 0 4px #ffffff,
      0 0 0 5px rgba(var(--paint-color-rgb), 0.35),
      0 8px 16px rgba(0, 0, 0, 0.12);
    transition:
      transform 0.4s ease,
      box-shadow 0.4s ease;
  }

  .main-info {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    text-align: start;
  }

  .color-title {
    margin: 0 0 6px;
    color: var(--text-color);
    font-size: 1.05rem;
    font-weight: 700;
    line-height: 1.35;
    transition: color 0.3s ease 0.12s;
  }

  .color-code,
  .color-price {
    margin: 0 0 4px;
    color: var(--muted-color);
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.4;
    transition: color 0.3s ease 0.12s;
  }

  .more-btn {
    margin-top: 8px;
    color: var(--text-color);
    font-size: 0.92rem;
    font-weight: 600;
    transition:
      color 0.3s ease 0.12s,
      transform 0.4s ease;
  }

  &:hover,
  &:focus-visible {
    transform: translateY(-4px);
    box-shadow: 0 12px 28px -6px rgba(0, 0, 0, 0.15);
    outline: none;

    &::before {
      transform: translateX(0%);
    }

    &::after {
      /* Slight lag keeps soft depth without poking past rounded corners */
      transform: translateX(-2%);
    }

    .hint-color,
    .swatch-circle {
      transform: scale(1.04);
      box-shadow:
        inset 0 2px 4px rgba(255, 255, 255, 0.45),
        inset 0 -2px 6px rgba(0, 0, 0, 0.14),
        0 0 0 4px rgba(255, 255, 255, 0.92),
        0 0 0 7px rgba(255, 255, 255, 0.4),
        0 0 18px 3px rgba(var(--paint-color-rgb), 0.35),
        0 8px 16px rgba(0, 0, 0, 0.14);
    }

    .color-title,
    .color-code,
    .color-price,
    .more-btn {
      color: #ffffff;
    }

    .more-btn {
      transform: translateX(-4px);
    }
  }
}

.swatch-card--skeleton {
  pointer-events: none;

  &::before,
  &::after {
    display: none;
  }
}

/* Direction overrides must be fully inside :global() — nesting & under
   :global(html[dir]) incorrectly compiles to styles on <html> itself. */
:global(html[dir="rtl"] .swatch-card:hover .more-btn),
:global([dir="rtl"] .swatch-card:hover .more-btn),
:global(html[dir="rtl"] .swatch-card:focus-visible .more-btn),
:global([dir="rtl"] .swatch-card:focus-visible .more-btn) {
  transform: translateX(4px);
}

/* LTR: sweep from left → right with mirrored brush edge */
:global(html[dir="ltr"] .swatch-card::before),
:global([dir="ltr"] .swatch-card::before),
:global(html[dir="ltr"] .swatch-card::after),
:global([dir="ltr"] .swatch-card::after) {
  right: auto;
  left: 0;
  transform: translateX(-100%) scaleX(-1);
}

:global(html[dir="ltr"] .swatch-card::after),
:global([dir="ltr"] .swatch-card::after) {
  -webkit-mask-image: var(--brush-mask-depth);
  mask-image: var(--brush-mask-depth);
}

:global(html[dir="ltr"] .swatch-card:hover::before),
:global([dir="ltr"] .swatch-card:hover::before),
:global(html[dir="ltr"] .swatch-card:focus-visible::before),
:global([dir="ltr"] .swatch-card:focus-visible::before) {
  transform: translateX(0%) scaleX(-1);
}

:global(html[dir="ltr"] .swatch-card:hover::after),
:global([dir="ltr"] .swatch-card:hover::after),
:global(html[dir="ltr"] .swatch-card:focus-visible::after),
:global([dir="ltr"] .swatch-card:focus-visible::after) {
  transform: translateX(3%) scaleX(-1);
}

@media (prefers-reduced-motion: reduce) {
  .swatch-card,
  .swatch-card::before,
  .swatch-card::after,
  .swatch-card .hint-color,
  .swatch-card .swatch-circle,
  .swatch-card .color-title,
  .swatch-card .color-code,
  .swatch-card .color-price,
  .swatch-card .more-btn {
    transition: none !important;
  }

  .swatch-card:hover,
  .swatch-card:focus-visible {
    transform: none;

    &::before {
      transform: translateX(0%);
    }

    &::after {
      transform: translateX(-2%);
    }

    .hint-color,
    .swatch-circle,
    .more-btn {
      transform: none;
    }
  }
}
</style>
