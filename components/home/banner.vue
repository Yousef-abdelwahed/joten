<template>
  <div class="banner-container position-relative">
    <!-- start to home banner -->
    <!-- Video Banner -->
    <div
      v-if="isVideo && banner?.length && !loading"
      class="banner-home banner-home--desktop"
    >
      <video
        class="banner-video"
        :src="banner"
        autoplay
        muted
        loop
        playsinline
        aria-label="Arabian Paints home banner"
      ></video>
    </div>

    <div
      v-if="isVideo && banner?.length && !loading"
      class="banner-home banner-home--mobile"
    >
      <video
        class="banner-video"
        :src="bannerMobile || banner"
        autoplay
        muted
        loop
        playsinline
        aria-label="Arabian Paints home banner"
      ></video>
    </div>

    <div
      v-if="!isVideo && banner?.length && !loading"
      class="banner-home banner-home--desktop"
    >
      <img
        :src="banner"
        alt="Arabian Paints home banner"
        class="banner-image"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
    </div>

    <div
      v-if="!isVideo && banner?.length && !loading"
      class="banner-home banner-home--mobile"
    >
      <img
        :src="bannerMobile || banner"
        alt="Arabian Paints home banner"
        class="banner-image"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
    </div>
    <!-- start to no data  -->

    <GlobalNoData
      class="banner-home-no-data"
      :noData_text="$t('NoData.no_images')"
      v-if="!loading && !banner?.length"
    />

    <div
      v-if="!banner?.length && loading"
      class="banner-skeleton position-relative d-flex align-items-center justify-content-center"
    >
      <!-- <img  loading="lazy" src="@/assets/images/logo.svg" alt="image" class="login_logo sm position"> -->
      <img
        v-if="siteLogo && loading"
        :src="siteLogo"
        alt="Arabian Paints"
        decoding="async"
        style="max-width: 150px"
        width="150"
        height="42"
      />
      <Skeleton
        v-if="loading && !siteLogo"
        class="rounded-2 skeleton-logo mr-7"
      />
    </div>

    <!-- start to search -->
    <!-- <HomeSearch v-if="!loading && banner?.length && isHomePage" /> -->
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
const props = defineProps({
  banner: {
    type: String,
    default: "",
  },
  bannerMobile: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    required: true,
  },
});

// Check if current page is home page
const route = useRoute();

const { advertisement, siteLogo } = storeToRefs(useGlobalStore());

// const isHomePage = computed(() => {
//   return route.path === '/';
// });

// Check if banner is video
const isVideo = computed(() => {
  if (!props.banner || typeof props.banner !== "string") return false;
  return props.banner.toLowerCase().includes(".mp4");
});
</script>

<style lang="scss" scoped>
.banner-home {
  height: 615px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  overflow: hidden;
  @media (max-width: 768px) {
    height: 450px;
  }
  @media (max-width: 550px) {
    height: 300px;
  }

  &--desktop {
    display: none;
    @media (min-width: 768px) {
      display: block;
    }
  }

  &--mobile {
    display: block;
    @media (min-width: 768px) {
      display: none;
    }
  }
}

.banner-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.banner-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.login_logo {
  max-width: 240px;

  &.sm {
    max-width: 170px;
    @media screen and (max-width: 550px) {
      max-width: 140px;
    }
  }

  &.position {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 10;
  }
}

.banner-home-no-data {
  margin-bottom: 100px;
  @media (max-width: 800px) {
    margin-bottom: 60px;
  }
  @media (max-width: 550px) {
    margin-bottom: 40px;
  }
}
.banner-skeleton {
  height: 615px;
  background: linear-gradient(90deg, #eeeeee, #dddddd, #eeeeee);
  background-size: 400% 100%;
  animation: skeleton-loading 1.4s ease infinite;
  @media (max-width: 768px) {
    height: 450px;
  }
  @media (max-width: 550px) {
    height: 300px;
  }
}

@keyframes skeleton-loading {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: -100% 0;
  }
}

.banner-home-no-data {
  margin-bottom: 100px;
  @media (max-width: 800px) {
    margin-bottom: 60px;
  }
  @media (max-width: 550px) {
    margin-bottom: 40px;
  }
}
</style>
