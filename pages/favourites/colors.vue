<template>
    <div class="container">
        <GlobalBreadcrumb :items="breadcrumbItems" />
        <div class="favouriteColor">
            <ProductsColorItem :key="product" @toggleFavautire="toggleFavautireColor" :colors="allColors" :loading_products="loading" :noTitle="true" />
            <!-- <GlobalNoData class="banner-home-no-data mb-5" :noData_text="$t('NoData.no_products')"
                v-if="loading && (!allColors?.length || !allColors?.[0]?.data?.length)" /> -->
            <GlobalLoadMore
                :shown="allColors.gradients.length"
                :total="totalPage || 0"
                :loading="loadingMore"
                @load-more="loadMore"
            />
        </div>
    </div>
</template>

<script setup>
definePageMeta({
    name: "Products.favourite_colors",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
    { labelKey: 'Home.my_favorites', to: '/favourites' },
    { labelKey: 'Home.colors' },
]);

import { useI18n } from "vue-i18n";
import { useRoute } from 'vue-router';
const route = useRoute();
const router = useRouter();
const allColors = reactive({
    gradients: [],
});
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



// loading
const loading = ref(true);
const loadingMore = ref(false);

// products

// Paginator
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);

/******************* Methods *******************/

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
      const base = `all-favorite-colors?page=${currentPage.value}`;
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
            allColors.gradients = append
                ? [...allColors.gradients, ...items]
                : items;
            totalPage.value = data.data.pagination.total_items;
            pageLimit.value = data.data.pagination.per_page;
        }
    }
    loading.value = false;
    loadingMore.value = false;
};

const loadMore = () => {
    if (loadingMore.value || allColors.gradients.length >= totalPage.value) return;
    currentPage.value += 1;
    getProducts({ append: true });
};

/******************* Mounted *******************/
onMounted(async () => {
    currentPage.value = 1;
    await getProducts();
});
</script>

