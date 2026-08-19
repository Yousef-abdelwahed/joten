<template>
  <div class="container">
    <div class="grid-container" v-if="!loading">
      <NuxtLink
        :to="item.route"
        class="grid-item aos-init aos-animate"
        data-aos="flip-left"
        data-aos-easing="ease-out-cubic"
        data-aos-duration="800"
        v-for="(item, index) in gridItems"
        :key="index"
      >
        <img
          :src="item.image"
          @error="handleImageError($event)"
          loading="lazy"
          :alt="item.title || 'Featured'"
          class="static-product"
        />
        <h2 class="title">{{ item.title }}</h2>
      </NuxtLink>
    </div>
    <!-- start to skeleton -->
    <div class="grid-container" v-else-if="loading">
      <div class="grid-item skeleton-item" v-for="i in 5" :key="i">
        <Skeleton class="static-product"></Skeleton>
        <Skeleton
          class="rounded-2 mx-auto mt-3 mb-3"
          width="80%"
          height=".7rem"
        ></Skeleton>
      </div>
    </div>
    <!-- if no order show this  -->

    <GlobalNoData
      :noData_text="$t('NoData.no_products')"
      v-if="!loading && !gridItems.length"
    />
  </div>
</template>

<script setup>
const defaultImage = "/images/defaultCategory.png";
import { useI18n } from "vue-i18n";
defineProps({
  gridItems: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
});

function handleImageError(event) {
  event.target.src = defaultImage;
}
</script>

<style lang="scss" scoped>
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 23px;
  margin-top: 70px;
  margin-bottom: 90px;
  @media (max-width: 800px) {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 15px;
    margin-bottom: 50px;
  }
  @media (max-width: 550px) {
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 10px;
    margin-bottom: 30px;
    margin-top: 40px;
  }
  position: relative;
  z-index: 22;
}

.grid-item {
  @media (max-width: 550px) {
    min-height: 220px;
  }
  max-width: 290px;
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.15);
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
  text-decoration: none;

  .static-product {
    width: 100%;
    height: 200px !important;
    flex: 0 0 200px;
    object-fit: cover;
    @media (max-width: 550px) {
      height: 150px !important;
      flex-basis: 150px;
    }
  }
}

.title {
  min-height: 82px;
  padding: 16px 12px 14px;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 16px;
  line-height: 1.45;
  color: #221c4d;
  font-weight: bold;
  overflow-wrap: anywhere;

  @media (max-width: 550px) {
    min-height: 76px;
    padding: 12px 8px;
    font-size: 14px;
  }
}

.skeleton-item {
  @media (max-width: 550px) {
    &:first-child {
      display: none;
    }
  }
}
</style>
