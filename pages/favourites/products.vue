<template>
    <div class="container">
        <GlobalBreadcrumb :items="breadcrumbItems" />
        <ProductsProduct :products="productsData" @toggleFavautire="toggleFavautire" :loading_products="loading" />
<!-- 
        <GlobalNoData class="banner-home-no-data mb-5" :noData_text="$t('NoData.no_products')"
                v-if="loading && (!productsData?.length && !productsData?.[0]?.data?.length)" /> -->

        <GlobalLoadMore
            :shown="productsData.length"
            :total="totalPage || 0"
            :loading="loadingMore"
            @load-more="loadMore"
        />
    </div>
</template>

<script setup>
definePageMeta({
    name: "Products.favourite_products",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
    { labelKey: 'Home.my_favorites', to: '/favourites' },
    { labelKey: 'Products.products' },
]);

import { useRoute } from 'vue-router';
const route = useRoute();
const router = useRouter();


/******************* Data *******************/
const productsData = ref([]);


// loading
const loading = ref(true);
const loadingMore = ref(false);

// products
const products = ref([]);

// Paginator
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });

const { locale } = useI18n();
const tokenCookie = useCookie("token");
const { getGuestId, initializeGuest } = useGuestUser();
const config = computed(() => {
    const headers = {
        lang: locale.value,
    };
    if (tokenCookie.value) {
        headers.Authorization = `Bearer ${tokenCookie.value}`;
    }
    return { headers };
});

/******************* Methods *******************/

// toggle favourite product
const toggleFavautire = (id) => {
    productsData.value = productsData.value.filter(product => product.id != id);
}

// toggle favourite color
const toggleFavautireColor = (id) => {
    allColors.gradients = allColors.gradients.filter(product => product.id != id);
}

const getProducts = async ({ append = false } = {}) => {
    if (append) loadingMore.value = true;
    else loading.value = true;

    if (!tokenCookie.value) {
      await initializeGuest();
    }
    const favoritesUrl = await (async () => {
      const base = `all-favorite-products?page=${currentPage.value}`;
      if (tokenCookie.value) return base;
      return withGuestIdQuery(base, await getGuestId());
    })();

    // url , fd , needToken ,  type = post , options  
    const { data, error } = await submitApiForm(
        favoritesUrl,
        '',
        'needToken',
        'get',
        config.value,
    );
    if (error) {
        // Removed console.log(error);
    } else {
        if (data.key == "success") {
            // Removed console.log(data);
            const items = data.data.data || [];
            productsData.value = append
                ? [...productsData.value, ...items]
                : items;
            totalPage.value = data.data.pagination.total_items;
            pageLimit.value = data.data.pagination.per_page;
        }
    }
    loading.value = false;
    loadingMore.value = false;
};

const loadMore = () => {
    if (loadingMore.value || productsData.value.length >= totalPage.value) return;
    currentPage.value += 1;
    getProducts({ append: true });
};

/******************* Mounted *******************/
onMounted(async () => {
    currentPage.value = 1;
    await getProducts();
});
</script>

<style lang="scss">
.filter-products {
    display: flex;
    gap: 0 15px;
    flex-wrap: wrap;
    padding-bottom: 10px;

    .dropdown_card {
        width: 145px;
    }
}

.section-search {
    display: flex;
    align-items: center;
    gap: 10px;
    background-color: var(--main-bg);
    color: #fff;
    font-size: 16px;
    border-radius: 8px;
    padding: 10px 15px;
    margin-bottom: 30px;
    width: fit-content;

    img {
        width: 25px;
        height: 25px;
        margin-inline-end: 10px;
    }
}

.accordion-item:first-of-type .accordion-button {
    border-top-right-radius: 8px;
    border-top-left-radius: 8px;
}
</style>
