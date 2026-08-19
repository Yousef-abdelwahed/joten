<template>
  <div>
    <div
      class="text-section aos-init aos-animate"
      data-aos="fade-up"
      data-aos-delay="200"
    >
      <h1 class="main-title lg bold lg mb-4 text-center">
        {{ $t("products.brands") }}
      </h1>
      <h3 class="desc text-center with-shape">
        {{ $t("products.brands_desc") }}
      </h3>
    </div>

    <HomeSlider
      :loading="loading"
      :slider="brands || []"
      :responsiveOptions="responsiveOptions"
      :numVisible="6"
      :numScroll="6"
      :noDataText="$t('NoData.no_brands')"
      :disableRouting="true"
    />
  </div>
</template>

<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  brands: { type: Array, default: () => [] },
  responsiveOptions: { type: Array, default: () => [] },
});
</script>


