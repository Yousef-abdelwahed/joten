<template>
  <div class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <div class="card-details">
      <div v-if="!articale" class="skeleton-wrapper">
        <div class="skeleton skeleton-img"></div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text" v-for="n in 3" :key="n"></div>
      </div>

      <div v-else class="w-100">
        <img
          :src="articale.image"
          :alt="articale.title || 'Article image'"
          class="w-full h-full object-cover cardImage"
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
        <div class="p-6">
          <h1 class="mb-3">{{ articale.title }}</h1>
          <div class="row mb-4 gap-3">
            <div class="row gap-2 w-fit">
              <span class="w-fit">
                <img class="icon" src="@/assets/images/iconamoon_clock-fill.svg" alt="" loading="lazy" />
              </span>
              <span class="w-fit">{{ articale.time }}</span>
            </div>
            <div class="row gap-2 w-fit">
              <span class="w-fit">
                <img class="icon" src="@/assets/images/lets-icons_date-range-duotone.svg" alt="" loading="lazy" />
              </span>
              <span class="w-fit">{{ articale.date }}</span>
            </div>
          </div>
          <p class="leading-relaxed text-justify" v-html="sanitizeHtml(articale.description)"></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale, t } = useI18n({ useScope: "global" });
const route = useRoute();
const { sanitizeHtml } = useSanitizeHtml();
const { get: getDashboardData } = useDashboardApi();

const articale = ref(null);

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Home.Articles", to: "/articles" },
  { label: articale.value?.title },
]);

const applyArticleData = (payload) => {
  if (payload?.key === "success") {
    articale.value = payload.data || null;
  }
};

const { data: initialArticle } = await useAsyncData(
  `article-details-${route.params.id}-${locale.value}`,
  async () =>
    JSON.parse(
      JSON.stringify(
        await getDashboardData(`article-details/${route.params.id}`, {
          headers: { lang: locale.value },
        }),
      ),
    ),
  {
    server: true,
    lazy: false,
  },
);

if (initialArticle.value) {
  applyArticleData(initialArticle.value);
}

watch(initialArticle, applyArticleData);

const plainText = (value = "") =>
  value.toString().replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

useSeoMeta({
  title: computed(() => articale.value?.title || undefined),
  description: computed(() => plainText(articale.value?.description || "") || undefined),
  ogTitle: computed(() => articale.value?.title || undefined),
  ogDescription: computed(() => plainText(articale.value?.description || "") || undefined),
  ogImage: computed(() => articale.value?.image || undefined),
});

const requestURL = useRequestURL();

useBreadcrumbJsonLd(breadcrumbItems);

useInjectJsonLdList(
  computed(() => {
    const article = articale.value;
    if (!article?.title) return [];

    const articleUrl = toAbsoluteUrl(route.path, requestURL.origin);
    const storeName =
      t("ArabianCommercialPaintsCompany") ||
      "Arabian Commercial Paints Company";
    const description = plainText(article.description || "");

    return [
      {
        key: "article-webpage",
        schema: buildWebPageJsonLd({
          name: article.title,
          url: articleUrl,
          description,
        }),
      },
      {
        key: "article",
        schema: buildArticleJsonLd({
          headline: article.title,
          url: articleUrl,
          description,
          image: article.image,
          datePublished: article.date,
          authorName: storeName,
        }),
      },
    ];
  }),
);
</script>

<style scoped lang="scss">
.card-details {
  margin-bottom: 50px;
  border-radius: 15px;
  background: var(--Color-Style-White, #fcfcfc);
  box-shadow: 0px 0.2px 4px 0px rgba(0, 0, 0, 0.25);
  display: flex;
  padding: 30px 64px 72px 64px;
  justify-content: center;
  align-items: center;

  @media (max-width: 768px) {
    padding: 25px 15px;
  }

  .cardImage {
    height: 520px;
    width: 100%;
    margin-bottom: 20px;
    border-radius: 15px;

    @media (max-width: 768px) {
      height: 300px;
    }

    @media (max-width: 380px) {
      height: 230px;
    }
  }

  h1 {
    color: var(--Color-Style-Dark, #0f1124);
    text-align: start;
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
  }

  p {
    color: var(--Color-Style-Dark, #0f1124);
    font-size: 16px;
    font-style: normal;
    font-weight: 500;
    line-height: 164%;
  }
}

.w-fit {
  width: fit-content;
}

.skeleton-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.skeleton {
  background-color: #e2e2e2;
  position: relative;
  overflow: hidden;
  border-radius: 5px;
  margin-bottom: 10px;
}

.skeleton::after {
  content: "";
  position: absolute;
  top: 0;
  left: -150px;
  height: 100%;
  width: 150px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% {
    left: -150px;
  }
  100% {
    left: 100%;
  }
}

.skeleton-img {
  width: 100%;
  height: 420px;
  margin: 25px;

  @media (max-width: 768px) {
    height: 300px;
  }

  @media (max-width: 380px) {
    height: 230px;
  }
}

.skeleton-title {
  width: 60%;
  height: 24px;
}

.skeleton-text {
  width: 100%;
  height: 16px;
}
</style>
