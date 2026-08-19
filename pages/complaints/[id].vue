<template>
  <section class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />
    <div class="layout-form custom-width edit-profile mb-5">
      <div class="header-form">
        <button class="form-icon" @click="$router.back()">
          <i class="fa-solid fa-arrow-right"></i>
        </button>
        <h3 class="main-title md fw-700 mb-0">{{ $t('complaintDetails') }}</h3>
      </div>
      <div class="edit-profile-form text-start">
        <template v-if="isLoading">
          <div class="skeleton skeleton-heading"></div>
          <div class="skeleton skeleton-paragraph"></div>
          <div class="skeleton skeleton-heading"></div>
          <div class="skeleton skeleton-paragraph"></div>
          <div class="skeleton skeleton-heading"></div>
          <div class="skeleton skeleton-paragraph"></div>
        </template>
        <template v-else>
          <h5 class="text-head fw-bold">{{ $t('complaintsAddress') }}</h5>
          <p class="text-muted mb-4">
              {{ complaint?.title}}
          </p>
          <h5 class="text-head fw-bold">{{ $t('complaintNumber') }}</h5>
          <p class="text-muted mb-4">
            {{ complaint?.complaint_num}}
          </p>
          <template v-if="managementReply">
            <h5 class="text-head fw-bold">{{ $t('ManagementReply') }}</h5>
            <p class="text-muted mb-0">
              {{ managementReply }}
            </p>
          </template>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup>
definePageMeta({
  name: "complaintDetails",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "MyAcount.complaints", to: "/complaints" },
  { labelKey: "complaintDetails" },
]);

const { response } = responseApi();

const axios = useApi();
import { useRoute } from 'vue-router';
const route = useRoute();
const router = useRouter();

// toast
const { successToast, errorToast } = toastMsg();
const store = useAuthStore();
const { token } = storeToRefs(store);
import { useI18n } from 'vue-i18n';
const { t } = useI18n({ useScope: 'global' });

const { locale } = useI18n();
// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${useCookie("token").value}`,
      lang: locale.value,
    },
  };
});

const isLoading = ref(true);

const complaint = ref({});

const managementReply = computed(() => {
  const reply =
    complaint.value?.complaint_replay?.replay ||
    complaint.value?.complaint_replay?.reply ||
    complaint.value?.complaint_reply?.replay ||
    complaint.value?.complaint_reply?.reply ||
    "";

  return String(reply).trim();
});

const getComplaint = async () => {
  isLoading.value = true;
  try {
    const res = await axios.get(
      `complaint-details/${route.params.id}`,
      config.value,
    );
    if (response(res) == "success") {
      complaint.value = res.data.data;
    }
  } catch (err) {
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  getComplaint();
});
</script>

<style scoped lang="scss">
.faq {
  padding: 30px;
  flex-direction: column;
  align-items: center;
  border-radius: 24px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  background: #fff;
}
.faq h3 {
  color: rgba(0, 0, 0, 0.6);
  text-align: center;
  
  font-size: 1.5rem;
  font-weight: 700;
}
.btn-back {
  padding: 6px 8px;
  border-radius: 50px;
  background: rgba(135, 206, 235, 0.08);
  color: rgba(135, 206, 235, 1);
  font-size: 1.2rem;
  transition: all 0.3s ease-in-out;
}
.border-bottom-section {
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.16);
}
.text-head {
  color: var(--Color-Style-Primary, #222D5A);
  text-align: right;
  
  font-size: 16px;
  font-weight: 700;
}

/* أنماط الـ Skeleton Loader */
.skeleton {
  background-color: #e2e2e2;
  border-radius: 4px;
  animation: skeleton-loading 1s ease-in-out infinite alternate;
  margin-bottom: 10px;
}
@keyframes skeleton-loading {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.5;
  }
}
.skeleton-heading {
  height: 20px;
  width: 50%;
  margin: 10px 0;
}
.skeleton-paragraph {
  height: 14px;
  width: 100%;
  margin: 10px 0;
}
</style>
