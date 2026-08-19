<template>
    <div>
        <div class="container">
            <GlobalBreadcrumb :items="breadcrumbItems" />
            <div class="grid-container">
                <!-- my account -->
                <NuxtLink to="/complaints" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/complaints.svg" :alt="$t('MyAcount.complaints')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.complaints") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.complaints") }}</span>
                </NuxtLink>
                <!-- Frequently_Asked_Questions -->
                <NuxtLink to="/faq" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/Asked_Questions.svg" :alt="$t('MyAcount.Frequently_Asked_Questions')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.Frequently_Asked_Questions") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.Frequently_Asked_Questions") }}</span>
                </NuxtLink>
                <!-- portfolio -->
                <NuxtLink to="/profile" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/portfolio.svg" :alt="$t('MyAcount.portfolio')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.portfolio") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.portfolio") }}</span>
                </NuxtLink>
                <!-- my_addresses -->
                <NuxtLink to="/my-address" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/titles.svg" :alt="$t('MyAcount.my_addresses')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.my_addresses") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.my_addresses") }}</span>
                </NuxtLink>
                <!-- notifications -->
                <NuxtLink to="/notification" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/notification.svg" :alt="$t('MyAcount.notifications')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.notifications") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.notifications") }}</span>
                </NuxtLink>
                <!-- terms -->
                <NuxtLink to="/terms" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/terms.svg" :alt="$t('MyAcount.terms')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.terms") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.terms") }}</span>
                </NuxtLink>
                <!-- settings -->
                <NuxtLink to="/settings" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/settings.svg" :alt="$t('MyAcount.settings')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.settings") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.settings") }}</span>
                </NuxtLink>
                <!-- Articles -->
                <NuxtLink to="/articles" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/articles.svg" :alt="$t('MyAcount.articles')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.articles") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.articles") }}</span>
                </NuxtLink>
                <!-- our_work -->
                <NuxtLink to="/our-works" class="loayout-menu">
                    <div class="item">
                        <div class="item-front">
                            <img src="@/assets/images/myAcount/our_work.svg" :alt="$t('MyAcount.our_work')" class="img">
                        </div>
                        <div class="item-back">
                            <span>{{ $t("MyAcount.our_work") }}</span>
                        </div>
                    </div>
                    <span class="desc fw-500 tex-center">{{ $t("MyAcount.our_work") }}</span>
                </NuxtLink>
            </div>
        </div>
    </div>
</template>

<script setup>
    definePageMeta({
        name: 'Titles.my_account'
    })

    const { usePageBreadcrumb } = useBreadcrumb();
    const breadcrumbItems = usePageBreadcrumb(() => [
        { labelKey: 'Home.my_account' },
    ]);
</script>

<style lang="scss" scoped>
.container {
    padding: 20px;
}

.grid-container {
    display: grid;
    grid-template-columns: repeat(5, 1fr); 
    gap: 20px;
    @media (max-width: 992px) {
        grid-template-columns: repeat(4, 1fr); 
    }
    @media (max-width: 800px) {
        grid-template-columns: repeat(3, 1fr); 
    }
    @media (max-width: 576px) {
        grid-template-columns: repeat(3, 1fr); 
    }
}

.loayout-menu {
    display: flex;
    align-items: center;
    flex-direction: column;
    margin-bottom: 40px;
    color: inherit;
    text-decoration: none;

    .item {
        position: relative;
        width: 130px;
        height: 130px;
        perspective: 1000px;
        margin-bottom: 15px;
        @media (max-width: 576px) {
            width: 80px;
            height: 80px;
        }

        .item-front,
        .item-back {
            position: absolute;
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
                width: 45px;
                height: 45px;
                @media (max-width: 576px) {
                    width: 30px;
                    height: 30px;
                }
            }
        }

        .item-back {
            background-color: #007bff;
            color: white;
            transform: rotateY(180deg);
            background: linear-gradient(145deg, #000080, #0056b3);
        }
    }

    &:hover .item-front {
        transform: rotateY(180deg);
    }

    &:hover .item-back {
        transform: rotateY(0deg);
    }

    .desc {
        font-size: 17px;
        text-align: center;
        @media (max-width: 576px) {
            font-size: 15px;
        }
    }
}


</style>

