<template>
  <div class="container ourWorks">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <sectionHead
      :title="$t('Home.our_work')"
      :description="our_work_header"
      :isLoading="loading"
    />

    <div class="works-list row" v-if="!loading">
      <div
        class="col-lg-4 col-xl-3 col-md-6"
        v-for="(work, index) in works"
        :key="index"
      >
        <worksCard
          :title="work.title"
          :description="work.description"
          :image="work.image"
          :showReadMore="true"
          @click="openPopup(work)"
        />
      </div>
    </div>

    <div class="skeleton-wrapper" v-if="loading">
      <div class="works-list row justify-content-space-between">
        <div class="col-lg-4 col-xl-3 col-md-6 mb-4" v-for="i in 4" :key="i">
          <div class="w-98 border-work">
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

    <GlobalNoData
      v-if="!works?.length && !loading"
      :noData_text="$t('NoData.no_Works')"
    />

    <!-- start to popup -->
    <Dialog
      v-model:visible="showPopup"
      modal
      :draggable="false"
      class="custum_dialog_width"
      dismissableMask="true"
    >
      <div class="text-center">
        <p class="main-title mb-4">{{ selectedDescription }}</p>
      </div>
    </Dialog>
    <!-- end to popup -->
  </div>
</template>
<script setup>
definePageMeta({
  name: "Home.our_work",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.our_work" },
]);

const works = ref([]);
const showPopup = ref(false);
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });
const loading = ref(true);
const axios = useApi();
const { locale } = useI18n();
const our_work_header = ref(null);
const selectedDescription = ref("");

const openPopup = (work) => {
  selectedDescription.value = work.description;
  showPopup.value = true;
};

const { data: worksResponse, pending: worksPending } = await useAsyncData(
  () => `our-works-${locale.value}`,
  async () => {
    try {
      const response = await axios.get("our-works", {
        headers: { lang: locale.value },
      });
      return response.data?.data || {};
    } catch {
      return {};
    }
  },
  { default: () => ({}) },
);

watch(
  worksResponse,
  (payload) => {
    our_work_header.value = payload?.our_work_header || null;
    works.value = Array.isArray(payload?.our_works?.data)
      ? payload.our_works.data
      : [];
  },
  { immediate: true },
);

watch(worksPending, (pending) => {
  loading.value = pending;
}, { immediate: true });
</script>
<style scoped lang="scss">
.work-card {
  margin-bottom: 15px;
}
.ourWorks {
  margin-bottom: 100px;
}
.skeleton-wrapper {
  width: 100%;
}

.skeleton {
  background-color: #e2e2e2;
  border-radius: 5px;
  position: relative;
  overflow: hidden;
  margin-bottom: 10px;
}

.skeleton::after {
  content: "";
  position: absolute;
  top: 0;
  left: -150px;
  height: 100%;
  width: 150px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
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
.border-work {
  border: 1px solid #e2e2e2;
  border-radius: 24px;
}
.w-98 {
  width: 98%;
}
.justify-content-space-between {
  justify-content: space-between;
}
</style>
