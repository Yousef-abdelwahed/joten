<template>
  
  <!-- start to get socials -->
  <div class="social_ d-flex gap-3" :class="iconClass ? 'icon-class' : 'contact-icon'">
    <a
      v-for="(social, index) in social"
      :key="index"
      :href="social.link"
      target="_blank"
    >
      <img :src="social.icon" :alt="social.name || 'Social media'" width="24" height="24" />
    </a>

  </div>
</template>
<script setup>

const props = defineProps({
  iconClass: {
    type: Boolean,
    default: false,
  },
});
const store = useAuthStore();

const social = computed(() => store.socialData || []);

onMounted(async () => {
  await store.getsocials();
});
</script>

<style lang="scss" scoped>

.contact-icon{
    justify-content: center;
    margin-top: 25px;
    a{
        background-color: transparent !important;
    }
}
</style>
