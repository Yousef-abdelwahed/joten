<template>
  <div>
    <HomeBanner
      :banner="banner"
      :bannerMobile="bannerMobile"
      :loading="loading"
    />

    <HomeStaticProduct :grid-items="gridItems" :loading="loading" />

    <div class="container">
      <div v-if="loading" class="text-section skeleton-wrapper">
        <div class="skeleton skeleton-main-title"></div>
        <div class="skeleton skeleton-desc"></div>
      </div>

      <div
        v-else
        class="text-section aos-init aos-animate"
        data-aos="fade-up"
        data-aos-delay="200"
      >
        <h1 class="main-title lg bold lg mb-4 text-center">
          {{ categoriesSection.header || t("Home.all_sections") }}
        </h1>

        <h2
          v-if="categoriesSection.description || !categoriesSection.header"
          class="desc text-center with-shape"
        >
          {{ categoriesSection.description || $t("Home.every_wall") }}
        </h2>
      </div>
    </div>

    <HomeSlider
      :loading="loading"
      :slider="sliderData"
      :responsiveOptions="responsiveOptions"
      :noDataText="$t('NoData.no_Sections')"
      :numVisible="6"
      :numScroll="6"
    />

    <HomeBannerText :banners="homeBanner1" :loading="loading" />

    <HomeFeaturedPalette
      :header="trendyColors.header"
      :description="trendyColors.description"
      :tabs="trendyColors.tabs"
      :palettes="trendyColors.palettes"
      :loading="loading"
    />

    <div class="container">
      <div
        class="text-section aos-init aos-animate"
        data-aos="fade-up"
        data-aos-delay="200"
      >
        <h2 class="main-title with-shape lg bold lg mb-4 text-center">
          {{ specialProducts.header || $t("Home.special_products") }}
        </h2>
        <p
          v-if="specialProducts.description"
          class="desc text-center with-shape"
        >
          {{ specialProducts.description }}
        </p>
      </div>
    </div>

    <div class="container">
      <ProductsProduct
        :products="specialProducts.data"
        :loading_products="loading"
        with-pagination
      />
    </div>

    <div v-if="dustProducts.data.length" class="container">
      <div
        class="text-section aos-init aos-animate"
        data-aos="fade-up"
        data-aos-delay="200"
      >
        <h2 class="main-title with-shape lg bold lg mb-4 text-center">
          {{ dustProducts.header }}
        </h2>
        <p v-if="dustProducts.description" class="desc text-center with-shape">
          {{ dustProducts.description }}
        </p>
      </div>
    </div>

    <div v-if="dustProducts.data.length" class="container">
      <ProductsProduct
        :products="dustProducts.data"
        :loading_products="loading"
        with-pagination
      />
    </div>

    <HomeFashionBanner
      :offer="activeOffer"
      :section-header="offers.header"
      :section-description="offers.description"
      :loading="loading"
    />

    <HomePromoStrip
      :banners="homeBanner2"
      :title="t('Home.installment_promo')"
      variant="brown"
    />
    <HomeShopByRoom
      :header="suitablePlaces.header"
      :description="suitablePlaces.description"
      :places="suitablePlaces.data"
      :loading="loading"
    />
    <HomePromoStrip
      :banners="homeBanner3"
      :title="t('Home.free_shipping_promo')"
      variant="green"
    />

    <HomePartners
      :header="partnersSection.header"
      :description="partnersSection.description"
      :partners="partnersSection.data"
      :loading="loading"
    />

    <HomeBranchesMap :address-section="addressSection" :loading="loading" />

    <div class="container">
      <div
        class="text-section aos-init aos-animate"
        data-aos="fade-up"
        data-aos-delay="200"
      >
        <h2 class="main-title with-shape lg bold lg mb-4 text-center">
          {{ faqSection.header || $t("Home.FAQ") }}
        </h2>
        <p v-if="faqSection.description" class="desc text-center with-shape">
          {{ faqSection.description }}
        </p>
      </div>
    </div>

    <HomeFAQ :FAQ="faqSection.data" :loading="loading" />

    <ProductReviews
      v-if="ratesSection.data.length"
      :label="ratesSection.label"
      :header="ratesSection.header"
      :description="ratesSection.description"
      :reviews="ratesSection.data"
      :loading="loading"
      :all-reviews-loaded="true"
      :show-comments="false"
    />

    <HomeSmsSubscription
      :header="smsAdvertisement.header"
      :description="smsAdvertisement.description"
      :features="smsAdvertisement.features"
      :loading="loading"
    />
  </div>
</template>

<script setup>
import ProductReviews from "@/components/products/detail/ProductReviews.vue";
import { useI18n } from "vue-i18n";

useSeoMeta({
  title: "شركة الأصباغ العربية | ألوان تدوم طويلاً",
  description:
    "شركة الأصباغ العربية تقدم حلول دهانات احترافية بجودة عالية وثبات ألوان يدوم، مع تشكيلة واسعة تناسب المشاريع السكنية والتجارية بأفضل المعايير",
  ogTitle: "Arabian Paints Company | Long-Lasting Colors",
  ogDescription:
    "Arabian Paints Company offers professional paint solutions with high quality and long-lasting color durability, featuring a wide range of options suitable for residential and commercial projects in line with the highest standard",
  twitterTitle: "Arabian Paints Company | Long-Lasting Colors",
  twitterDescription:
    "Arabian Paints Company offers professional paint solutions with high quality and long-lasting color durability, featuring a wide range of options suitable for residential and commercial projects in line with the highest standard",
});

definePageMeta({
  titleKey: "Titles.home",
});

const { t } = useI18n({ useScope: "global" });

const {
  loading,
  banner,
  bannerMobile,
  gridItems,
  categoriesSection,
  homeBanner1,
  trendyColors,
  specialProducts,
  dustProducts,
  offers,
  homeBanner2,
  suitablePlaces,
  homeBanner3,
  partnersSection,
  addressSection,
  faqSection,
  ratesSection,
  smsAdvertisement,
} = await useHomePageData();

const sliderData = computed(() =>
  (categoriesSection.value.data || []).map((category) => ({
    id: category.id,
    name: category.name,
    image: category.image,
  })),
);

const activeOffer = computed(() => offers.value.data?.[0] || null);
const responsiveOptions = ref([
  {
    breakpoint: "1100px",
    numVisible: 5,
    numScroll: 5,
  },
  {
    breakpoint: "800px",
    numVisible: 4,
    numScroll: 4,
  },
  {
    breakpoint: "550px",
    numVisible: 3,
    numScroll: 3,
  },
  {
    breakpoint: "350px",
    numVisible: 2,
    numScroll: 2,
  },
]);
</script>

<style lang="scss" scoped>
.banner-home {
  height: 615px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  @media (max-width: 768px) {
    height: 450px;
  }

  @media (max-width: 550px) {
    height: 300px;
  }
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

.skeleton {
  background: #f6f7f8;
  background-image: linear-gradient(
    90deg,
    #f6f7f8 25%,
    #eaeaea 50%,
    #f6f7f8 75%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite linear;
}

.skeleton-main-title {
  width: 60%;
  height: 2.5rem;
  margin: 0 auto 1rem;
  border-radius: 4px;
}

.skeleton-desc {
  width: 40%;
  height: 1.5rem;
  margin: 0 auto;
  border-radius: 4px;
}
</style>
