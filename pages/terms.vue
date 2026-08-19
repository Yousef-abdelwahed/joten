<template>
  <div class="terms-page">
    <div class="container terms-page__container">
      <GlobalBreadcrumb :items="breadcrumbItems" />

      <section class="terms-card" dir="rtl">
        <div class="terms-card__logo">
          <img
            v-if="pageLogo"
            :src="pageLogo"
            alt="Arabian Paints"
            width="222"
            height="88"
          />
        </div>

        <div class="terms-card__header">
          <h1>{{ $t("Auth.terms_and_conditions") }}</h1>
          <p>{{ introText }}</p>
        </div>

        <div
          v-if="!loading"
          class="terms-card__content"
          v-html="sanitizeHtml(terms?.data)"
        ></div>

        <div v-if="loading" class="terms-card__loading">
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
definePageMeta({
  name: "Auth.terms_and_conditions",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([{ labelKey: "Home.terms" }]);

const loading = ref(true);
const { sanitizeHtml } = useSanitizeHtml();
const globalStore = useGlobalStore();
const { siteLogoSecondary } = storeToRefs(globalStore);
const pageLogo = computed(
  () => siteLogoSecondary.value || globalStore.siteLogo || "",
);

await globalStore.fetchAdvertisement();

const terms = ref("");
const { get: getDashboardData } = useDashboardApi();
const introText = computed(
  () =>
    terms.value?.description ||
    terms.value?.title ||
    "هذا النص هوا مثال لنص يمكن أن يستبدل في نفس المساحة",
);
const applyTermsData = (payload) => {
  if (payload?.key === "success") {
    terms.value = payload;
  }
};

const { data: initialTerms, pending: initialTermsPending } = await useAsyncData(
  "terms-page",
  async () => JSON.parse(JSON.stringify(await getDashboardData("terms"))),
  {
    server: true,
    lazy: false,
  },
);

if (initialTerms.value) {
  applyTermsData(initialTerms.value);
}

loading.value = initialTermsPending.value;

watch(initialTerms, (payload) => {
  applyTermsData(payload);
  loading.value = initialTermsPending.value;
});

watch(initialTermsPending, (isPending) => {
  loading.value = isPending;
});

</script>

<style lang="scss" scoped>
.terms-page {
  min-height: 70vh;
  background: #fcfcfd;
}

.terms-page__container {
  max-width: 1120px;
}

.terms-card {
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

.terms-card__logo {
  display: flex;
  justify-content: center;
  margin-bottom: 38px;

  img {
    width: min(222px, 60vw);
    height: auto;
    object-fit: contain;
  }
}

.terms-card__header {
  margin-bottom: 24px;

  h1 {
    margin: 0 0 18px;
    color: rgba(15, 17, 36, 0.8);
    font-size: 22px;
    font-weight: 800;
    line-height: 1.35;
  }

  p {
    margin: 0;
    color: rgba(15, 17, 36, 0.6);
    font-size: 16px;
    font-weight: 500;
    line-height: 1.6;
  }
}

.terms-card__content {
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
}

.terms-card__loading {
  max-width: 760px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .terms-card {
    border-radius: 18px;
  }

  .terms-card__logo {
    margin-bottom: 28px;
  }

  .terms-card__content,
  .terms-card__header p {
    font-size: 14px;
  }
}
</style>
