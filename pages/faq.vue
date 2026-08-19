<template>
  <section class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <div class="layout-form edit-profile faq-page__card">
      <div class="header-form">
        <button @click="$router.back()" class="form-icon">
          <font-awesome-icon :icon="['fas', 'arrow-right']" class="icon" />
        </button>
        <h3 class="main-title md fw-700 mb-0">
          {{ $t("Home.Frequently_Asked_Questions") }}
        </h3>
      </div>
      <div class="edit-profile-form">
        <div class="accordFaq justify-content-between mt-5" v-if="isLoading">
          <div
            class="mb-4 d-flex alighn-items-center justify-content-between layout-Faq"
            v-for="i in 4"
            :key="i"
          >
            <Skeleton width="70%" height=".7rem" class="small"></Skeleton>
            <Skeleton width="5%" height=".4rem" class="small"></Skeleton>
          </div>
        </div>

        <div v-else class="accordion" id="faqAccordion">
          <div
            class="accordion-item mb-4 border-0"
            v-for="(item, index) in faqs"
            :key="index"
          >
            <h2 class="accordion-header" :id="`heading${index}`">
              <button
                class="accordion-button collapsed"
                type="button"
                data-bs-toggle="collapse"
                :data-bs-target="`#collapse${index}`"
                aria-expanded="false"
                :aria-controls="`collapse${index}`"
              >
                {{ item.question }}
              </button>
            </h2>

            <div
              :id="`collapse${index}`"
              class="accordion-collapse collapse"
              :aria-labelledby="`heading${index}`"
              data-bs-parent="#faqAccordion"
            >
              <div class="accordion-body">
                {{ item.answer }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
definePageMeta({
  name: "Home.Frequently_Asked_Questions",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([{ labelKey: "Home.FAQ" }]);

const faqs = ref([]);

const isLoading = ref(true);
const { get: getDashboardData } = useDashboardApi();
const FAQ_ENDPOINT = "fqss";
const FAQ_TIMEOUT_MS = 6000;

const normalizeFaqs = (payload) => {
  const data = payload?.data ?? payload;
  const items = Array.isArray(data) ? data : data?.data;

  return Array.isArray(items) ? items : [];
};

const withTimeout = (request) =>
  Promise.race([
    request,
    new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error("FAQ request timed out")),
        FAQ_TIMEOUT_MS,
      );
    }),
  ]);

const applyFaqData = (payload) => {
  faqs.value = normalizeFaqs(payload);
};

const { data: initialFaqs, pending: initialFaqsPending } = await useAsyncData(
  "",
  async () => {
    try {
      return await withTimeout(getDashboardData(FAQ_ENDPOINT));
    } catch {
      return { data: [] };
    }
  },
  {
    server: true,
    lazy: false,
    default: () => ({ data: [] }),
  },
);

if (initialFaqs.value) {
  applyFaqData(initialFaqs.value);
}

isLoading.value = initialFaqsPending.value;

watch(initialFaqs, (payload) => {
  applyFaqData(payload);
  isLoading.value = initialFaqsPending.value;
});

watch(initialFaqsPending, (isPending) => {
  isLoading.value = isPending;
});

const requestURL = useRequestURL();
const route = useRoute();

useBreadcrumbJsonLd(breadcrumbItems);

useInjectJsonLd(
  "faq",
  computed(() =>
    buildFaqPageJsonLd(
      faqs.value,
      toAbsoluteUrl(route.path, requestURL.origin),
    ),
  ),
);
</script>

<style lang="scss" scoped>
.faq-page {
  margin-block: 56px;
}

.faq-page__card {
  max-width: 784px;
  margin-inline: auto;
  width: 100%;
}

.accordion-button {
  background-color: #f1f0fa;
  border: none;
  padding: 15px;
  border-radius: 5px;
  font-size: 16px;
  font-style: normal;
  font-weight: 700;
  &:focus {
    box-shadow: none;
  }
}

.accordion-collapse {
  margin-top: 15px;
  border-radius: 5px !important;
}

.accordion-button::after {
  background-size: 15px;
  margin-right: 0;
  margin-inline-start: auto;
}
</style>
