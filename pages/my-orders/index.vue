<template>
    <div class="container">
        <GlobalBreadcrumb :items="breadcrumbItems" />
        <div class="layout-form custom-width md">
            <div class="d-flex justify-content-center align-items-center mb-4 pb-4 border-bottom-section text-center">
                <h1 class="main-title bold lg text-center mb-0">{{ $t("Home.myrequests") }}</h1>
            </div>
            <div class="section-btns">
                <nuxt-link class="order-btn" to="/my-orders/normal-orders?status=new">
                    <img src="@/assets/images/normalOrder.svg" alt="">
                    <p class="sm" >{{ $t('normalOrder') }}</p>
                </nuxt-link>
                <nuxt-link class="order-btn" to="/my-orders/service-requests?status=new">
                    <img src="@/assets/images/serviceOrder.svg" alt="">
                    <p class="sm" >{{ $t('serviceOrder') }}</p>
                </nuxt-link>
            </div>
        </div>
    </div>
</template>

<script setup>
definePageMeta({
    middleware: 'auth',
    name: "Home.myrequests",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
    { labelKey: 'Home.myrequests' },
]);
</script>
<style scoped lang="scss">
.section-btns {
    padding: 0 20px;
}
.custom-width {
    padding: 30px 0 0;
}
.border-bottom-section {
    border-bottom: 0.5px solid rgba(0, 0, 0, 0.16);
}
.main-title{
    color: rgba(0,0,0,0.87);
    text-align: center;
    
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
.order-btn{
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.16);
    background: var(--Color-Style-White, #FCFCFC);
    display: flex;
    height: 256px;
    padding: 24px;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 30px;
    flex: 1 0 0;
    margin-bottom: 15px;
    p{
        color: rgba(15, 15, 15, 0.80);
        text-align: center;
        font-size: 16px;
        font-style: normal;
        font-weight: 700;
        line-height: normal;
    }
}
</style>
