<template>
  <article class="catalog-card" :class="{ 'catalog-card--list': listView }">
    <div class="catalog-card__cover" :style="coverStyle">
      <img
        v-if="catalog.image"
        :src="catalog.image"
        :alt="catalog.title"
        class="catalog-card__image"
        loading="lazy"
        width="520"
        height="320"
      />
      <button
        type="button"
        class="catalog-card__favorite"
        :class="{ 'is-active': catalog.isFavorite }"
        :aria-label="$t('Catalogs.add_to_favorites')"
        @click.prevent="$emit('toggle-favorite', catalog.id)"
      >
        <i :class="catalog.isFavorite ? 'fas fa-heart' : 'far fa-heart'"></i>
      </button>
      <h3 class="catalog-card__cover-title">{{ catalog.headerTitle }}</h3>
    </div>

    <div class="catalog-card__body">
      <div class="catalog-card__meta">
        <span class="catalog-card__badge">{{ $t("Catalogs.pdf_catalog") }}</span>
        <button
          type="button"
          class="catalog-card__download"
          :aria-label="$t('Catalogs.download_catalog')"
          @click.prevent="$emit('download', catalog.id)"
        >
          <i class="fas fa-download"></i>
        </button>
      </div>

      <h4 class="catalog-card__title">{{ catalog.title }}</h4>
      <p class="catalog-card__desc">{{ catalog.description }}</p>

      <button
        type="button"
        class="catalog-card__link"
        @click.prevent="$emit('view', catalog.id)"
      >
        <span>{{ $t("Catalogs.view_catalog") }}</span>
        <i class="fas fa-angle-left"></i>
      </button>
    </div>
  </article>
</template>

<script setup>
import { useI18n } from "vue-i18n";
const props = defineProps({
  catalog: {
    type: Object,
    required: true,
  },
  listView: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["toggle-favorite", "download", "view"]);

const coverStyle = computed(() => {
  if (props.catalog.image) {
    return {};
  }

  return { background: props.catalog.gradient };
});
</script>

<style lang="scss" scoped>
.catalog-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid rgba(6, 23, 148, 0.1);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 17, 36, 0.06);
  overflow: hidden;
}

.catalog-card--list {
  flex-direction: row;

  .catalog-card__cover {
    width: 220px;
    min-height: 180px;
    flex-shrink: 0;
  }

  .catalog-card__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  @media (max-width: 768px) {
    flex-direction: column;

    .catalog-card__cover {
      width: 100%;
      min-height: 140px;
    }
  }
}

.catalog-card__cover {
  position: relative;
  min-height: 168px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  overflow: hidden;
  background: #eef2f7;
}

.catalog-card__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.catalog-card__favorite {
  position: absolute;
  top: 14px;
  inset-inline-start: 14px;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: #e53935;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.05);
  }

  &.is-active {
    color: #e53935;
  }
}

.catalog-card__cover-title {
  position: relative;
  z-index: 1;
  margin: 0;
  color: #fff;
  font-size: clamp(18px, 2vw, 24px);
  font-weight: 700;
  line-height: 1.35;
  text-align: center;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
}

.catalog-card__body {
  padding: 18px 18px 20px;
}

.catalog-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.catalog-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(6, 23, 148, 0.08);
  color: var(--main, #222D5A);
  font-size: 12px;
  font-weight: 600;
}

.catalog-card__download {
  width: 34px;
  height: 34px;
  border: 1px solid rgba(6, 23, 148, 0.12);
  border-radius: 50%;
  background: #fff;
  color: var(--main, #222D5A);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(6, 23, 148, 0.06);
  }
}

.catalog-card__title {
  margin: 0 0 8px;
  color: #172033;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.45;
}

.catalog-card__desc {
  margin: 0 0 16px;
  color: #667085;
  font-size: 13px;
  line-height: 1.7;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.catalog-card__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--main, #222D5A);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;

  i {
    font-size: 13px;
  }

  &:hover {
    text-decoration: underline;
  }
}
</style>
