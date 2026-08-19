<template>
  <main class="service-requests-page">
    <div class="service-requests-shell">
      <GlobalBreadcrumb :items="breadcrumbItems" />
      <nav class="requests-tabs" aria-label="Service request statuses">
        <button
          v-for="tab in requestTabs"
          :key="tab.key"
          type="button"
          class="request-tab"
          :class="{ active: activeTab.key === tab.key }"
          @click="selectTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </nav>

      <section class="requests-list" aria-live="polite">
        <template v-if="loading">
          <article v-for="i in 2" :key="i" class="request-card skeleton-card">
            <div class="request-card-grid">
              <div class="request-card-actions">
                <span class="skeleton-line skeleton-link"></span>
                <span class="skeleton-line skeleton-value"></span>
                <span class="skeleton-line skeleton-value"></span>
              </div>
              <div class="request-card-details">
                <span class="skeleton-line skeleton-label"></span>
                <span class="skeleton-line skeleton-label"></span>
                <span class="skeleton-line skeleton-label"></span>
              </div>
            </div>
          </article>
        </template>

        <template v-else-if="orders.length">
          <article
            v-for="order in orders"
            :key="order.id"
            class="request-card"
            @click="goToOrderDetails(order.id)"
          >
            <div class="request-card-grid">
              <div class="request-card-details">
                <div class="request-detail">
                  <span class="request-label"
                    >{{ $t("Global.order_number") }} :</span
                  >
                  <span class="request-number">{{
                    order.order_num || order.id
                  }}</span>
                </div>
                <div class="request-detail">
                  <span class="request-label"
                    >{{ $t("Global.order_status") }} :</span
                  >
                </div>
                <div class="request-detail">
                  <span class="request-label"
                    >{{ $t("Global.order_date") }} :</span
                  >
                </div>
              </div>
              <div class="request-card-actions">
                <button
                  type="button"
                  class="details-link"
                  @click.stop="goToOrderDetails(order.id)"
                >
                  {{ $t("order.showDetails") }}
                </button>
                <span class="request-value">{{
                  order.status_text || activeTab.label
                }}</span>
                <span class="request-value">{{
                  order.created_at || order.date || "-"
                }}</span>
              </div>
            </div>
          </article>
        </template>

        <GlobalNoData
          v-else
          class="requests-empty"
          :noData_text="$t('NoData.no_products')"
        />

        <GlobalLoadMore
          :shown="orders.length"
          :total="totalPage || 0"
          :loading="loadingMore"
          @load-more="loadMore"
        />
      </section>
    </div>
  </main>
</template>

<script setup>
import { useI18n } from "vue-i18n";
definePageMeta({
  middleware: "auth",
  titleKey: "Titles.serviceRequests",
});

const route = useRoute();
const router = useRouter();
const axios = useApi();
const { response } = responseApi();
const { errorToast } = toastMsg();
const { locale, t } = useI18n();

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Home.myrequests", to: "/my-orders" },
  { labelKey: "serviceOrder" },
]);

const requestTabs = computed(() => [
  {
    key: "new",
    label: t("Titles.new"),
    endpoint: "new-services-requests",
  },
  {
    key: "current",
    label: t("Titles.current"),
    endpoint: "current-services-requests",
  },
  {
    key: "finished",
    label: t("Titles.finished"),
    endpoint: "finished-services-requests",
  },
  {
    key: "cancelled",
    label: t("Titles.cancelled"),
    endpoint: "cancelled-services-requests",
  },
]);

const defaultTabKey = "new";
const loading = ref(true);
const loadingMore = ref(false);
const orders = ref([]);
const currentPage = ref(1);
const pageLimit = ref(0);
const totalPage = ref(0);

const config = computed(() => ({
  headers: {
    Authorization: `Bearer ${useCookie("token").value}`,
    lang: locale.value,
  },
}));

const activeTab = computed(() => {
  const status = String(route.query.status || defaultTabKey).toLowerCase();
  return (
    requestTabs.value.find((tab) => tab.key === status) || requestTabs.value[0]
  );
});

const getOrders = async ({ append = false } = {}) => {
  if (append) loadingMore.value = true;
  else {
    loading.value = true;
    orders.value = [];
  }

  try {
    const res = await axios.get(
      `${activeTab.value.endpoint}?page=${currentPage.value}`,
      config.value,
    );

    if (response(res) === "success") {
      const items = res.data?.data?.data || [];
      orders.value = append ? [...orders.value, ...items] : items;
      totalPage.value = res.data?.data?.pagination?.total_items || 0;
      pageLimit.value = res.data?.data?.pagination?.per_page || 0;
    } else {
      errorToast(res.data?.msg);
    }
  } catch (err) {
    console.error(err);
    if (!append) {
      orders.value = [];
      totalPage.value = 0;
      pageLimit.value = 0;
    }
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
};

useOrderListAutoRefresh(getOrders);

const selectTab = (key) => {
  if (key === activeTab.value.key) return;

  router.push({
    path: route.path,
    query: { ...route.query, status: key, page: undefined },
  });
};

const loadMore = () => {
  if (loadingMore.value || orders.value.length >= totalPage.value) return;
  currentPage.value += 1;
  getOrders({ append: true });
};

const goToOrderDetails = (id) => {
  router.push({ path: `/my-orders/service-requests/${id}` });
};

watch(
  () => route.query.status,
  () => {
    currentPage.value = 1;
    getOrders();
  },
);

onMounted(() => {
  if (!route.query.status) {
    router.replace({
      path: route.path,
      query: { ...route.query, status: defaultTabKey },
    });
    return;
  }

  getOrders();
});
</script>

<style scoped lang="scss">
.service-requests-page {
  min-height: 60vh;
  padding: 64px 0 120px;
  background: #fcfcfd;
}

.service-requests-shell {
  width: min(100%, 826px);
  margin: 0 auto;
}

.requests-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;
  margin-bottom: 26px;
}

.request-tab {
  min-height: 70px;
  padding: 10px;
  border: 0.5px solid rgba(6, 23, 148, 0.24);
  border-radius: 8px;
  background: #fafaff;
  color: #000;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.3;
  text-align: center;
  transition: 0.2s ease;

  &.active {
    border-color: #222D5A;
    background: #222D5A;
    color: #fcfcfc;
    font-weight: 700;
  }
}

.requests-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.request-card {
  width: 100%;
  padding: 24px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  border-radius: 8px;
  background: #fcfcfc;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.16);
  cursor: pointer;
}

.request-card-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
}

.request-card-actions,
.request-card-details {
  display: grid;
  grid-template-rows: repeat(3, 24px);
  gap: 22px;
  min-width: 0;
}

.request-card-actions {
  justify-items: end;
  text-align: end;
}

.request-card-details {
  justify-items: start;
  text-align: start;
}

.details-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: #222D5A;
  font-size: 16px;
  font-weight: 700;
}

.request-detail {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  min-width: 0;
  color: rgba(0, 0, 0, 0.7);
  font-size: 16px;
  font-weight: 500;
}

.request-label,
.request-value,
.request-number {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.request-value {
  color: rgba(0, 0, 0, 0.8);
  font-size: 16px;
  font-weight: 500;
}

.requests-empty {
  display: block;
  padding: 24px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  border-radius: 8px;
  background: #fcfcfc;
}

.skeleton-line {
  display: block;
  height: 16px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e4e4e4 37%, #f0f0f0 63%);
  background-size: 400% 100%;
  animation: skeleton-loading 1.4s ease infinite;
}

.skeleton-link {
  width: 96px;
}

.skeleton-value {
  width: 120px;
}

.skeleton-label {
  width: 148px;
}

@keyframes skeleton-loading {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

@media (max-width: 900px) {
  .service-requests-shell {
    padding: 0 16px;
  }

  .requests-tabs {
    gap: 14px;
  }
}

@media (max-width: 768px) {
  .service-requests-page {
    padding: 32px 0 80px;
  }

  .requests-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .request-tab {
    min-height: 52px;
    font-size: 15px;
  }

  .request-card {
    padding: 18px;
  }

  .request-card-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .request-card-actions,
  .request-card-details {
    gap: 12px;
  }

  .request-card-details {
    order: -1;
    align-items: end;
  }
}
</style>
