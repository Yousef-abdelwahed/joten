<template>
  <section class="container padding_top">
    <GlobalBreadcrumb :items="breadcrumbItems" />
    <div class="layout-form custom-width edit-profile">

      <div class="header-form">
        <button @click="$router.back()" class="form-icon">
          <font-awesome-icon :icon="['fas', 'arrow-right']" class="icon" />
        </button>
        <h3 class="main-title md fw-700 mb-0">{{$t('MyAcount.complaints')}}</h3>
      </div>

      <div class="edit-profile-form">
        
        <div v-if="isLoading && complaints.length == 0">
          <div v-for="n in 3" :key="n" class="skeleton-card">
            <div class="skeleton-header"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line short"></div>
          </div>
        </div>
  
        <div v-else-if="!isLoading && complaints.length > 0">
          <div
            class="d-flex justify-content-center align-items-center bg-light mb-4 pointer"
            v-for="(complaint, index) in complaints"
            @click.prevent="openComplaint(complaint)"
            :key="index"
          >
            <div class="card w-100">
              <div class="card-body text-end">
                <div class="d-flex justify-content-between">
                  <span class="text-muted">{{ $t('userName') }} :</span>
                  <span class="fw-semibold">{{ complaint.user_name }}</span>
                </div>
                <div class="d-flex justify-content-between">
                  <span class="text-muted">{{ $t('complaintsAddress') }} :</span>
                  <span>{{ complaint.title }}</span>
                </div>
                <!-- رقم الشكوى -->
                <div class="d-flex justify-content-between">
                  <span class="text-muted">{{ $t('complaintNumber') }} :</span>
                  <span>{{ complaint.complaint_num }}</span>
                </div>
                <!-- حالة الشكوى -->
                <div class="d-flex justify-content-between">
                  <span class="text-muted">{{ $t('complaintStatus') }} :</span>
                  <span
                    class="fw-semibold"
                    :style="{
                      color:
                        complaint.status_number == 0
                          ? '#000000'
                          : complaint.status_number == 1
                          ? '#222D5A'
                          : complaint.status_number == 2
                          ? '#FF0002'
                          : '#000000'
                    }"
                  >{{ complaint.status }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <GlobalNoData class="banner-home-no-data mb-5" :noData_text="$t('NoData.no_complaints')"
          v-if="!isLoading &&!complaints.length" />
  
        <GlobalLoadMore
          :shown="complaints.length"
          :total="totalPage || 0"
          :loading="loadingMore"
          @load-more="loadMore"
        />
  
        <nuxt-link to="/complaints/create" class="custom-btn w-100 mr-auto mb-3">
          {{$t('sendcomplaints')}}
        </nuxt-link>
        
      </div>

    </div>
  </section>
</template>


<script setup>
definePageMeta({
  name: 'MyAcount.complaints'
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: 'MyAcount.complaints' },
]);

const { response } = responseApi();

const axios = useApi();

/******************* Data *******************/
// Store
const store = useAuthStore();
const { token } = storeToRefs(store);
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);

// config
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
import { useRoute } from 'vue-router';
const route = useRoute();
const router = useRouter();

const isLoading = ref(true);
const loadingMore = ref(false);
const complaints = ref([]);

const getComplaints = async ({ append = false } = {}) => {
  if (append) loadingMore.value = true;
  else isLoading.value = true;

  await axios
    .get(`complaints?page=${currentPage.value}`, config.value)
    .then(res => {
      if (response(res) == "success") {
        const items = res.data.data.data || [];
        complaints.value = append ? [...complaints.value, ...items] : items;
        totalPage.value = res.data.data.pagination.total_items;
        pageLimit.value = res.data.data.pagination.per_page;
      }
      isLoading.value = false;
      loadingMore.value = false;
    })
    .catch(err => {
      console.error(err);
      isLoading.value = false;
      loadingMore.value = false;
    });
};
const openComplaint = (complaint) => {
  router.push(`/complaints/${complaint.id}`);
}
const loadMore = () => {
  if (loadingMore.value || complaints.value.length >= totalPage.value) return;
  currentPage.value += 1;
  getComplaints({ append: true });
};

onMounted(() => {
  getComplaints();
});
</script>

<style scoped lang="scss">
.card-body {
  padding-top: 15px;
}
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
  
  font-size: 18px;
  font-style: normal;
  font-weight: 700;
  line-height: normal;
  font-size: 1.5rem;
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

.card {
  border-radius: 24px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  background-color: transparent;
}

/* أساليب الـ Skeleton */
.skeleton-card {
  background-color: #f3f3f3;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 1rem;
  overflow: hidden;
  position: relative;
}

.skeleton-header,
.skeleton-line {
  background-color: #ccc;
  border-radius: 4px;
  margin-bottom: 10px;
  position: relative;
  overflow: hidden;
}

/* تأثير الـ shimmer */
.skeleton-header::before,
.skeleton-line::before {
  content: "";
  position: absolute;
  top: 0;
  left: -150px;
  height: 100%;
  width: 150px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: loading 1.5s infinite;
}

.skeleton-header {
  width: 60%;
  height: 10px;
}

.skeleton-line {
  width: 100%;
  height: 10px;
}

.skeleton-line.short {
  width: 40%;
}

@keyframes loading {
  0% {
    left: -150px;
  }
  50% {
    left: 100%;
  }
  100% {
    left: 100%;
  }
}
</style>

