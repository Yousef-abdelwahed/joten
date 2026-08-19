<template>
  <section class="trending-colors-help">
    <div class="container trending-colors-help__container">
      <div class="trending-colors-help__content">
        <h2 class="trending-colors-help__title">
          {{ $t("TrendingColors.help_title") }}
        </h2>
        <p class="trending-colors-help__desc">
          {{ $t("TrendingColors.help_desc") }}
        </p>

        <div class="trending-colors-help__actions">
          <NuxtLink
            v-for="item in navItems"
            :key="item.key"
            :to="item.path"
            class="trending-colors-help__btn"
            :class="{ active: item.key === activeKey }"
          >
            {{ item.label }}
          </NuxtLink>
        </div>
      </div>
      <div class="trending-colors-help__image-wrap">
        <img
          src="/images/offer.png"
          :alt="$t('TrendingColors.help_image_alt')"
          class="trending-colors-help__image"
          @error="handleImageError"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  activeKey: {
    type: String,
    default: "trending",
  },
});

const { t, locale } = useI18n({ useScope: "global" });

const navItems = computed(() => [
  {
    key: "colors",
    label: t("TrendingColors.nav_colors"),
    path: withLocalePath("/colors", locale.value),
  },
  {
    key: "catalogs",
    label: t("TrendingColors.nav_catalogs"),
    path: withLocalePath("/colors/catalogs", locale.value),
  },
  {
    key: "trending",
    label: t("TrendingColors.nav_trending"),
    path: withLocalePath("/best-selling-color", locale.value),
  },
]);

const handleImageError = (event) => {
  event.target.src = "/images/offer.png";
};
</script>

<style lang="scss" scoped>
.trending-colors-help {
  margin-top: 72px;
  background: #faf7f0;
}

.trending-colors-help__container {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 48px;
  align-items: center;
  max-width: 1320px;
  padding: 72px 16px;

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 48px 16px;
  }
}

.trending-colors-help__image-wrap {
  min-height: 360px;
  overflow: hidden;
  border-radius: 4px;
  background: linear-gradient(135deg, #d8d0c4 0%, #ece6db 100%);
}

.trending-colors-help__image {
  width: 100%;
  height: 100%;
  min-height: 360px;
  object-fit: cover;
}

.trending-colors-help__content {
  max-width: 560px;
}

.trending-colors-help__title {
  margin: 0 0 18px;
  color: #172033;
  font-size: clamp(28px, 3vw, 36px);
  font-weight: 800;
  line-height: 1.25;
}

.trending-colors-help__desc {
  margin: 0 0 28px;
  color: #667085;
  font-size: 15px;
  line-height: 1.85;
}

.trending-colors-help__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.trending-colors-help__btn {
  min-width: 132px;
  min-height: 48px;
  padding: 0 22px;
  border: 1px solid #d4b56a;
  border-radius: 10px;
  background: #fff;
  color: #344054;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;

  &:hover,
  &.active {
    background: #fff;
    border-color: #c9a24d;
    color: #222D5A;
  }
}
</style>
