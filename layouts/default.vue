<template>
  <div class="layout-wrapper">
    <LayoutHeader />

    <main class="main-content" :class="mainContentClass">
      <slot />
    </main>

    <LayoutFooter />
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useRoute } from "#vue-router";

const { t, te, locale } = useI18n();
const route = useRoute();
const { description: routeDescription } = useRouteSeo();
const siteUrl = SITE_URL;
useGlobalJsonLd();
const globalStore = useGlobalStore();
const { siteLogo } = storeToRefs(globalStore);
const canonicalUrl = computed(
  () => `${siteUrl}${route.path === "/" ? "" : route.path}`,
);
const defaultOgImage = computed(() => siteLogo.value || `${siteUrl}/Logo.svg`);
const resolvePageTitle = () => {
  if (route.meta.disableLayoutTitle) return undefined;

  const titleKey = route.meta.titleKey;
  if (typeof titleKey === "string" && titleKey && te(titleKey)) {
    return t(titleKey);
  }

  // Some pages set `name` to an i18n key (e.g. "Global.notifications").
  const routeName = route.name != null ? String(route.name) : "";
  const bareName = routeName.replace(/-(ar|en)$/, "");
  if (bareName && te(bareName)) {
    return t(bareName);
  }

  return undefined;
};
const normalizedPath = computed(() => {
  const pathWithoutLocale = route.path.replace(/^\/(ar|en)(?=\/|$)/, "");
  return pathWithoutLocale || "/";
});
const mainContentClass = computed(() => {
  const isHomePage = normalizedPath.value === "/";
  const isColorsPage =
    normalizedPath.value === "/colors" ||
    normalizedPath.value.startsWith("/colors/");
  const hasPagePadding = !isHomePage && !isColorsPage;
  const flushStart = route.meta.flushMainStart === true || isHomePage;
  const flushEnd = route.meta.flushMainEnd === true || isHomePage;

  return {
    "main-content--page-padding": hasPagePadding,
    "main-content--flush-start": flushStart,
    "main-content--flush-end": flushEnd,
  };
});
useHead(() => {
  const pageTitle = resolvePageTitle();
  return {
    title: pageTitle,
    link: [{ key: "canonical", rel: "canonical", href: canonicalUrl.value }],
    meta: [
      {
        key: "description",
        name: "description",
        content: routeDescription.value,
      },
      {
        key: "og:title",
        property: "og:title",
        content: pageTitle || "Arabian Paints",
      },
      {
        key: "og:description",
        property: "og:description",
        content: routeDescription.value,
      },
      { key: "og:url", property: "og:url", content: canonicalUrl.value },
      {
        key: "og:image",
        property: "og:image",
        content: defaultOgImage.value,
      },
      {
        key: "twitter:title",
        name: "twitter:title",
        content: pageTitle || "Arabian Paints",
      },
      {
        key: "twitter:description",
        name: "twitter:description",
        content: routeDescription.value,
      },
      {
        key: "twitter:image",
        name: "twitter:image",
        content: defaultOgImage.value,
      },
    ],
  };
});

const nuxtApp = useNuxtApp();
const loading = ref(true);
nuxtApp.hook("page:start", () => {
  loading.value = true;
});
nuxtApp.hook("page:finish", () => {
  loading.value = false;
});
</script>

<style scoped>
.layout-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  position: relative;
  max-width: 100%;
  overflow-x: clip;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-width: 100%;
  min-width: 0;
  overflow-x: clip;
}

/* .main-content--page-padding {
  padding-block: clamp(24px, 3.3vw, 48px);
} */

.main-content--flush-start {
  padding-top: 0;
}

.main-content--flush-end {
  padding-bottom: 0;
}

.main-content--flush-start.main-content--flush-end {
  padding-block: 0;
}

@media (max-width: 575px) {
  /* .main-content--page-padding {
    padding-block: 18px 32px;
  } */

  .main-content--flush-start {
    padding-top: 0;
  }
}
</style>
