<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    :dismissableMask="true"
    modal
    position="center"
    appendTo="body"
    class="custum_dialog_width xxl-lg product-color-dialog"
    :draggable="false"
  >
    <h3 class="main-title md mb-4">{{ $t("Products.choose_color") }}</h3>

    <div
      class="preview-color"
      :style="
        previewBackgroundColor
          ? {
              backgroundImage: 'url(' + product.cart_color_background_img + ')',
              height: '300px',
              width: '100%',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundColor: previewBackgroundColor,
            }
          : {
              backgroundImage: 'url(' + previewBackgroundImage + ')',
              height: '300px',
              width: '100%',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
      "
    >
      <div class="hint-color hint-shadow">
        {{
          selectedGradientDisplay
            ? selectedGradientDisplay
            : selectedColorDisplay
              ? selectedColorDisplay
              : product.colors?.data && product.colors.data[0]
                ? product.colors.data[0].color_name ||
                  product.colors.data[0].number
                : ""
        }}
        &nbsp; {{ selectedNumber }}
      </div>
    </div>

    <div class="row justify-content-between common-text mb-4">
      <div class="col-12 col-md-6 mb-4">
        <h3>{{ $t("common.search_color_placeholder_desc") }}</h3>
        <p>{{ $t("common.related_colors") }}</p>
      </div>
      <div class="col-12 col-md-6 mb-4">
        <!-- Search Input -->
        <div
          class="search-container mb-4"
          v-if="product.colors?.data?.length > 0"
        >
          <div class="search-input-wrapper">
            <input
              type="text"
              v-model="colorSearchQueryProxy"
              :placeholder="$t('Global.search_color_placeholder_desc')"
              class="search-input"
            />
            <button
              v-if="colorSearchQuery && !isSearching"
              @click="$emit('clear-search')"
              class="clear-search-btn"
              type="button"
            >
              <i class="fas fa-times"></i>
            </button>
            <div v-if="isSearching" class="search-spinner">
              <i class="fas fa-spinner fa-spin"></i>
            </div>
            <div v-if="!isSearching" class="search-spinner">
              <i class="fas fa-search"></i>
            </div>
          </div>
          <div
            v-if="
              colorSearchQuery && searchGradients.length === 0 && !isSearching
            "
            class="no-search-results"
          >
            {{ $t("Global.no_colors_found") }}
          </div>
        </div>
      </div>
    </div>

    <!-- ====================================================== -->
    <!-- SEARCH MODE: عرض الـ gradients مباشرة من نتايج البحث  -->
    <!-- ====================================================== -->
    <div
      class="color-popup"
      v-if="colorSearchQuery.trim() && searchGradients.length > 0"
    >
      <div class="color-options">
        <h3 class="main-title normal common-hint mb-4">
          {{ $t("common.color_trends") }}
        </h3>
        <div class="row">
          <div
            v-for="(grad, idx) in searchGradients"
            :key="'search-grad-' + grad.id + '-' + idx"
            class="col-6 col-md-3 col-lg-2 mb-4"
          >
            <div class="color-option">
              <input
                type="radio"
                :id="'search-grad-' + grad.id"
                :value="grad.id"
                v-model="selectedGradientProxy"
                class="color-radio"
              />
              <label
                :for="'search-grad-' + grad.id"
                class="color-label"
                :style="{ borderColor: grad.hexa_num || '#ccc' }"
              >
                <span
                  class="color-circle"
                  :style="
                    grad.hexa_num
                      ? { background: grad.hexa_num }
                      : {
                          backgroundImage: 'url(' + grad.image + ')',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                  "
                ></span>
                <span class="color-name mb-1">{{ grad.name }}</span>
                <span class="color-code" v-if="grad.number">{{
                  grad.number
                }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div class="actions mt-4">
        <button
          class="custom-btn md"
          @click="$emit('confirm-color')"
          :disabled="loadingConfirmColor"
        >
          {{ $t("Auth.confirmation") }}
          <span class="spinner-border-sm" v-if="loadingConfirmColor">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </div>
    </div>

    <!-- ====================================================== -->
    <!-- NORMAL MODE: عرض الألوان العادية مع الـ slider         -->
    <!-- ====================================================== -->
    <div
      class="color-popup"
      v-if="!colorSearchQuery.trim() && displayedColors.length > 0"
    >
      <!-- colors options -->
      <ProductsSlider
        :slider="displayedColors"
        :loading="loading"
        :numVisible="6"
        :numScroll="1"
        :responsiveOptions="colorsSliderResponsiveOptions"
        :selectedColor="selectedColor"
        @color-select="$emit('color-select', $event)"
      />

      <!-- show gradients if selected color has gradients -->
      <div class="mt-4" v-if="selectedColorGradients.length > 0">
        <div class="color-options">
          <h3 class="main-title normal common-hint mb-4">
            {{ $t("common.color_trends") }}
          </h3>
          <div class="row">
            <div
              v-for="(grad, idx) in selectedColorGradients"
              :key="idx"
              class="col-6 col-md-3 col-lg-2 mb-4"
            >
              <div class="color-option">
                <input
                  type="radio"
                  :id="'grad-' + idx"
                  :value="grad.id"
                  v-model="selectedGradientProxy"
                  class="color-radio"
                />
                <label
                  :for="'grad-' + idx"
                  class="color-label"
                  :style="{ borderColor: grad.hexa_num || '#ccc' }"
                >
                  <span
                    class="color-circle"
                    :style="
                      grad.hexa_num
                        ? { background: grad.hexa_num }
                        : {
                            backgroundImage: 'url(' + grad.image + ')',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                    "
                  ></span>
                  <span class="color-name mb-1">{{ grad.name }}</span>
                  <span class="color-code" v-if="grad.number">{{
                    grad.number
                  }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="selected-color-display" v-if="selectedColor">
        <span class="selected-color-name">{{ selectedColorDisplay }}</span>
      </div>

      <div
        class="selected-color-display"
        v-if="selectedGradient && selectedGradientDisplay"
      >
        <span class="selected-color-name">{{ selectedGradientDisplay }}</span>
      </div>

      <GlobalLoadMore
        v-if="!colorSearchQuery.trim()"
        :shown="displayedColors?.length || 0"
        :total="colorsTotalPage || 0"
        :loading="loadingMoreColors"
        count-key="TrendingColors.showing_count"
        @load-more="$emit('load-more-colors')"
      />

      <div class="actions mt-4">
        <button
          class="custom-btn md"
          @click="$emit('confirm-color')"
          :disabled="loadingConfirmColor"
        >
          {{ $t("Auth.confirmation") }}
          <span class="spinner-border-sm" v-if="loadingConfirmColor">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </div>
    </div>

    <!-- start to no data  -->
    <GlobalNoData
      v-if="!colorSearchQuery.trim() && !displayedColors?.length"
      :noData_text="$t('NoData.no_colors')"
    />
  </Dialog>
</template>

<script setup>
const props = defineProps({
  visible: { type: Boolean, default: false },
  product: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
  loadingConfirmColor: { type: Boolean, default: false },
  colorSearchQuery: { type: String, default: "" },
  isSearching: { type: Boolean, default: false },
  searchGradients: { type: Array, default: () => [] },
  displayedColors: { type: Array, default: () => [] },
  selectedColorGradients: { type: Array, default: () => [] },
  selectedColor: { type: [String, Number], default: null },
  selectedGradient: { type: [String, Number], default: null },
  selectedColorDisplay: { type: String, default: "" },
  selectedGradientDisplay: { type: String, default: "" },
  selectedNumber: { type: [String, Number], default: "" },
  previewBackgroundColor: { type: String, default: "" },
  previewBackgroundImage: { type: String, default: "" },
  colorsSliderResponsiveOptions: { type: Array, default: () => [] },
  colorsTotalPage: { type: Number, default: 0 },
  loadingMoreColors: { type: Boolean, default: false },
});

const emit = defineEmits([
  "update:visible",
  "update:colorSearchQuery",
  "update:selectedGradient",
  "clear-search",
  "confirm-color",
  "color-select",
  "load-more-colors",
]);

const colorSearchQueryProxy = computed({
  get: () => props.colorSearchQuery,
  set: (value) => emit("update:colorSearchQuery", value),
});

const selectedGradientProxy = computed({
  get: () => props.selectedGradient,
  set: (value) => emit("update:selectedGradient", value),
});
</script>

<style lang="scss" scoped>
.common-hint {
  color: #0f1124;
  font-size: 16px;
  font-style: normal;
  font-weight: 700;
  line-height: normal;
  padding-inline-start: 20px;

  @media (max-width: 550px) {
    padding-inline-start: 0;
  }
}

.common-text {
  @media (max-width: 550px) {
    flex-direction: column-reverse;
  }

  h3 {
    color: #0f1124;
    font-size: 16px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
  }

  p {
    color: #0f1124;
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    margin-bottom: 0;
  }
}

.color-popup {
  .color-options {
    padding: 15px 14px;
    width: calc(100% - 20px);
    margin: 0 auto;
    background-color: #fff;
    box-shadow: 0px 0px 4px rgba(0, 0, 0, 20%);
    border-radius: 10px;

    .color-option {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      text-align: center;

      .color-radio {
        position: absolute;
        opacity: 0;

        &:checked + .color-label {
          border-color: var(--main) !important;
        }
      }

      .color-label {
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        border: 1.8px solid transparent;
        box-shadow: 0 0 3px rgba(6, 23, 148, 0.2392156863);
        border-radius: 12px;
        transition: all 0.3s ease;
        height: 152px;
        width: 128px;
        max-width: 100%;
        border-radius: 12px;
        overflow: hidden;

        @media (max-width: 767px) {
          width: 100%;
          height: 140px;
        }

        .color-circle {
          width: 100%;
          height: 65%;
          transition: all 0.3s ease;
          margin-bottom: 5px;
        }

        .color-name {
          font-size: 14px;
          color: #333;
        }

        .color-code {
          font-size: 12px;
          color: #777;
        }
      }
    }

    .color-code,
    .color-name {
      font-size: 13px;
    }
  }

  .selected-color-display {
    margin-top: 20px;
    padding: 10px;
    background-color: #f5f5f5;
    border-radius: 5px;
    text-align: center;

    &:empty {
      display: none;
    }

    .selected-color-name {
      font-weight: bold;
    }

    .selected-color-code {
      color: #666;
    }
  }

  .actions {
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-top: 30px;
  }
}

.search-container {
  width: 300px;
  max-width: 100%;
  margin-inline-start: auto;

  @media (max-width: 550px) {
    width: 100%;
  }

  .search-input-wrapper {
    position: relative;

    .search-input {
      padding-left: 40px;
      padding-right: 40px;
      border: 1px solid #c6ceda;
      border-radius: 8px;
      font-size: 14px;
      height: 45px;
      background-color: #fff;
      color: #000;
      font-family: "main_font", sans-serif;
      width: 100%;

      &:focus {
        border-color: var(--main);
        box-shadow: 0 0 0 0.2rem rgba(var(--main-rgb), 0.25);
        outline: none;
      }
    }

    .clear-search-btn {
      position: absolute;
      inset-inline-end: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: #999;
      cursor: pointer;
      padding: 5px;

      &:hover {
        color: #ffb200;
      }
    }

    .search-spinner {
      position: absolute;
      inset-inline-start: 15px;
      top: 50%;
      transform: translateY(-50%);
      color: #6c7570;
    }
  }

  .no-search-results {
    text-align: center;
    color: #5d6673;
    font-size: 14px;
    margin-top: 10px;
    padding: 15px;
    background-color: #dcdfe3;
    border-radius: 8px;
  }
}

.preview-color {
  display: flex;
  align-items: center;
  overflow: hidden;
  justify-content: space-between;
  margin-bottom: 30px;
  border-radius: 8px;
  position: relative;

  @media (max-width: 550px) {
    height: 200px;
  }

  img {
    height: 380px;
    object-fit: cover;
    width: 600px;

    @media (max-width: 550px) {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }
  }

  .hint-color {
    flex-shrink: 0;
    padding-inline-start: 20px;
    font-size: 18px;
    color: #fff;
    text-shadow: 0 0 3px rgba(0, 0, 0, 0.5);
  }
}
</style>

<style lang="scss">
.product-color-dialog.p-dialog {
  width: min(1100px, calc(100vw - 32px)) !important;
  max-width: min(1100px, calc(100vw - 32px)) !important;
}

@media (max-width: 575px) {
  .product-color-dialog.p-dialog {
    width: calc(100vw - 24px) !important;
  }
}
</style>
