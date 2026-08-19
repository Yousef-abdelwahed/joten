<template>
  <ColorsTrendingColorsView />
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  titleKey: "Home.colors",
  meta: {
    flushMainStart: true,
    flushMainEnd: true,
  },
});
</script>
