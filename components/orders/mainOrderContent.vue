<template>
    <div>
        <!-- <div v-if="!loading"> -->
            <div>
                <!-- <OrdersCardOrder :orders="orders" /> -->
                <div class="col-12 mb-5 border p-4" v-if="loading" v-for="i in 2" :key="i">
                <div class="order-box">
                    <div class="info" v-for="j in 4" :key="j">
                        <div class="head-title">
                            <div class="skeleton-title w-25"></div>
                            <div class="skeleton-text "></div>
                        </div>
                    </div>
                </div>
            </div>
                <OrdersCardOrder :orders="orders" v-else/>
            </div>
    
            <!-- if no product found -->
            <GlobalNoData class="custom-mt-0" v-if="!orders?.length && !loading" :noData_text="$t('NoData.no_products')"  />

        <GlobalLoadMore
            :shown="orders.length"
            :total="totalPage || 0"
            :loading="loadingMore"
            @load-more="loadMore"
        />
    </div>
</template>

<script setup>

const props = defineProps({
    ordersName: {
        type: String,
        required: true
    },
    noData: {
        type: String,
        required: true
    }
});

// success response
const { response } = responseApi();

// Toast
const { errorToast } = toastMsg();

// Axios
const axios = useApi();

// pinia store
import { useAuthStore } from '~/stores/auth';

/******************* Data *******************/

// Store
const store = useAuthStore();
const { token } = storeToRefs(store);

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

// loading
const loading = ref(true);
const loadingMore = ref(false);

// orders
const orders = ref([]);

// Paginator
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);

/******************* Methods *******************/

// getOrders
const getOrders = async ({ append = false } = {}) => {
    if (append) loadingMore.value = true;
    else loading.value = true;

    await axios.get(`${props.ordersName}?page=${currentPage.value}`, config.value).then(res => {
        if (response(res) == "success") {
            const items = res.data.data.data || [];
            orders.value = append ? [...orders.value, ...items] : items;
            totalPage.value = res.data.data.pagination.total_items;
            pageLimit.value = res.data.data.pagination.per_page;
        } else {
            errorToast(res.data.msg);
        }
        loading.value = false;
        loadingMore.value = false;
    }).catch(err => {
        console.error(err);
        loading.value = false;
        loadingMore.value = false;
    });
}

const loadMore = () => {
    if (loadingMore.value || orders.value.length >= totalPage.value) return;
    currentPage.value += 1;
    getOrders({ append: true });
};

/******************* Mounted *******************/
onMounted(async () => {
    await getOrders();
});
</script>

<style lang="scss">
.custom-mt-0 {
    .no-data {
        margin-top: 0;
    }
}
</style>

<style>
.skeleton-title,
.skeleton-text {
  height: 15px;
  border-radius: 5px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e4e4e4 37%, #f0f0f0 63%);
  background-size: 400% 100%;
  animation: skeleton-loading 1.4s ease infinite;
  margin-bottom: 10px;
}

@keyframes skeleton-loading {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
.info {
    padding: 5px 10px;
    width: 80%;
}
</style>