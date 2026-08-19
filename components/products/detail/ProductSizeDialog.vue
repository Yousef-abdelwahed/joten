<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    :dismissableMask="true"
    modal
    position="center"
    appendTo="body"
    class="custum_dialog_width xxl product-size-dialog"
    :draggable="false"
  >
    <div class="size-popup">
      <h3 class="main-title md mb-4">{{ $t("Products.select_size") }}</h3>

      <div class="size-options row" v-if="product.sizes?.length">
        <div
          class="col-12 col-md-4 col-lg-3 mb-4"
          v-for="(size, index) in product.sizes"
          :key="index"
        >
          <div class="size-option">
            <input
              type="radio"
              :id="'size-' + index"
              :value="size.id"
              v-model="selectedSizeProxy"
              class="size-radio"
            />
            <label
              :for="'size-' + index"
              class="size-label"
              :class="{ active: selectedSize === size.id }"
            >
              <img
                :src="size.image"
                :alt="
                  product?.name
                    ? `${product.name} - ${size.unit || ''} ${size.size || ''}`.trim()
                    : size.unit
                      ? `${size.unit} ${size.size || ''}`
                      : 'Product size'
                "
                loading="lazy"
                class="size-img"
                @error="$emit('image-error', $event)"
              />
              <div
                class="d-flex align-items-center justify-content-between size-name"
              >
                <span class="">
                  {{ size.unit }} : {{ size.size }}
                  {{ size.size_ltr ? size.size_ltr : "" }}</span
                >
                <span class="main-cl">
                  {{ size.price }}
                  <img
                    src="@/assets/images/Saudi_Riyal.svg"
                    :alt="$t('Products.currency')"
                    class="currency-img"
                    v-if="size.price"
                  />
                </span>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div class="actions mt-4" v-if="product.sizes?.length">
        <button
          class="custom-btn md"
          @click="$emit('confirm-size')"
          :disabled="loadingConfirmSize"
        >
          {{ $t("Auth.confirmation") }}
          <span class="spinner-border-sm" v-if="loadingConfirmSize">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </div>
      <GlobalNoData
        v-if="!product.sizes?.length"
        :noData_text="$t('NoData.no_sizes')"
      />
    </div>
  </Dialog>
</template>

<script setup>
const props = defineProps({
  visible: { type: Boolean, default: false },
  product: { type: Object, default: () => ({}) },
  selectedSize: { type: [String, Number], default: null },
  loadingConfirmSize: { type: Boolean, default: false },
});

const emit = defineEmits([
  "update:visible",
  "update:selectedSize",
  "confirm-size",
  "image-error",
]);

const selectedSizeProxy = computed({
  get: () => props.selectedSize,
  set: (value) => emit("update:selectedSize", value),
});
</script>

<style lang="scss" scoped>
.currency-img {
  width: 20px;
  height: 20px;
}

.size-popup {
  padding: 20px;
  text-align: right;

  .size-options {
    .size-img {
      width: 100%;
      height: 130px;
      padding: 10px;
      object-fit: cover;
    }

    .size-name {
      font-size: 14px;
      color: #333;
      padding: 13px 5px;
      display: block;
    }

    .size-option {
      position: relative;
      height: 100%;
      .size-radio {
        position: absolute;
        opacity: 0;
      }

      .size-label {
        cursor: pointer;
        border: 2px solid #222d5a3d;
        border-radius: 8px;
        transition: all 0.3s ease;
        text-align: center;
        height: 100%;
        display: block;
        overflow: hidden;
        &:hover {
          background-color: #f5f5f5;
        }

        &.active {
          border-color: #ffb200;
        }
      }
    }
  }

  .selected-size-display {
    margin-top: 20px;
    padding: 10px;
    background-color: #f5f5f5;
    border-radius: 5px;
    text-align: center;

    .selected-size-name {
      font-weight: bold;
    }
  }

  .actions {
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-top: 30px;
  }
}
</style>

<style lang="scss">
.product-size-dialog.p-dialog {
  width: min(900px, calc(100vw - 32px)) !important;
  max-width: min(900px, calc(100vw - 32px)) !important;
}
</style>
