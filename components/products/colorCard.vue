<template>
    <div class="col-6 col-lg-3 col-md-3 col-xl-2 aos-init aos-animate" data-aos="fade-up" data-aos-delay="200" v-for="product in products" :key="product.id">
        <div class="color-item">
            <!-- favorite icon -->
            <button
                type="button"
                class="fav_icon"
                :aria-label="$t('Home.my_favorites')"
                @click="addToFavautire(product)"
                :class="{ isFav: product.is_favorite && isLoggedIn, 'activeFavorite': product.isActive }"
            >
                <div class="parent-fav" v-if="!loading[product.id]">
                    <i class="fas fa-heart" aria-hidden="true"></i>
                </div>
                <span class="spinner-border spinner-border-sm m-0" v-if="loading[product.id]" role="status" aria-hidden="true"></span>
            </button>
            <NuxtLink :to="getColorPath(product)" class="color-content">
                <div class="color_item__color" :style="getColorPreviewStyle(product)"></div>
                <span class="color_item_name fw-300">{{ product.name }}</span>
            </NuxtLink>
        </div>
    </div>

</template>

<script setup>
const { getColorPreviewStyle } = useColorPreviewStyle();
const { getColorPath } = useColorUrl();

defineProps({
    products: {
        type: Array,
        required: true
    },
    loading: {
        type: Boolean,
        required: true
    }

});
</script>

<style scoped>
</style>
