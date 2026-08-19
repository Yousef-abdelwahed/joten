<template>
    <section class="main-section">
        
        <div v-for="category in categories" :key="category.id" class="category">
            <div class="main-section-header">
                <h2>{{ category.name }}</h2>
            </div>
            <div v-if="category.subcategories?.length" class="row">
                <div
                    class="col-lg-4 col-md-6"
                    v-for="subCategory in category.subcategories"
                    :key="subCategory.id"
                >
                    <CategoriesCard
                        :categoryImage="category.image"
                        :subCategories="subCategory"
                    />
                </div>
            </div>
            <div v-else class="row">
                <div class="col-lg-4 col-md-6">
                    <CategoriesCard
                        :categoryImage="category.image"
                        :subCategories="category"
                    />
                </div>
            </div>
        </div>

    </section>

    
</template>

<script setup>
/*Data*/

//props
const props = defineProps({
    categories: {
        type: Array,
        required: true,
    },
});
</script>

<style scoped lang="scss">
.main-section {
    .category{
        margin-bottom: 100px;
    }
    .main-section-header {
        h2 {
            color: rgba(0,0,0,.5);
            text-align: right;
            
            font-size: 22px;
            font-style: normal;
            font-weight: 700;
            line-height: normal;
        }
        margin-bottom: 35px;
    }
}
</style>

<style lang="scss">
.category-no-data {
    .no-data {
        margin-top: 0;
    }
}
</style>
