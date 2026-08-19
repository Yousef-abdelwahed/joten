<template>
  <ProductsListing />
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  titleKey: "Titles.featured_products",
});

const route = useRoute();
const requestURL = useRequestURL();
const { locale } = useI18n({ useScope: "global" });

const categoryId = computed(() => {
  const raw = route.params.id;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return String(value || "").trim();
});

if (!categoryId.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Category not found",
    fatal: true,
  });
}

const canonicalUrl = computed(() =>
  toAbsoluteUrl(
    withLocalePath(`/category/${categoryId.value}`, locale.value),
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
