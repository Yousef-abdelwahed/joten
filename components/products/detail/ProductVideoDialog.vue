<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    class="custum_dialog_width"
    :draggable="false"
  >
    <div class="text-center">
      <video controls class="product-video" autoplay>
        <source :src="video" type="video/mp4" />
      </video>
    </div>
  </Dialog>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  video: { type: String, default: "" },
});

defineEmits(["update:visible"]);
</script>

<style lang="scss" scoped>
.product-video {
  width: 100%;
  height: 450px;
  object-fit: cover;
  border-radius: 10px;
}
</style>
