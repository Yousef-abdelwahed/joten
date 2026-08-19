<template>
  <div class="categories-card" @click.prevent="goToSubcategory">
    <div class="card-header">
      <img
        :src="subCategories.image || categoryImage"
        @error="handleImageError($event)"
        :alt="subCategories.name || 'Category'"
        class="w-100 mainImg"
      />
      <!-- <img :src="categoryImage" @error="handleImageError($event)" class="jotun-img" alt=""> -->
    </div>
    <div class="card-content">
      <p class="category-text">
        {{ subCategories.name }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
const router = useRouter();
const { locale } = useI18n();

//Data
const defaultImage = "/images/defaultCategory.png"; // غيرها بمسار الصورة الافتراضية

function handleImageError(event) {
  event.target.src = defaultImage;
}

//props
const props = defineProps({
  categoryImage: {
    type: String,
    required: true,
  },
  subCategories: {
    type: Object,
    required: true,
  },
});

const goToSubcategory = () => {
  const path = props.subCategories.parent_id
    ? `/subcategory/${props.subCategories.id}`
    : `/category/${props.subCategories.id}`;

  router.push(withLocalePath(path, locale.value));
};
</script>

<style scoped lang="scss">
.categories-card {
  cursor: pointer;
  margin-bottom: 35px;
  padding: 0;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  border: 1px solid rgba(6, 23, 148, 0.12);
  background: var(--Color-Style-White, #fcfcfc);
  overflow: hidden;
  .card-header {
    position: relative;

    .jotun-img {
      position: absolute;
      left: 30px;
      width: 100px;
      bottom: -10px;
      scale: 1.4;
    }
  }

  .card-content {
    color: #0f1124;
    text-align: center;
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
  }
  .category-text {
    padding: 20px 15px;
    font-size: 16px;
  }
}
.mainImg {
  height: 150px;
  object-fit: cover;
}
</style>
