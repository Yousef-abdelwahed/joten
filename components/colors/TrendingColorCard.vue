<template>
  <article class="trending-color-card" :style="cardThemeStyle">
    <button
      type="button"
      class="trending-color-card__favorite"
      :class="{ active: isFavorite }"
      :aria-label="$t('Home.my_favorites')"
      :disabled="favoriteLoading"
      @click.prevent="toggleFavorite"
    >
      <span
        v-if="favoriteLoading"
        class="spinner-border spinner-border-sm"
        role="status"
      />
      <i v-else :class="isFavorite ? 'fas fa-heart' : 'far fa-heart'"></i>
    </button>

    <NuxtLink
      :to="colorPath"
      class="trending-color-card__link"
      @click="$emit('select', color.id)"
    >
      <div class="trending-color-card__swatch" :style="swatchStyle">
        <img
          v-if="colorImage"
          :src="colorImage"
          :alt="color.nameAr || color.nameEn || color.code"
          class="trending-color-card__swatch-img"
          loading="lazy"
          @error="onSwatchImageError"
        />

        <span class="trending-color-card__details">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          {{ $t("TrendingColors.view_details") }}
        </span>
      </div>

      <div class="trending-color-card__meta">
        <span class="trending-color-card__code">{{ color.code }}</span>
        <strong class="trending-color-card__name">{{ displayName }}</strong>
      </div>
    </NuxtLink>
  </article>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  color: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["select", "toggle-favorite"]);

const { t, locale } = useI18n({ useScope: "global" });
const axios = useApi();
const { successToast, errorToast } = toastMsg();
const { getColorPath } = useColorUrl();
const { getColorPreviewStyle, getImageValue, normalizeCssColor } =
  useColorPreviewStyle();

const favoriteLoading = ref(false);
const imageFailed = ref(false);
const isFavorite = computed(() => Boolean(props.color?.isFavorite));

const colorPath = computed(() =>
  withLocalePath(getColorPath(props.color), locale.value),
);

const displayName = computed(() => {
  if (locale.value === "ar") {
    return props.color?.nameAr || props.color?.nameEn || "";
  }

  return props.color?.nameEn || props.color?.nameAr || "";
});

const colorImage = computed(() =>
  imageFailed.value ? "" : getImageValue(props.color?.image),
);

const cardColor = computed(
  () =>
    normalizeCssColor(props.color?.hexa_num || props.color?.hex) || "#AFA99C",
);

const cardThemeStyle = computed(() => ({
  "--card-color": cardColor.value,
}));

/** Prefer image when available; otherwise use hexa_num / hex. */
const swatchStyle = computed(() => ({
  ...getColorPreviewStyle({
    image: colorImage.value,
    hexa_num: props.color?.hexa_num || props.color?.hex,
  }),
  "--card-color": cardColor.value,
}));

watch(
  () => props.color?.image,
  () => {
    imageFailed.value = false;
  },
);

const onSwatchImageError = () => {
  imageFailed.value = true;
};

const tokenCookie = useCookie("token");
const { getGuestId } = useGuestUser();

const config = computed(() => {
  const headers = {
    lang: locale.value,
  };
  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  }
  return { headers };
});

const toggleFavorite = async () => {
  if (!props.color?.id || favoriteLoading.value) return;

  favoriteLoading.value = true;
  const previous = Boolean(props.color.isFavorite);
  props.color.isFavorite = !previous;

  try {
    const fd = new FormData();
    let url = `favorite-color/${props.color.id}`;

    if (!tokenCookie.value) {
      const guestId = await getGuestId();
      if (!guestId) {
        props.color.isFavorite = previous;
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, config.value);

    if (res.data?.key === "success") {
      successToast(res.data.msg);
      emit("toggle-favorite", props.color.id, props.color.isFavorite);
    } else {
      props.color.isFavorite = previous;
      errorToast(res.data?.msg || t("validation.general_error"));
    }
  } catch (err) {
    props.color.isFavorite = previous;
    console.error(err);
    errorToast(t("validation.general_error"));
  } finally {
    favoriteLoading.value = false;
  }
};
</script>

<style lang="scss" scoped>
.trending-color-card {
  --card-color: #afa99c;
  --card-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --card-primary: #222d5a;

  position: relative;
  height: 100%;
}

.trending-color-card__favorite {
  position: absolute;
  top: 10px;
  inset-inline-start: 10px;
  z-index: 5;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid #e0dce8;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #b5b5b5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  cursor: pointer;
  transition:
    color 0.25s ease,
    border-color 0.25s ease;

  &:hover {
    color: #b3261e;
    border-color: #b3261e;
  }

  &.active {
    color: #b3261e;
    border-color: #b3261e;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.85;
  }
}

.trending-color-card__link {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 4px;
  text-decoration: none;
  color: inherit;
  background: #fff;
  box-shadow: 0 2px 12px rgba(15, 17, 36, 0.1);
}

.trending-color-card__swatch {
  position: relative;
  z-index: 0;
  width: 100%;
  aspect-ratio: 1 / 1.55;
  min-height: clamp(180px, 22vw, 260px);
  overflow: hidden;
  background-color: var(--card-color, #f3f4f6);
  border-radius: 4px 4px 0 0;
}

.trending-color-card__swatch-img {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.trending-color-card__details {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 36px;
  padding: 10px 20px;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.96);
  color: var(--card-primary, #222d5a);
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16);
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, calc(-50% + 8px)) scale(0.96);
  transition:
    opacity 350ms ease,
    transform 350ms var(--card-ease);

  i {
    font-size: 11px;
  }
}

.trending-color-card__meta {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 12px 10px 14px;
  background: #fff;
  text-align: start;
  border-radius: 0 0 4px 4px;
}

.trending-color-card__code {
  color: #98a2b3;
  font-size: 12px;
  font-weight: 400;
  line-height: 1;
}

.trending-color-card__name {
  color: #172033;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.35;
}

@media (hover: hover) and (pointer: fine) {
  .trending-color-card:hover .trending-color-card__details,
  .trending-color-card:focus-within .trending-color-card__details {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .trending-color-card__details {
    transition: none !important;
  }

  .trending-color-card:hover .trending-color-card__details,
  .trending-color-card:focus-within .trending-color-card__details {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}
</style>
