<template>
    <div class="section-head">
      <template v-if="isLoading">
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
      </template>
      <template v-else>
        <h1>{{ title }}</h1>
        <p>{{ description }}</p>
      </template>
    </div>
  </template>
  
  <script setup>
  defineProps({
    title: String,
    description: String,
    isLoading: Boolean
  });
  
  // const isLoading = ref(true);
  
  // simulate loading
  // onMounted(() => {
  //   setTimeout(() => {
  //     isLoading.value = false;
  //   }, 2000); // 2 seconds delay
  // });
  </script>
  
  <style lang="scss" scoped>
  .section-head {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    align-self: stretch;
    margin-bottom: 45px;
  
    h1, p {
      color: var(--Color-Style-Dark, #0F1124);
      text-align: center;
      
    }
  
    h1 {
      font-size: 26px;
      font-weight: 700;
    }
  
    p {
      font-size: 16px;
      font-weight: 400;
      line-height: 150%;
    }
  
    .skeleton {
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 8px;
    }
  
    .skeleton-title {
      width: 200px;
      height: 30px;
    }
  
    .skeleton-text {
      width: 300px;
      height: 20px;
    }
  
    @keyframes shimmer {
      0% {
        background-position: -200% 0;
      }
      100% {
        background-position: 200% 0;
      }
    }
  }
  </style>
  