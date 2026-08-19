<template>
  <div class="mb-5">
    <h2 class="main-title lg mb-5 text-center" v-if="!noTitle">
      {{ title }}
    </h2>

    <div class="row">
      <div v-if="!loading_products" class="col-6 col-lg-3 col-md-3 col-xl-2 aos-init aos-animate"
        data-aos="fade-up" data-aos-delay="200" v-for="product in colors.gradients" :key="product.id">
        <div class="color-item">
          <button
            type="button"
            class="fav_icon"
            :aria-label="$t('Home.my_favorites')"
            @click="addToFavautire(product)"
            :class="{ isFav: product.is_favorited }"
          >
            <div class="parent-fav" v-if="!loadingColor[product.id]">
              <i class="fas fa-heart" aria-hidden="true"></i>
            </div>
            <span class="spinner-border spinner-border-sm m-0" v-if="loadingColor[product.id]" role="status" aria-hidden="true">
            </span>
          </button>
          <NuxtLink :to="getColorPath(product)" class="color-content">
            <div class="color_item__color" :style="getColorStyle(product)"></div>
            <span class="color_item_name fw-300">{{ product.name }}</span>
            <span class="color_item_name fw-300">{{ product.number }}</span>
          </NuxtLink>
        </div>
      </div>
      <GlobalNoData class="banner-home-no-data mb-5" :noData_text="$t('NoData.no_colors')"
        v-if="!loading_products && !colors?.gradients?.length" />

      <!-- Skeleton Loader -->
      <div v-if="loading_products" class="col-6 col-lg-3 col-md-3 col-xl-2" v-for="n in 8" :key="'skeleton-' + n">
        <div class="color-item">
          <div class="color_item__color skeleton-box"></div>
          <div class="skeleton-text mt-2"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  colors: {
    type: Object,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  loading_products: {
    type: Boolean,
    required: true,
  },
  noTitle: {
    type: Boolean,
    default: false,
  },
});

const axios = useApi();

// store
import { useI18n } from "vue-i18n";
const { t, locale } = useI18n({ useScope: "global" });
const { successToast, errorToast } = toastMsg();

const loadingColor = ref({});
const { getColorPreviewStyle } = useColorPreviewStyle();
const { getColorPath } = useColorUrl();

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

const tokenCookie = useCookie("token");
const { getGuestId } = useGuestUser();

// config
const config = computed(() => {
  const headers = {
    lang: locale.value,
  };
  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  }
  return { headers };
});

// emit
const emit = defineEmits(["toggleFavautire"]);

// Toggle favourite method
const addToFavautire = async (product) => {
  const previousFavorite = product.is_favorited;
  product.is_favorited = !product.is_favorited;
  loadingColor.value[product.id] = true;

  try {
    const fd = new FormData();
    fd.append("product_id", product.id);
    let url = `favorite-color/${product.id}`;

    if (!tokenCookie.value) {
      const guestId = await getGuestId();
      if (!guestId) {
        product.is_favorited = previousFavorite;
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, config.value);
    if (res.data.key == "success") {
      successToast(res.data.msg);
      emit("toggleFavautire", product.id);
    } else {
      product.is_favorited = previousFavorite;
      errorToast(res.data.msg);
    }
  } catch (err) {
    console.error(err);
    product.is_favorited = previousFavorite;
  } finally {
    loadingColor.value[product.id] = false;
  }
};
</script>

<style lang="scss" scoped>
.color-item {
  position: relative;
  margin-bottom: 24px;
}

.color_item__color {
  width: 100%;
  height: 140px;
  margin-bottom: 12px;

  @media (max-width: 550px) {
    height: 100px;
  }
}

.color_item_name {
  font-size: 14px;
  color: #0f1124;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  line-clamp: 1;
}

/* Skeleton styles */
@keyframes pulse {
  0% {
    background-color: #eee;
  }

  50% {
    background-color: #ddd;
  }

  100% {
    background-color: #eee;
  }
}

.skeleton-box {
  width: 100%;
  height: 140px;
  border-radius: 8px;
  animation: pulse 1.5s infinite ease-in-out;

  @media (max-width: 550px) {
    height: 100px;
  }
}

.skeleton-text {
  height: 16px;
  width: 60%;
  border-radius: 4px;
  animation: pulse 1.5s infinite ease-in-out;
}
</style>
