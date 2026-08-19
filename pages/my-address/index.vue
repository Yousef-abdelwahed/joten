<template>
    <div>
        <div class="container">
            <GlobalBreadcrumb :items="breadcrumbItems" />
            <h1 class="main-title lg bold lg mb-4">{{ $t("MyAcount.my_addresses") }}</h1>
            <div class="row">

                <!-- Add New Address -->
                <div class="col-12 col-lg-4 col-md-6 mb-5" v-if="!loading">
                    <div class="card_location">
                        <div class="layout flex-1">
                            <div class="item">
                                <div class="item-front">
                                    <img src="@/assets/images/world-img.svg" alt="user-image" class="img" loading="lazy">
                                </div>
                            </div>
                        </div>
                        <div class="d-flex justify-content-center mb-2">
                            <NuxtLink to="/my-address/create" class="custom-btn sm">
                                {{ $t("Global.add_new_address") }}
                            </NuxtLink>
                        </div>
                    </div>
                </div>

                <!-- My Addresses -->
                <template v-if="!loading">
                    <div class="col-12 col-lg-4 col-md-6 mb-5" v-for="address in addresses" :key="address.id">
                        <div class="card_location px-6" :class="{ 'isDefault': address?.is_active }">
                            <div class="header-location">
                                <h4 class="title">{{ $t('Service.title_location') }} : <span class="hint">{{ address.title
                                        }}</span></h4>
                                <div class="d-flex align-items-center">
                                    <img src="@/assets/images/img_shopping.svg" alt="img_shopping" loading="lazy" style="cursor: pointer;"
                                        @click.prevent="deleteAddressModel = true , addressId = address.id" class="img_shopping mr-3">
                                    <NuxtLink :to="`/my-address/${address.id}`" class="custom-btn py-2 address-edit-btn">
                                        <img src="@/assets/images/uil_pen.svg" alt="img_shopping" loading="lazy" class="mr-3">
                                        {{ $t('Global.edit') }}
                                    </NuxtLink>
                                </div>
                            </div>
                            <div class="content-location">
                                <span class="name">{{ address.description }}</span>
                                <p class="location"> {{ $t('Service.location') }}</p>
                                <span class="location-desc">
                                    <i class="fa-solid fa-location-dot color-red fz-16 mr-1"></i>
                                    {{ address.map_desc }}
                                </span>
                            </div>
                        </div>
                    </div>
                </template>

                <!-- start to skeleton -->
                <template v-if="loading">
                    <div class="col-12 col-lg-4 col-md-6 mb-5" v-for="n in 3" :key="n">
                        <div class="card_location">
                            <div class="header-location">
                                <Skeleton height=".7rem" width="15%"></Skeleton>
                                <Skeleton height=".7rem" width="15%"></Skeleton>
                            </div>
                            <div class="content-location">
                                <Skeleton height=".7rem" width="100%" class="mb-3"></Skeleton>
                                <Skeleton height=".7rem" width="100%" class="mb-3"></Skeleton>
                                <div class="location-desc d-flex align-items-center">
                                    <i class="fa-solid fa-location-dot color-red fz-16 mr-1"></i>
                                    <Skeleton height=".7rem" width="100%"></Skeleton>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
                <!-- end to skeleton -->

                <!-- No Data -->
                <div class="col-12 col-lg-4 col-md-6" v-if="!loading && (!addresses?.length && !addresses?.[0]?.data?.length)">
                    <GlobalNoData class="banner-home-no-data mb-5" :noData_text="$t('NoData.no_addresses')" />
                </div>

                <GlobalLoadMore
                    :shown="addresses.length"
                    :total="totalPage || 0"
                    :loading="loadingMore"
                    @load-more="loadMore"
                />

                <!-- Delete Address -->
                <Dialog v-model:visible="deleteAddressModel" modal class="custum_dialog_width auth-daialog"
                    :draggable="false">
                    <div class="text-center">
                        <img src="@/assets/images/check-mark.gif" alt="login-logo" class="check-img" loading="lazy">
                        <h1 class="main-title lg color-yellow mb-4 text-center">{{ $t('Products.areYouSure') }}
                        </h1>
                    </div>

                    <div class="section-btns flex-column mt-5 w-75 mx-auto">
                        <button type="button" class="custom-btn cancel w-100" @click.prevent="deleteAddress">
                            {{ $t("Products.deleteModel") }}
                            <span class="spinner-border-sm" v-if="loading">
                                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
                            </span>
                        </button>
                        <button type="button" class="custom-btn cancel w-100" @click.prevent="deleteAddressModel = false">
                            {{ $t("Service.back") }}
                        </button>
                    </div>
                </Dialog>

            </div>
        </div>
    </div>
</template>

<script setup>

definePageMeta({
    name: "MyAcount.my_addresses",
    middleware: "auth"
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
    { labelKey: 'MyAcount.my_addresses' },
]);

import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });
// Toast
const { successToast, errorToast } = toastMsg();

const loading = ref(true);
const loadingMore = ref(false);
const deleteAddressModel = ref(false);
const { locale } = useI18n();
const addressId = ref(null);
// Get Products By Gategory
const config = computed(() => {
    return {
        headers: {
            Authorization: `Bearer ${useCookie("token").value}`,
            lang: locale.value,
        },
    };
});
const addresses = ref([]);
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);

const getMyAddress = async ({ append = false } = {}) => {
    if (append) loadingMore.value = true;
    else loading.value = true;

    const { data, error } = await submitApiForm(
        `addresses?page=${currentPage.value}`,
        "",
        "needToken",
        "get",
        config.value
    );
    if (data.key == "success") {
        const items = data.data.data || [];
        addresses.value = append ? [...addresses.value, ...items] : items;
        totalPage.value = data.data.pagination?.total_items || 0;
        pageLimit.value = data.data.pagination?.per_page;
    }
    loading.value = false;
    loadingMore.value = false;
}
const loadMore = () => {
    if (loadingMore.value || addresses.value.length >= totalPage.value) return;
    currentPage.value += 1;
    getMyAddress({ append: true });
};
const deleteAddress = async () => {
    loading.value = true;
    const { data, error } = await submitApiForm(
        `delete-address/${addressId.value}`,
        "",
        "needToken",
        "delete",
        config.value
    );
    if (data.key == "success") {
        deleteAddressModel.value = false;
        addresses.value = addresses.value.filter((item) => item.id != addressId.value);
        successToast(data.msg);
        // getMyAddress();
    } else if (error) {
        errorToast('error');
    }
    loading.value = false;
}
onMounted(() => {
    getMyAddress();
});
</script>

<style lang="scss" scoped>
.card_location {
    height: 100%;
}

.layout {
    display: flex;
    align-items: center;
    flex-direction: column;
    margin-bottom: 35px;
    color: inherit;
    text-decoration: none;

    .item {
        width: 80px;
        height: 80px;

        .item-front {
            width: 100%;
            height: 100%;
            backface-visibility: hidden;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.6s ease, box-shadow 0.6s ease;
            box-shadow: 0 1px 4px 0 #00000029;
        }

        .item-front {
            background-color: #FCFCFC;
            transform: rotateY(0deg);

            .img {
                width: 40px;
                height: 40px;

                @media (max-width: 576px) {
                    width: 30px;
                    height: 30px;
                }
            }
        }
    }

    .desc {
        font-size: 17px;
        text-align: center;

        @media (max-width: 576px) {
            font-size: 15px;
        }
    }
}

.isDefault {
    background-color: #F5F6FF;
}

.px-6 {
    padding: 10px 15px;
}

.header-location {
    border-bottom: 0.5px solid var(--Color-Style-Stroke, rgba(0, 0, 0, 0.25));
    padding-top: 10px;
    padding-bottom: 16px;
    margin-bottom: 30px;

    .title {
        color: var(--title, #505050);
        
        font-size: 16px;
        font-style: normal;
        font-weight: 700;
        line-height: normal;
    }
}

.content-location .name {
    color: var(--title, #505050);
    
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
}
.custom-btn.cancel{
    margin-bottom: 2rem !important;
}

.address-edit-btn {
    width: auto;
    min-width: 64px;
    min-height: 32px;
    padding: 5px 9px !important;
    border-radius: 8px;
    font-size: 12px;

    img {
        width: 14px;
        height: 14px;
        margin-inline-end: 4px !important;
    }
}

</style>
