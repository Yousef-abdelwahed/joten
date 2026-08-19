<template>
    <div>
        <div class="container">
            <GlobalBreadcrumb :items="breadcrumbItems" />

            <h1 class="main-title lg mt-5 mb-5 text-center">{{ $t("Global.research_results") }}</h1>

            <!-- Products Section -->
            <ProductsProduct 
                v-if="searchType === 'product'"
                :products="products" 
                :loading_products="loading" 
            />

            <!-- Colors Section -->
            <div v-else-if="searchType === 'color'" class="row">
                <ProductsColorItem 
                    :colors="colors"
                    :loading_products="loading"
                    :noTitle="true"
                    :title="searchQuery"
                />
            </div>

            <GlobalLoadMore
                :shown="shownCount"
                :total="totalPage || 0"
                :loading="loadingMore"
                @load-more="loadMore"
            />
        </div>
    </div>
</template>

<script setup>

    definePageMeta({
        name: "Global.research_results",
    })

    const { usePageBreadcrumb } = useBreadcrumb();
    const breadcrumbItems = usePageBreadcrumb([
      { labelKey: "Global.research_results" },
    ]);

    // Store
    const store = useAuthStore();
    const { token, isLoggedIn  } = storeToRefs(store);

    // config
    const config = computed(()=> {
       return { headers: { Authorization: `Bearer ${token.value}` } }
    });

    // response
    const { response } = responseApi();

    // axios
    const axios = useApi();

    const products = ref([]);
    const colors = ref({ gradients: [] });
    const loading = ref(true);
    const loadingMore = ref(false);
    
    // Route
    const route = useRoute();

    // Paginator
    const currentPage = ref(1);
    const pageLimit = ref();
    const totalPage = ref(0);

    // Search type from API response (not from route)
    const searchType = ref('product');

    const searchQuery = computed(() => {
        return route.query.search || route.query.text || '';
    });

    const shownCount = computed(() => {
        if (searchType.value === 'color') {
            return colors.value?.gradients?.length || 0;
        }
        return products.value.length;
    });

        // Search function using single API
    const getSearchResults = async ({ append = false } = {}) => {
    if (append) loadingMore.value = true;
    else loading.value = true;

    const payload = {
        searchTerm: searchQuery.value,
        page: currentPage.value,
    };

    try {
        const res = await axios.post('search', payload);

        if (response(res) === 'success') {
            // Get the type from API response
            searchType.value = res.data.data.type || 'product';
            
            // Get data from the new structure
            const searchData = res.data.data.data?.data || [];
            const paginationData = res.data.data.data?.pagination || {};
            
            if (searchType.value === 'color') {
                // تنسيق البيانات للمكون colorItem الذي يتوقع colors.gradients
                const mapped = searchData.map(color => ({
                    ...color,
                    color: color.hexa_num,
                    is_favorite: color.is_favorited,
                }));
                colors.value = {
                    gradients: append
                        ? [...(colors.value.gradients || []), ...mapped]
                        : mapped,
                };
                if (!append) products.value = [];
            } else {
                products.value = append
                    ? [...products.value, ...searchData]
                    : searchData;
                if (!append) colors.value = { gradients: [] };
            }

            // Update pagination info from new structure
            totalPage.value = paginationData.total_items || 0;
            pageLimit.value = paginationData.per_page || 20;
            console.log('Search Type:', searchType.value);
            console.log('Search Results:', searchType.value === 'color' ? colors.value : products.value);
        }
    } catch (err) {
        console.error('Error fetching search results:', err);
    } finally {
        loading.value = false;
        loadingMore.value = false;
    }
};


    const loadMore = () => {
        if (loadingMore.value || shownCount.value >= totalPage.value) return;
        currentPage.value += 1;
        getSearchResults({ append: true });
    };

    // Watch for search parameter changes
    watch(() => [route.query.search, route.query.text], async (newValues, oldValues) => {
        const [newSearch, newText] = newValues;
        const [oldSearch, oldText] = oldValues;
        
        if (newSearch !== oldSearch || newText !== oldText) {
            currentPage.value = 1;
            await getSearchResults();
        }
    });

    onMounted(() => {
        getSearchResults();
    });
    
</script>