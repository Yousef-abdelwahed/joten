<template>
  <div>
    <div class="row g-4" v-if="!loading">
      <div
        class="col-12 col-md-6 col-lg-4"
        v-for="product in jotunData"
        :key="product.id"
      >
        <article class="card-jotun">
          <NuxtLink :to="getProductLink(product)" class="jotun-link">
            <div class="jotun-media">
              <img
                :src="product?.image || defaultImage"
                @error="handleImageError"
                loading="lazy"
                decoding="async"
                :alt="product?.name || $t('Titles.featured_products')"
                class="jotun-img"
              />

              <span class="jotun-fav" aria-hidden="true">
                <i class="fas fa-heart"></i>
              </span>
            </div>

            <div class="jotun-info">
              <p
                v-if="product?.category"
                class="jotun-category"
                v-html="sanitizeHtml(product.category)"
              ></p>
              <h3 class="jotun-title" v-html="sanitizeHtml(product?.name)"></h3>
              <p class="jotun-price" v-if="getProductPrice(product)">
                {{ getProductPrice(product) }} {{ $t("Products.currency") }}
              </p>
              <div
                class="jotun-desc"
                v-html="sanitizeHtml(product?.description)"
              ></div>

              <div class="jotun-features" v-if="product?.features?.length">
                <span
                  v-for="feature in product.features"
                  :key="feature.id || feature.name || feature"
                  v-html="sanitizeHtml(feature.name || feature)"
                ></span>
              </div>
            </div>
          </NuxtLink>
        </article>
      </div>
    </div>

    <div class="row g-4" v-if="loading">
      <div class="col-12 col-md-6 col-lg-4" v-for="i in 3" :key="i">
        <div class="card-jotun card-jotun--loading">
          <Skeleton class="jotun-img" height="250px"></Skeleton>
          <div class="jotun-info">
            <Skeleton class="mb-3" width="70%" height="1rem"></Skeleton>
            <Skeleton class="mb-3" width="35%" height="1rem"></Skeleton>
            <Skeleton class="mb-3" width="100%" height=".8rem"></Skeleton>
            <Skeleton class="mb-4" width="80%" height=".8rem"></Skeleton>
            <div class="jotun-features">
              <Skeleton
                v-for="chip in 6"
                :key="chip"
                width="120px"
                height="50px"
              ></Skeleton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const { sanitizeHtml } = useSanitizeHtml();
const { getProductPath } = useProductUrl();

const props = defineProps({
  jotunData: {
    type: Array,
    default: () => [],
  },
  colorId: {
    type: [Number, String],
    default: null,
  },
  loading: {
    type: Boolean,
    required: true,
  },
});

const getProductLink = (product) => {
  const path = getProductPath(product);

  if (props.colorId == null || props.colorId === "") {
    return path;
  }

  return `${path}/${props.colorId}`;
};

const defaultImage = "/images/defaultCategory.png";

const getProductPrice = (product) =>
  product?.min_price ||
  product?.price_with_vat ||
  product?.price ||
  product?.final_price ||
  "";

function handleImageError(event) {
  if (event.target.src.endsWith(defaultImage)) return;
  event.target.src = defaultImage;
}
</script>

<style lang="scss" scoped>
.card-jotun {
  height: 100%;
  max-height: 524px;
  overflow: hidden;
  border: 1px solid #dde5ef;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: #cbd8e8;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  }
}

.jotun-link {
  display: flex;
  height: 100%;
  color: inherit;
  text-decoration: none;
  flex-direction: column;
}

.jotun-media {
  position: relative;
  height: 250px;
  background: #f7f9fc;
  border-bottom: 1px solid #e6edf5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.jotun-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.jotun-fav {
  position: absolute;
  top: 20px;
  inset-inline-start: 20px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  color: #a5aab2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.1);
}

.jotun-info {
  flex: 1;
  min-height: 274px;
  padding: 22px 18px 20px;
  display: flex;
  flex-direction: column;
  text-align: start;
}

.jotun-category {
  margin-bottom: 6px;
  color: #7f8998;
  font-size: 14px;
  line-height: 1.7;
}

.jotun-title {
  margin-bottom: 8px;
  color: #222a3a;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.jotun-price {
  margin-bottom: 10px;
  color: #222D5A;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.2;
}

.jotun-desc {
  color: #7b8491;
  font-size: 14px;
  line-height: 1.65;
  margin-bottom: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.jotun-features {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 12px;

  span {
    min-width: 104px;
    flex: 1 1 104px;
    max-width: 152px;
    min-height: 42px;
    padding: 8px 12px;
    border: 1px solid #c9dbe7;
    border-radius: 8px;
    background: #eef8fc;
    color: #334155;
    font-size: 13px;
    line-height: 1.5;
    align-items: center;
    justify-content: center;
    text-align: center;
    overflow: hidden;
    display: -webkit-inline-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
  }
}

.card-jotun--loading {
  .jotun-info {
    min-height: 274px;
  }
}

@media (max-width: 767px) {
  .jotun-media {
    height: 240px;
  }

  .jotun-info {
    min-height: auto;
    padding: 20px 16px;
  }

  .jotun-title {
    font-size: 16px;
  }

  .jotun-price {
    font-size: 18px;
  }

  .jotun-features span {
    min-width: 104px;
    flex-basis: 104px;
  }
}
</style>
