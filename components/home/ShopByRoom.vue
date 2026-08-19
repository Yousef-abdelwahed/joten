<template>
  <section class="shop-by-room container">
    <div class="section-heading">
      <h2>{{ header || $t("Home.shop_by_room") }}</h2>
      <p v-if="description">{{ description }}</p>
    </div>

    <div class="room-grid">
      <article
        v-for="room in displayPlaces"
        :key="room.id || room.name"
        class="room-card"
      >
        <div>
          <h3>{{ room.name }}</h3>
          <p>{{ room.description }}</p>
        </div>
        <div v-if="room.image" class="room-image-wrap">
          <img :src="room.image" :alt="room.name" class="room-image" />
        </div>
        <div
          v-else
          class="room-illustration"
          :style="{ background: room.background }"
        >
          <span :style="{ backgroundColor: room.accent }"></span>
        </div>
        <a v-if="room.isExternal" :href="room.href">
          {{ browseProductsLabel }}
        </a>
        <NuxtLink
          v-else
          :to="room.link || withLocalePath('/category/44', locale)"
        >
          {{ browseProductsLabel }}
        </NuxtLink>
      </article>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  header: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  places: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const { locale } = useI18n({ useScope: "global" });

const displayPlaces = computed(() =>
  (props.places || []).map((place) => {
    const href = resolvePlaceLink(place.link);

    return {
      ...place,
      href,
      isExternal: /^https?:\/\//i.test(href),
    };
  }),
);

const browseProductsLabel = computed(() =>
  locale.value === "en" ? "Browse products" : "تصفح المنتجات",
);

const resolvePlaceLink = (link) => {
  if (!link) {
    return withLocalePath("/colors", locale.value);
  }

  const productMatch = link.match(/product-details\/(\d+)/i);
  if (productMatch) {
    const { getProductPathById } = useProductUrl();
    // Slug unknown from legacy API links; details page will 301 to the canonical slug.
    return withLocalePath(getProductPathById(productMatch[1]), locale.value);
  }

  if (/^https?:\/\//i.test(link)) {
    return link;
  }

  return withLocalePath(link, locale.value);
};
</script>

<style lang="scss" scoped>
.shop-by-room {
  margin-top: 88px;
  margin-bottom: 90px;
}

.section-heading {
  text-align: center;
  margin-bottom: 24px;

  h2 {
    color: #221c4d;
    font-size: 28px;
    font-weight: 800;
  }

  p {
    color: #7b8191;
    font-size: 16px;
  }
}

.room-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.room-card {
  min-height: 320px;
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 18px 45px rgba(2, 11, 27, 0.08);

  h3 {
    margin-bottom: 8px;
    color: #221c4d;
    font-size: 22px;
    font-weight: 800;
  }

  p {
    min-height: 42px;
    margin: 0;
    color: #697085;
    font-size: 14px;
    line-height: 1.5;
  }

  a {
    width: 110px;
    min-height: 37px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    background: #fff;
    color: #221c4d;
    font-size: 12px;
    font-weight: 800;
    box-shadow: 0 8px 20px rgba(2, 11, 27, 0.08);
    text-decoration: none;
  }
}

.room-image-wrap,
.room-illustration {
  height: 120px;
  margin: 30px 0;
  border-radius: 14px;
  overflow: hidden;
}

.room-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.room-illustration {
  display: flex;
  align-items: end;
  justify-content: center;

  span {
    width: 48%;
    height: 72%;
    border-radius: 12px 12px 0 0;
    opacity: 0.75;
  }
}

@media (max-width: 992px) {
  .room-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 550px) {
  .shop-by-room {
    margin-top: 56px;
    margin-bottom: 58px;
  }

  .room-grid {
    grid-template-columns: 1fr;
  }
}
</style>
