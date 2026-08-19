<template>
  <div class="ms-auto">
    <div class="share-icon">
      <div
        class="d-flex align-items-center gap-2 share-item text-secondary fw-medium"
      >
        <i class="fas fa-share-alt fz-24 text-secondary"></i>
        <span>{{ $t("Products.share") }}</span>
      </div>
      <GlobalSocialsShare />
      <button type="button" class="copyLink ms-auto" @click="$emit('copy-link')">
        <img src="/images/copy-link.svg" :alt="$t('Products.copy_link')" />
        <div :class="{ show: textCoped }" class="textCoped">
          {{ $t("Products.copy_link") }}
        </div>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  textCoped: { type: Boolean, default: false },
});

defineEmits(["copy-link"]);
</script>

<style lang="scss" scoped>
.share-icon {
  justify-content: flex-start;
  gap: 12px;
  display: flex;
  align-items: center;
  gap: 0 16px;
  max-width: min(450px, 100%);
  width: 100%;
  flex-wrap: wrap;
  min-width: 0;

  :deep(.contact-icon) {
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    flex-wrap: wrap;
    max-width: 100%;
    min-width: 0;
  }

  :deep(.social-share-button),
  :deep(.social-share-button--instagram) {
    width: 46px;
    height: 46px;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 8px !important;
    background-color: #f4f5f8 !important;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
    align-items: start;
  }
}

.copyLink {
  width: 40px;
  height: 40px;
  border: 1px solid #eee;
  border-radius: 50%;
  padding: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ebebeb;
  position: relative;

  i {
    font-size: 20px;
    color: #000;
  }
}

.textCoped {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translate(-50%, 0);
  min-width: 110px;
  padding: 10px;
  background-color: #221c4d;
  color: #fff;
  text-align: center;
  font-size: 14px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.3s ease-in-out,
    visibility 0.3s ease-in-out,
    transform 0.3s ease-in-out;
  z-index: 1000;
}

.textCoped::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-width: 6px;
  border-style: solid;
  border-color: #221c4d transparent transparent transparent;
}

.textCoped.show {
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, -15px);
}

.share-item {
  color: #221c4d;
}
</style>
