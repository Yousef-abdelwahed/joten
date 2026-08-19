<template>
  <main class="normal-orders-page">
    <div class="normal-orders-shell">
      <GlobalBreadcrumb :items="breadcrumbItems" />
      <nav class="orders-tabs" aria-label="Normal order statuses">
        <button
          v-for="tab in orderTabs"
          :key="tab.key"
          type="button"
          class="order-tab"
          :class="{ active: activeTab.key === tab.key }"
          @click="selectTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </nav>

      <section class="orders-list" aria-live="polite">
        <template v-if="loading">
          <article v-for="i in 2" :key="i" class="order-card skeleton-card">
            <div class="order-card-head">
              <span class="skeleton-line skeleton-link"></span>
            </div>
            <div class="order-card-rows">
              <span class="skeleton-line skeleton-label"></span>
              <span class="skeleton-line skeleton-label"></span>
              <span class="skeleton-line skeleton-label"></span>
              <span class="skeleton-line skeleton-label"></span>
            </div>
          </article>
        </template>

        <template v-else-if="orders.length">
          <article
            v-for="order in orders"
            :key="order.id"
            class="order-card"
            @click="goToOrderDetails(order.id)"
          >
            <div class="order-card-head">
              <button
                type="button"
                class="details-link"
                @click.stop="goToOrderDetails(order.id)"
              >
                {{ $t("order.showDetails") }}
              </button>
            </div>

            <div class="order-card-rows">
              <div class="order-detail">
                <span class="order-label"
                  >{{ $t("Global.order_number") }} :</span
                >
                <span class="order-value order-number">{{
                  order.order_num || order.id
                }}</span>
              </div>
              <div class="order-detail">
                <span class="order-label"
                  >{{ $t("Global.order_status") }} :</span
                >
                <span class="order-value">{{
                  order.status_text || activeTab.label
                }}</span>
              </div>
              <div class="order-detail">
                <span class="order-label"
                  >{{ $t("Global.order_price") }} :</span
                >
                <span class="order-value">{{ formatPrice(order) }}</span>
              </div>
              <div class="order-detail">
                <span class="order-label"
                  >{{ $t("Global.order_date") }} :</span
                >
                <span class="order-value">{{
                  order.created_at || order.date || "-"
                }}</span>
              </div>
            </div>
          </article>
        </template>

        <GlobalNoData
          v-else
          class="orders-empty"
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
  titleKey: "Home.myrequests",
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
  { labelKey: "normalOrder" },
]);

const orderTabs = computed(() => [
  {
    key: "new",
    label: t("Titles.new"),
    endpoint: "new-orders",
  },
  {
    key: "payment",
    label: t("Titles.payment_pending"),
    endpoint: "accepted-orders",
  },
  {
    key: "current",
    label: t("Titles.current"),
    endpoint: "current-orders",
  },
  {
    key: "finished",
    label: t("Titles.finished"),
    endpoint: "finished-orders",
  },
  {
    key: "cancelled",
    label: t("Titles.cancelled"),
    endpoint: "cancelled-orders",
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
    orderTabs.value.find((tab) => tab.key === status) || orderTabs.value[0]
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
  router.push({ path: `/my-orders/normal-orders/${id}` });
};

const formatPrice = (order) => {
  const total = order.final_total || order.total || order.price;
  if (!total) return "-";
  return `${total} ${order.currency || ""}`.trim();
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
.normal-orders-page {
  min-height: 60vh;
  padding: 64px 0 120px;
  background: #fcfcfd;
}

.normal-orders-shell {
  width: min(100%, 826px);
  margin: 0 auto;
}

.orders-tabs {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 46px;
  margin-bottom: 26px;
}

.order-tab {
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

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  width: 100%;
  padding: 24px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  border-radius: 8px;
  background: #fcfcfc;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.16);
  cursor: pointer;
}

.order-card-head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.order-card-rows {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.details-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: #222D5A;
  font-size: 16px;
  font-weight: 700;
}

.order-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  color: rgba(0, 0, 0, 0.7);
  font-size: 16px;
  font-weight: 500;
}

.order-label,
.order-value,
.order-number {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-label {
  flex: 0 1 auto;
}

.order-value {
  flex: 1 1 auto;
  text-align: end;
  color: rgba(0, 0, 0, 0.8);
  font-size: 16px;
  font-weight: 500;
}

.order-number {
  color: rgba(0, 0, 0, 0.8);
  font-weight: 600;
}

.orders-empty {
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
  .normal-orders-shell {
    padding: 0 16px;
  }

  .orders-tabs {
    gap: 14px;
  }
}

@media (max-width: 768px) {
  .normal-orders-page {
    padding: 32px 0 80px;
  }

  .orders-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .order-tab {
    min-height: 52px;
    font-size: 15px;
  }

  .order-card {
    padding: 18px;
  }

  .order-card-rows {
    gap: 12px;
  }

  .order-detail {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .order-value {
    text-align: start;
  }
}
</style>
