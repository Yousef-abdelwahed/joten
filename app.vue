<template>
  <div>
    <NuxtLayout>
      <NuxtPage /> <!-- this Nuxtpage is = Routerview in Nuxt3-->
    </NuxtLayout>
    <Toast />
  </div>
</template>

<script setup>

import { useI18n } from "vue-i18n";

const { locale } = useI18n();
const route = useRoute();
const globalStore = useGlobalStore();
const { siteLogo } = storeToRefs(globalStore);
const langCookie = useCookie("lang", {
  default: () => "ar",
  sameSite: "lax",
  path: "/",
});

const activeUrlLocale = computed(() => {
  return getPathLocale(route.path) || langCookie.value || locale.value || "ar";
});

// Fetch shared branding during SSR so header/footer hydrate from the same
// Pinia state instead of each component requesting it again in the browser.
await useAsyncData(
  () => `site-advertisement-${activeUrlLocale.value}`,
  () => globalStore.fetchAdvertisement(),
  { default: () => null },
);

useHead(() => ({
  htmlAttrs: {
    lang: activeUrlLocale.value,
    dir: activeUrlLocale.value === "ar" ? "rtl" : "ltr",
    class:
      activeUrlLocale.value === "ar"
        ? "html_direction dir-rtl"
        : "html_direction dir-ltr",
  },
  link: siteLogo.value
    ? [{ key: "icon", rel: "icon", type: "image/png", href: siteLogo.value }]
    : [],
}));

watch(
  activeUrlLocale,
  (newLocale) => {
    if (locale.value !== newLocale) {
      locale.value = newLocale;
    }

    if (langCookie.value !== newLocale) {
      langCookie.value = newLocale;
    }

    if (import.meta.client) {
      localStorage.setItem("locale", newLocale);
    }
  },
  { immediate: true },
);

onMounted(async () => {
  const tokenCookie = useCookie("token");
  const { initializeGuest } = useGuestUser();
  if (!tokenCookie.value) {
    try {
      await initializeGuest();
    } catch (error) {
      console.error("Failed to initialize guest:", error);
    }
  }
});

</script>
