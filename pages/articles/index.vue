<template>
  <div class="container ourWorks">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <sectionHead
      :title="$t('Global.our_articales_desc')"
      :description="articles_header"
      :isLoading="loading"
    />
    <div class="skeleton-wrapper" v-if="loading">
    <div class="row">
        <div class="col-lg-3 col-md-6" v-for="i in 4" :key="i">
          <div class="works-list">
            <div class="card-image">
              <div class="skeleton skeleton-img"></div>
            </div>
            <div class="card-content">
              <div class="skeleton skeleton-title"></div>
              <div class="skeleton skeleton-text"></div>
            </div>
            <div class="card-footer">
              <div class="skeleton skeleton-btn"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row" v-else>

      <div
        class="col-lg-3 col-md-6 mb-4"
        v-for="(articale, index) in articales"
        :key="index"
      >
        <worksCard
          :title="articale.title"
          :description="articale.description"
          :image="articale.image"
          :link="`/articles/${articale.id}`"
        />
      </div>
    </div>
    <GlobalNoData v-if="!articales?.length && !loading" :noData_text="$t('NoData.no_articales')" />

  </div>
</template>

<script setup>
import cardImage from "/images/cardImage.jfif";
const articales = ref([]);
const articles_header = ref(null);
import { useI18n } from 'vue-i18n';
const { t } = useI18n({ useScope: 'global' });

const { locale } = useI18n();
const loading = ref(true);

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.Articles" },
]);

definePageMeta({
  name: "MyAcount.articles",
});
const { get: getDashboardData } = useDashboardApi();
const applyArticlesData = (payload) => {
  if (payload?.key !== "success") return;

  articales.value = payload?.data?.articles?.data || [];
  articles_header.value = payload?.data?.articles_header || null;
};

const { data: initialArticles, pending: initialArticlesPending } = await useAsyncData(
  `articles-page-${locale.value}`,
  async () => JSON.parse(JSON.stringify(await getDashboardData("our-articles"))),
  {
    server: true,
    lazy: false,
  },
);

if (initialArticles.value) {
  applyArticlesData(initialArticles.value);
}

loading.value = initialArticlesPending.value;

watch(initialArticles, (payload) => {
  applyArticlesData(payload);
  loading.value = initialArticlesPending.value;
});

watch(initialArticlesPending, (isPending) => {
  loading.value = isPending;
});
</script>
<style scoped lang="scss">
.ourWorks {
  margin-bottom: 80px;
  @media (max-width: 768px) {
    margin-bottom: 50px;
  }
}
.skeleton-wrapper {
  width: 100%;
  .works-list {
    border: 1px solid #e2e2e2;
    border-radius: 24px;
  }
}

.skeleton {
  background-color: #e2e2e2;
  border-radius: 5px;
  position: relative;
  overflow: hidden;
  margin-bottom: 10px;
}

.skeleton::after {
  content: '';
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
  height: 200px;
  border-radius: 24px 24px 0 0;
}

.skeleton-title {
  width: 60%;
  height: 24px;
  margin: 20px auto;
}

.skeleton-text {
  width: 90%;
  height: 16px;
  margin: 10px auto;
}

.skeleton-btn {
  width: 50%;
  height: 40px;
  margin: 20px auto;
  border-radius: 8px;
}

</style>
