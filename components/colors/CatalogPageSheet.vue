<template>
  <div
    class="catalog-page-sheet"
    :class="[
      `catalog-page-sheet--${side}`,
      { 'catalog-page-sheet--cover': side === 'left' },
    ]"
    :style="side === 'left' ? { background: page.leftBackground } : undefined"
  >
    <template v-if="side === 'left'">
      <div class="catalog-page-sheet__shapes">
        <span
          class="catalog-page-sheet__shape catalog-page-sheet__shape--one"
          :style="{ background: page.leftAccent }"
        ></span>
        <span
          class="catalog-page-sheet__shape catalog-page-sheet__shape--two"
          :style="{ background: lightenColor(page.leftAccent, 0.25) }"
        ></span>
        <span
          class="catalog-page-sheet__shape catalog-page-sheet__shape--three"
          :style="{ background: lightenColor(page.leftAccent, 0.45) }"
        ></span>
      </div>

      <div v-if="page.colorCode" class="catalog-page-sheet__swatch-preview">
        <span
          class="catalog-page-sheet__swatch-circle"
          :style="{ background: page.leftAccent }"
        ></span>
        <strong>{{ page.colorCode }}</strong>
        <small>{{ page.colorName }}</small>
      </div>
    </template>

    <template v-else>
      <div class="catalog-page-sheet__brand">
        <span class="catalog-page-sheet__brand-icon"></span>
        <span>PAINT Co.</span>
      </div>

      <h3 class="catalog-page-sheet__title">{{ page.rightTitle }}</h3>
      <p class="catalog-page-sheet__year">2026 / 2025</p>
      <h4 class="catalog-page-sheet__subtitle">{{ page.rightSubtitle }}</h4>

      <div class="catalog-page-sheet__swatches">
        <div
          v-for="(swatch, index) in page.swatches"
          :key="`${page.id}-${index}`"
          class="catalog-page-sheet__swatch-item"
        >
          <span :style="{ background: swatch }"></span>
          <small>{{ colorLabel(index + 1) }}</small>
        </div>
      </div>

      <p class="catalog-page-sheet__desc">{{ page.rightDescription }}</p>
      <span class="catalog-page-sheet__number">{{ page.id }}</span>
    </template>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
const props = defineProps({
  page: {
    type: Object,
    required: true,
  },
  side: {
    type: String,
    required: true,
    validator: (value) => ["left", "right"].includes(value),
  },
  colorLabelFn: {
    type: Function,
    default: null,
  },
});

const colorLabel = (number) => {
  if (props.colorLabelFn) {
    return props.colorLabelFn(number);
  }

  return `Color ${number}`;
};

const lightenColor = (hex, amount) => {
  if (!hex?.startsWith("#") || hex.length !== 7) {
    return hex;
  }

  const value = hex.slice(1);
  const channels = [0, 2, 4].map((start) =>
    Math.min(255, Math.round(parseInt(value.slice(start, start + 2), 16) + 255 * amount)),
  );

  return `rgb(${channels.join(", ")})`;
};
</script>

<style lang="scss" scoped>
.catalog-page-sheet {
  width: 100%;
  height: 100%;
  padding: 28px 24px;
  background: #fff;
  overflow: hidden;
  box-sizing: border-box;
}

.catalog-page-sheet--left {
  position: relative;
}

.catalog-page-sheet__shapes {
  position: relative;
  height: calc(100% - 40px);
  min-height: 280px;
}

.catalog-page-sheet__shape {
  position: absolute;
  border-radius: 999px;
  opacity: 0.9;
}

.catalog-page-sheet__shape--one {
  width: 150px;
  height: 230px;
  top: 36px;
  inset-inline-start: 12%;
  transform: rotate(-18deg);
}

.catalog-page-sheet__shape--two {
  width: 118px;
  height: 180px;
  top: 100px;
  inset-inline-start: 38%;
  transform: rotate(12deg);
}

.catalog-page-sheet__shape--three {
  width: 100px;
  height: 160px;
  top: 56px;
  inset-inline-start: 54%;
  transform: rotate(-8deg);
}

.catalog-page-sheet__swatch-preview {
  position: absolute;
  inset-inline-end: 22px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;

  strong {
    color: #172033;
    font-size: 16px;
  }

  small {
    color: #667085;
    font-size: 12px;
  }
}

.catalog-page-sheet__swatch-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 5px rgba(255, 255, 255, 0.35);
}

.catalog-page-sheet--right {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.catalog-page-sheet__brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  color: #344054;
  font-size: 12px;
  font-weight: 700;
}

.catalog-page-sheet__brand-icon {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: linear-gradient(135deg, #222D5A, #2f5fd0);
}

.catalog-page-sheet__title,
.catalog-page-sheet__year {
  margin: 0;
  color: #172033;
  font-size: clamp(20px, 2.2vw, 26px);
  font-weight: 800;
  line-height: 1.2;
}

.catalog-page-sheet__year {
  margin-bottom: 6px;
}

.catalog-page-sheet__subtitle {
  margin: 0 0 14px;
  color: #475467;
  font-size: 14px;
  font-weight: 700;
}

.catalog-page-sheet__swatches {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 10px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.catalog-page-sheet__swatch-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  span {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.5);
  }

  small {
    color: #667085;
    font-size: 11px;
  }
}

.catalog-page-sheet__desc {
  max-width: 90%;
  margin: 0 0 auto;
  color: #667085;
  font-size: 12px;
  line-height: 1.7;
}

.catalog-page-sheet__number {
  margin-top: 12px;
  color: #98a2b3;
  font-size: 12px;
}
</style>
