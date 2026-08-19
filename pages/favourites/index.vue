<template>
    <div class="container">
        <GlobalBreadcrumb :items="breadcrumbItems" />
        <div class="favouriteProducts">
            <div class="d-flex justify-content-space-between align-items-center mb-4">
                <h2 class="main-title w-fit md fw-700 mb-0">{{ $t("Products.favourite_products") }}</h2>
                <nuxt-link class="w-fit btn-showAll" to="/favourites/products">{{ $t("Products.show_all") }}</nuxt-link>
            </div>

            <ProductsProduct :products="productsData" @toggleFavautire="toggleFavautire" :loading_products="loading"/>

        </div>
        <div class="favouriteColor">
            <div class="d-flex justify-content-space-between align-items-center mb-4">
                <h2 class="main-title w-fit md fw-700 mb-0">{{ $t("Products.favourite_colors") }}</h2>
                <nuxt-link class="w-fit btn-showAll" to="/favourites/colors">{{ $t("Products.show_all") }}</nuxt-link>
            </div>
            <ProductsColorItem @toggleFavautire="toggleFavautireColor" :colors="allColors" :loading_products="loading"
            :noTitle="true" />
        </div>
    </div>
</template>

<script setup>

definePageMeta({
    name: "Home.my_favorites",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
    { labelKey: 'Home.my_favorites' },
]);


/******************* Data *******************/

const productsData = ref([]);
const allColors = reactive({
    gradients: [],
});
const loading = ref(true);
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

const getProducts = async () => {
    loading.value = true
    if (!tokenCookie.value) {
      await initializeGuest();
    }
    const favoritesUrl = tokenCookie.value
      ? "products-colors-favorites"
      : withGuestIdQuery("products-colors-favorites", await getGuestId());
    const { data, error } = await submitApiForm(favoritesUrl, '', 'needTokenNo', 'get',config.value);
    if (error) {
        // console.log(error);
    } else {
        if (data.key == "success") {
            productsData.value = data.data.products
            allColors.gradients = data.data.colors
        }
    }
    loading.value = false
};

// toggle favourite product
const toggleFavautire = (id) => {
    productsData.value = productsData.value.filter(product => product.id != id);
}

// toggle favourite color
const toggleFavautireColor = (id) => {
    allColors.gradients = allColors.gradients.filter(product => product.id != id);
}

/******************* Mounted *******************/
onMounted(async () => {
    await getProducts();
});
</script>

<style lang="scss">

.favouriteProducts {
    margin-bottom: 100px;
}

.w-fit {
    width: fit-content;
}

.justify-content-space-between {
    justify-content: space-between;
}

.btn-showAll {
    color: var(--Color-Style-Primary, #222D5A);
    text-align: right;
    
    font-size: 24px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
}
</style>
