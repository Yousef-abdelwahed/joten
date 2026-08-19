<template>
  <div class="card work-card">
    <div class="card-image">
      <img :src="image" alt="Project Image" class="img-fluid shared-card-image" />
    </div>
    <div class="card-content">
      <h3>{{ title }}</h3>
      <div class="d-flex align-items-center">
        <p
          class="description"
          v-html="sanitizeHtml(description)"
          ref="descriptionElement"
        ></p>
        <span v-if="shouldShowReadMore" class="read-more" @click="openPopup">{{
          $t("Global.more")
        }}</span>
      </div>
    </div>
    <div class="card-footer justify-content-center d-flex" v-if="link">
      <a :href="link" class="custom-btn">{{ $t("Global.more") }}</a>
    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(["click"]);
const { sanitizeHtml } = useSanitizeHtml();

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  link: {
    type: String,
    required: true,
  },
  showReadMore: {
    type: Boolean,
    default: false,
  },
});

const descriptionElement = ref(null);
const isClamped = ref(false);

const checkOverflow = () => {
  if (descriptionElement.value) {
    isClamped.value =
      descriptionElement.value.scrollHeight >
      descriptionElement.value.clientHeight;
  }
};

const shouldShowReadMore = computed(() => {
  return props.showReadMore && isClamped.value;
});

onMounted(() => {
  if (props.showReadMore) {
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
  }
});

onUnmounted(() => {
  if (props.showReadMore) {
    window.removeEventListener("resize", checkOverflow);
  }
});

const openPopup = () => {
  emit("click");
};
</script>

<style scoped lang="scss">
.read-more {
  cursor: pointer;
  margin-inline-start: 5px;
  flex-shrink: 0;
  align-self: end;
  color: var(--main);
  font-size: 16px;
  font-weight: bold;
}
.card-image {
  margin-bottom: 12px;
  overflow: hidden;
}
.work-card {
  margin-bottom: 40px;
  display: grid;
  grid-template-rows: auto 1fr auto;
  align-items: center;
  padding: 0 0 28px 0;
  border-radius: 24px;
  border: 0.4px solid rgba(6, 23, 148, 0.24);
  background: #fcfcfc;
  overflow: hidden;
  height: 100%;

  img {
    border-radius: 24px 24px 0 0;
  }

  .card-content {
    padding: 0 12px;
    flex: 1;
    h3 {
      color: #0f1124;
      text-align: center;
      margin-bottom: 5px;
      font-size: 20px;
      font-weight: 500;
    }

    p {
      color: #0f1124;
      text-align: center;

      font-size: 16px;
      font-weight: 400;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .card-footer {
    padding: 0 20px;
    width: 100%;
    border-top: 0;
    align-self: end;
  }
}
</style>
