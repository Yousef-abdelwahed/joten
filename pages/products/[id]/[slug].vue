<template>
  <div class="">
    <div class="container">
      <GlobalBreadcrumb :items="productBreadcrumbItems" />

      <ProductShareBar :text-coped="textCoped" @copy-link="copyLink" />

      <div class="row my-3">
        <div class="col-12 col-lg-5">
          <div class="product-galleria">
            <ProductsGalleria
              :images="product?.images"
              :loading="loading"
              :newImage="product?.image"
              :product-name="product?.name"
            />

            <button
              v-if="!loading && product?.images?.length > 0"
              class="custom-btn sm d-inline-flex"
              @click="productVideo = true"
            >
              {{ $t("Products.product_video") }}
            </button>
          </div>
        </div>

        <div class="col-12 col-lg-7">
          <ProductPurchasePanel
            :product="product"
            :loading="loading"
            :loadingfav="loadingfav"
            :loading-cart="loadingCart"
            :loading-min-price="loadingMinPrice"
            :is-logged-in="isLoggedIn"
            :is-person="isPerson"
            :is-out-of-stock="isOutOfStock"
            :has-real-discount="hasRealDiscount"
            :display-price-amount="displayPriceAmount"
            :display-price-before-discount="displayPriceBeforeDiscount"
            :tabby-promo-key="tabbyPromoKey"
            :tamara-promo-key="tamaraPromoKey"
            :show-tabby-promo-widget="showTabbyPromoWidget"
            :show-tamara-promo-widget="showTamaraPromoWidget"
            :final-selected-color-display="finalSelectedColorDisplay"
            :selected-number="selectedNumber"
            :selected-hexa-num="selectedHexaNum"
            :selected-image-url="selectedImageUrl"
            :selected-size-display="selectedSizeDisplay"
            :locale="locale"
            v-model:cart-num="cartNum"
            v-model:service-details="service_details"
            :sanitize-html="sanitizeHtml"
            @add-to-favorite="addToFavautire(product)"
            @open-color="
              product ? (productColor = true) : (productColor = false)
            "
            @open-size="product ? (productSize = true) : (productSize = false)"
            @update-counter="
              (action) => updateCounter(action, product.quantity)
            "
            @add-to-cart="addToCart(product)"
          />
        </div>
      </div>

      <div class="mb-5">
        <div
          class="accordion accordion-flush mb-5"
          id="accordionFlushExample"
          v-if="!loading"
        >
          <ProductSpecs
            :loading="loading"
            :product="product"
            :spreading-rate="product?.spreading_rate"
            :volume-text="productVolumeText"
            :coverage-text="productCoverageText"
            :spread-title="productSpreadTitle"
            :documents="productDocuments"
          />
        </div>

        <ProductComments
          :comments="productComments"
          :product-id="product?.id || route.params.id"
          @submitted="refreshProductComments"
        />

        <ProductBrandsSection
          :loading="loading"
          :brands="product?.brands || []"
          :responsive-options="responsiveOptions"
        />
      </div>
    </div>

    <ProductVideoDialog v-model:visible="productVideo" :video="product.video" />

    <ProductColorDialog
      v-model:visible="productColor"
      :product="product"
      :loading="loading"
      :loading-confirm-color="loadingConfirmColor"
      v-model:color-search-query="colorSearchQuery"
      :is-searching="isSearching"
      :search-gradients="searchGradients"
      :displayed-colors="displayedColors"
      :selected-color-gradients="selectedColorGradients"
      :selected-color="selectedColor"
      v-model:selected-gradient="selectedGradient"
      :selected-color-display="selectedColorDisplay"
      :selected-gradient-display="selectedGradientDisplay"
      :selected-number="selectedNumber"
      :preview-background-color="previewBackgroundColor"
      :preview-background-image="previewBackgroundImage"
      :colors-slider-responsive-options="colorsSliderResponsiveOptions"
      :colors-total-page="colorsTotalPage"
      :loading-more-colors="loadingMoreColors"
      @clear-search="clearSearch"
      @confirm-color="confirmColor"
      @color-select="onColorSelect"
      @load-more-colors="loadMoreColors"
    />

    <ProductSizeDialog
      v-model:visible="productSize"
      :product="product"
      v-model:selected-size="selectedSize"
      :loading-confirm-size="loadingConfirmSize"
      @confirm-size="confirmSize"
      @image-error="handleImageError"
    />

    <ProductCartNotice
      :show-cart-mini-pulse="showCartMiniPulse"
      :success-add-to-cart="successAddToCart"
      :added-cart-item="addedCartItem"
      :cart-notice-duration="cartNoticeDuration"
      :cart-path="cartPath"
      @close="closeCartNotice"
    />

    <ProductInstallmentDialog
      v-model:visible="Dialog_installment"
      :current-installment-type="currentInstallmentType"
      :installment-data="installmentData"
      :current-installment-plans="currentInstallmentPlans"
      :brand-typies="brandTypies"
    />
  </div>
</template>

<script setup>
import ProductBrandsSection from "@/components/products/detail/ProductBrandsSection.vue";
import ProductCartNotice from "@/components/products/detail/ProductCartNotice.vue";
import ProductColorDialog from "@/components/products/detail/ProductColorDialog.vue";
import ProductComments from "@/components/products/detail/ProductComments.vue";
import ProductInstallmentDialog from "@/components/products/detail/ProductInstallmentDialog.vue";
import ProductPurchasePanel from "@/components/products/detail/ProductPurchasePanel.vue";
import ProductShareBar from "@/components/products/detail/ProductShareBar.vue";
import ProductSizeDialog from "@/components/products/detail/ProductSizeDialog.vue";
import ProductSpecs from "@/components/products/detail/ProductSpecs.vue";
import ProductVideoDialog from "@/components/products/detail/ProductVideoDialog.vue";

definePageMeta({
  titleKey: "Titles.product_details",
  disableLayoutTitle: true,
});

let pageState;
try {
  pageState = await useProductDetailPage();
} catch (error) {
  console.error("[product-details page SSR]", error?.message || error);
  pageState = null;
}

const {
  sanitizeHtml,
  route,
  locale,
  brandTypies,
  productColor,
  productVideo,
  loading,
  loadingfav,
  textCoped,
  service_details,
  Dialog_installment,
  currentInstallmentType,
  installmentData,
  selectedColor,
  selectedGradient,
  colorSearchQuery,
  isSearching,
  colorsTotalPage,
  responsiveOptions,
  colorsSliderResponsiveOptions,
  product,
  handleImageError,
  refreshProductComments,
  selectedSize,
  productSize,
  cartNum,
  loadingCart,
  successAddToCart,
  addedCartItem,
  showCartMiniPulse,
  cartNoticeDuration,
  isLoggedIn,
  isPerson,
  cartPath,
  productBreadcrumbItems,
  productComments,
  productVolumeText,
  productCoverageText,
  productSpreadTitle,
  productDocuments,
  selectedColorDisplay,
  selectedColorGradients,
  searchGradients,
  selectedGradientDisplay,
  selectedNumber,
  selectedHexaNum,
  selectedSizeDisplay,
  finalSelectedColorDisplay,
  previewBackgroundColor,
  previewBackgroundImage,
  selectedImageUrl,
  displayedColors,
  loadingMoreColors,
  isOutOfStock,
  hasRealDiscount,
  displayPriceAmount,
  displayPriceBeforeDiscount,
  closeCartNotice,
  currentInstallmentPlans,
  tabbyPromoKey,
  tamaraPromoKey,
  showTabbyPromoWidget,
  showTamaraPromoWidget,
  confirmColor,
  onColorSelect,
  confirmSize,
  clearSearch,
  loadMoreColors,
  loadingMinPrice,
  loadingConfirmColor,
  loadingConfirmSize,
  copyLink,
  addToCart,
  addToFavautire,
  updateCounter,
} = pageState || {
  sanitizeHtml: (value) => value || "",
  route: useRoute(),
  locale: ref("ar"),
  brandTypies: ref([]),
  productColor: ref(false),
  productVideo: ref(false),
  loading: ref(false),
  loadingfav: ref(false),
  textCoped: ref(false),
  service_details: ref(null),
  Dialog_installment: ref(false),
  currentInstallmentType: ref("tabby"),
  installmentData: ref(null),
  selectedColor: ref(null),
  selectedGradient: ref(null),
  colorSearchQuery: ref(""),
  isSearching: ref(false),
  colorsTotalPage: ref(0),
  responsiveOptions: ref([]),
  colorsSliderResponsiveOptions: ref([]),
  product: ref({}),
  handleImageError: () => {},
  refreshProductComments: async () => {},
  selectedSize: ref(null),
  productSize: ref(false),
  cartNum: ref(1),
  loadingCart: ref(false),
  successAddToCart: ref(false),
  addedCartItem: ref(null),
  showCartMiniPulse: ref(false),
  cartNoticeDuration: 6500,
  isLoggedIn: ref(false),
  isPerson: ref(true),
  cartPath: "/cart",
  productBreadcrumbItems: ref([]),
  productComments: ref([]),
  productVolumeText: ref(""),
  productCoverageText: ref(""),
  productSpreadTitle: ref(""),
  productDocuments: ref([]),
  selectedColorDisplay: ref(""),
  selectedColorGradients: ref([]),
  searchGradients: ref([]),
  selectedGradientDisplay: ref(""),
  selectedNumber: ref(""),
  selectedHexaNum: ref(""),
  selectedSizeDisplay: ref(""),
  finalSelectedColorDisplay: ref(""),
  previewBackgroundColor: ref(""),
  previewBackgroundImage: ref(""),
  selectedImageUrl: ref(""),
  displayedColors: ref([]),
  loadingMoreColors: ref(false),
  isOutOfStock: ref(false),
  hasRealDiscount: ref(false),
  displayPriceAmount: ref(""),
  displayPriceBeforeDiscount: ref(""),
  closeCartNotice: () => {},
  currentInstallmentPlans: ref([]),
  tabbyPromoKey: ref(0),
  tamaraPromoKey: ref(0),
  showTabbyPromoWidget: ref(false),
  showTamaraPromoWidget: ref(false),
  confirmColor: async () => {},
  onColorSelect: async () => {},
  confirmSize: async () => {},
  clearSearch: () => {},
  loadMoreColors: async () => {},
  loadingMinPrice: ref(false),
  loadingConfirmColor: ref(false),
  loadingConfirmSize: ref(false),
  copyLink: () => {},
  addToCart: async () => {},
  addToFavautire: async () => {},
  updateCounter: () => {},
};
</script>

<style lang="scss" scoped>
.products_container {
  max-width: 100%;
  overflow-x: clip;

  :deep(.container),
  :deep(.row),
  :deep([class*="col-"]) {
    max-width: 100%;
    min-width: 0;
  }
}
</style>
