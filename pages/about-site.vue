<template>
  <div class="about-page">
    <div class="container about-page__container">
      <GlobalBreadcrumb :items="breadcrumbItems" />

      <section class="about-card" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
        <div class="about-card__logo">
          <img
            v-if="pageLogo"
            :src="pageLogo"
            alt="Arabian Paints"
            width="222"
            height="88"
          />
        </div>

        <div class="about-card__header">
          <h1>{{ $t("Global.about_site") }}</h1>
        </div>

        <div
          v-if="!loading"
          class="about-card__content"
          v-html="sanitizeHtml(aboutDisc)"
        ></div>

        <div v-if="loading" class="about-card__loading">
          <div v-for="i in 8" :key="i">
            <Skeleton
              height=".5rem"
              width="80%"
              class="rounded-2 mb-2 mx-auto"
            ></Skeleton>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
    name: "Global.about_site",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.about_site" },
]);

const loading = ref(true);
const { sanitizeHtml } = useSanitizeHtml();
const { locale, t } = useI18n();
const globalStore = useGlobalStore();
const { siteLogoSecondary } = storeToRefs(globalStore);
const pageLogo = computed(
  () => siteLogoSecondary.value || globalStore.siteLogo || "",
);

await globalStore.fetchAdvertisement();

const aboutDisc = ref('');
const { get: getDashboardData } = useDashboardApi();
const applyAboutData = (payload) => {
    if (payload?.key === "success") {
        aboutDisc.value = payload.data || "";
    }
};

const { data: initialAbout, pending: initialAboutPending } = await useAsyncData(
    "about-page",
    async () => JSON.parse(JSON.stringify(await getDashboardData("about"))),
    {
        server: true,
        lazy: false,
    },
);

if (initialAbout.value) {
    applyAboutData(initialAbout.value);
}

loading.value = initialAboutPending.value;

watch(initialAbout, (payload) => {
    applyAboutData(payload);
    loading.value = initialAboutPending.value;
});

watch(initialAboutPending, (isPending) => {
    loading.value = isPending;
});

const requestURL = useRequestURL();
const route = useRoute();

useBreadcrumbJsonLd(breadcrumbItems);

useInjectJsonLd(
  "about",
  computed(() =>
    buildWebPageJsonLd({
      name: t("Global.about_site"),
      url: toAbsoluteUrl(route.path, requestURL.origin),
      description: aboutDisc.value,
      type: "AboutPage",
    }),
  ),
);
</script>

<style lang="scss" scoped>
.about-page {
  min-height: 70vh;
  padding: clamp(34px, 5vw, 84px) 0 clamp(64px, 8vw, 130px);
  background: #fcfcfd;
}

.about-page__container {
  max-width: 1120px;
}

.about-card {
  width: 100%;
  max-width: 1068px;
  margin: 0 auto;
  padding: clamp(34px, 4.5vw, 70px) clamp(24px, 5vw, 70px);
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  border-radius: 24px;
  background: #fcfcfc;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  color: #0f1124;
  text-align: center;
}

.about-card__logo {
  display: flex;
  justify-content: center;
  margin-bottom: 38px;

  img {
    width: min(222px, 60vw);
    height: auto;
    object-fit: contain;
  }
}

.about-card__header {
  margin-bottom: 24px;

  h1 {
    margin: 0;
    color: rgba(15, 17, 36, 0.8);
    font-size: 22px;
    font-weight: 800;
    line-height: 1.35;
  }
}

.about-card__content {
  max-width: 926px;
  margin: 0 auto;
  color: rgba(15, 17, 36, 0.6);
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  text-align: center;

  :deep(*) {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
    text-align: center !important;
  }

  :deep(p) {
    margin: 0 0 10px;
  }

  :deep(p:last-child) {
    margin-bottom: 0;
  }

  :deep(strong),
  :deep(b) {
    color: rgba(15, 17, 36, 0.8);
    font-weight: 800;
  }
}

.about-card__loading {
  max-width: 760px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .about-card {
    border-radius: 18px;
  }

  .about-card__logo {
    margin-bottom: 28px;
  }

  .about-card__content {
    font-size: 14px;
  }
}
</style>

