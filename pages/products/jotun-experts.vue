<template>
  <ProductsListing />
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  titleKey: "Titles.featured_products",
});

const requestURL = useRequestURL();
const { locale } = useI18n({ useScope: "global" });

const canonicalUrl = computed(() =>
  toAbsoluteUrl(
    withLocalePath("/products/jotun-experts", locale.value),
    requestURL.origin,
  ),
);

useSeoMeta({
  ogType: "website",
  ogUrl: canonicalUrl,
});

useHead({
  link: [
    {
      rel: "canonical",
      href: canonicalUrl,
    },
  ],
});
</script>
