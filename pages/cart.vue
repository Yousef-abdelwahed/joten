<template>
  <div class="container">
    <div
      ref="cartOrderHeroRef"
      class="cart-order-hero"
      v-if="checkoutStep === 'checkout' && cartsData?.length"
    >
      <div class="cart-order-main">
        <div class="cart-order-title">
          <span class="cart-order-logo">
            <img
              :src="cartsData[0]?.image"
              :alt="cartsData[0]?.name || $t('Products.order_total')"
              loading="lazy"
            />
          </span>
          <h1>{{ $t("Products.order_total") }}</h1>
        </div>
        <div v-if="isPerson" class="cart-order-total">
          <strong>{{ totalPrice?.final_total || totalPrice?.products }}</strong>
          <span>{{ $t("Products.currency") }}</span>
        </div>
        <div v-else class="cart-order-quotation">
          <i class="fa-regular fa-file-lines" aria-hidden="true"></i>
          <span>{{ $t("Products.quotation_price_short") }}</span>
        </div>
      </div>

      <div class="cart-order-coupon">
        <button
          type="button"
          class="cart-order-coupon-link"
          v-if="appliedCouponCode"
          @click="removeCoupon"
          :disabled="couponLoading"
        >
          <i
            v-if="couponLoading"
            class="fa-solid fa-spinner fa-spin"
            aria-hidden="true"
          ></i>
          <span v-else>
            {{ $t("Products.used_coupon", { code: appliedCouponCode }) }}
          </span>
        </button>
        <button
          type="button"
          class="cart-order-coupon-link"
          v-else
          @click="showCouponInput = !showCouponInput"
        >
          {{ $t("Products.have_coupon") }}
        </button>

        <div class="cart-order-coupon-control" v-if="showCouponInput">
          <button
            type="button"
            class="cart-order-coupon-apply"
            @click="applyCoupon"
            :disabled="couponLoading"
          >
            <i class="fa-solid fa-spinner fa-spin" v-if="couponLoading"></i>
            <span v-else>{{ $t("Global.apply") }}</span>
          </button>
          <input
            v-model.trim="couponCode"
            type="text"
            :placeholder="$t('Products.enter_coupon')"
            @keyup.enter="applyCoupon"
          />
        </div>
      </div>

      <button
        type="button"
        class="cart-details-pill"
        :class="{ 'cart-details-pill--fixed': isOrderDetailsPillFixed }"
        @click="orderDetailsVisible = true"
      >
        {{ $t("Global.order_details") }}
      </button>
    </div>

    <div class="row">
      <div
        class="col-12"
        :class="
          isPerson && checkoutStep === 'review' ? 'col-lg-9 col-md-8' : ''
        "
      >
        <div class="checkout-sections">
          <!-- product specifications -->
          <section
            class="checkout-section products-section"
            v-if="checkoutStep === 'review'"
          >
            <div class="section-title main-title">
              <span>{{ $t("Products.products") }}</span>
            </div>
            <div class="section-content">
              <div class="section-body">
                <div class="mb-4">
                  <CartItem
                    :carts="cartsData"
                    :totalPrice="totalPrice"
                    :propTitle="$t('products.empty_cart')"
                    :cartTool="true"
                    @UpdateCart="UpdateCartDetails"
                    @removeCart="UpdateCartDetails"
                    :cartLoading="loading"
                    :hasLoadedOnce="hasLoadedOnce"
                  />

                  <GlobalLoadMore
                    :shown="cartsData.length"
                    :total="totalPage || 0"
                    :loading="loadingMore"
                    @load-more="loadMore"
                  />
                </div>
              </div>
            </div>
          </section>

          <section
            class="checkout-section"
            v-if="checkoutStep === 'checkout' && (loading || cartsData?.length)"
          >
            <div class="section-title main-title">
              <span>{{ $t("Products.delivery_method") }}</span>
            </div>
            <div class="section-content">
              <div class="section-body">
                <div
                  class="delivery-methods"
                  role="radiogroup"
                  :aria-label="$t('Products.delivery_method')"
                >
                  <button
                    v-for="method in deliveryMethods"
                    :key="method.value"
                    type="button"
                    class="delivery-method-card"
                    :class="{ selected: deliveryMethod === method.value }"
                    role="radio"
                    :aria-checked="deliveryMethod === method.value"
                    @click="selectDeliveryMethod(method.value)"
                  >
                    <span class="delivery-method-icon">
                      <i :class="method.icon"></i>
                    </span>
                    <span class="delivery-method-text">
                      <strong>{{ method.label }}</strong>
                      <small>{{ method.description }}</small>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section
            class="checkout-section"
            v-if="
              checkoutStep === 'checkout' &&
              (loading || cartsData?.length) &&
              isHomeDelivery
            "
          >
            <div class="section-title main-title">
              <span>{{ $t("Products.delivery_address") }}</span>
            </div>
            <div class="section-content">
              <div class="section-body">
                <Transition name="checkout-address-collapse" mode="out-in">
                  <div
                    key="selected-address"
                    class="checkout-selected-address"
                    v-if="!loading && activeAddress && !showCheckoutAddressList"
                  >
                    <div class="card_location isDefault">
                      <div class="header-location">
                        <h4 class="title">
                          {{ $t("Service.title_location") }} :
                          <span class="hint">{{ activeAddress.title }}</span>
                        </h4>
                        <i class="fa-solid fa-check-double main-cl"></i>
                      </div>
                      <div class="content-location">
                        <span class="name">{{
                          activeAddress.description
                        }}</span>
                        <p class="location">{{ $t("Service.location") }}</p>
                        <span class="location-desc">
                          <i
                            class="fa-solid fa-location-dot color-red fz-16 mr-1"
                          ></i>
                          {{ activeAddress.map_desc }}
                        </span>
                      </div>
                    </div>

                    <div class="checkout-address-actions">
                      <button
                        type="button"
                        class="checkout-address-action"
                        @click="openEditAddressDialog(activeAddress)"
                      >
                        <i class="fa-regular fa-pen-to-square"></i>
                        {{ $t("Global.edit") }}
                      </button>
                      <button
                        type="button"
                        class="checkout-address-action"
                        @click="checkoutAddressListOpen = true"
                      >
                        <i class="fa-solid fa-location-dot"></i>
                        {{ $t("Service.select_address") }}
                      </button>
                    </div>
                  </div>

                  <div
                    key="address-list"
                    class="checkout-address-list"
                    v-else-if="!loading && showCheckoutAddressList"
                  >
                    <div class="row">
                      <div
                        class="col-12 col-md-6 mb-4"
                        v-for="address in addresses"
                        :key="address.id"
                      >
                        <div class="card_location">
                          <div class="header-location">
                            <h4 class="title">
                              {{ $t("Service.title_location") }} :
                              <span class="hint">{{ address.title }}</span>
                            </h4>
                            <i
                              class="fa-solid fa-check-double main-cl"
                              v-if="address.is_active"
                            ></i>
                            <button
                              type="button"
                              class="custom-btn"
                              v-if="!address.is_active"
                              @click.prevent="changeAddress(address)"
                            >
                              {{ $t("Service.select") }}
                            </button>
                          </div>
                          <div class="content-location">
                            <span class="name">{{ address.description }}</span>
                            <p class="location">
                              {{ $t("Service.location") }}
                            </p>
                            <span class="location-desc">
                              <i
                                class="fa-solid fa-location-dot color-red fz-16 mr-1"
                              ></i>
                              {{ address.map_desc }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <GlobalLoadMore
                      :shown="addresses.length"
                      :total="totalAddressPage || 0"
                      :loading="loadingAddressMore"
                      @load-more="loadMoreAddresses"
                    />
                    <button
                      type="button"
                      @click="openAddAddressDialog"
                      class="add-location card_location"
                    >
                      <i class="fas fa-plus fz-30 bold main-cl"></i>
                      <span class="add bold fz-16 main-cl">{{
                        $t("Service.add_location")
                      }}</span>
                    </button>
                  </div>
                </Transition>

                <div class="checkout-note-collapse">
                  <button
                    type="button"
                    class="checkout-note-toggle"
                    @click="checkoutNotesOpen = !checkoutNotesOpen"
                  >
                    <span class="checkout-note-title">
                      <i class="fa-regular fa-note-sticky"></i>
                      {{ $t("Products.service_notes") }}
                    </span>
                    <span class="checkout-note-meta">
                      <span v-if="notes" class="checkout-note-preview">
                        {{ notes }}
                      </span>
                      <i
                        class="fa-solid fa-chevron-down"
                        :class="{ 'is-open': checkoutNotesOpen }"
                      ></i>
                    </span>
                  </button>

                  <Transition name="checkout-address-collapse">
                    <div
                      v-show="checkoutNotesOpen"
                      class="form-group checkout-note-form"
                    >
                      <textarea
                        class="main_input main_area mb-4"
                        v-model="notes"
                        :placeholder="$t('Products.service_notes')"
                      ></textarea>
                    </div>
                  </Transition>
                </div>
              </div>
            </div>
          </section>

          <!-- Shipping Companies Section -->
          <section
            class="checkout-section"
            v-if="
              checkoutStep === 'checkout' &&
              (loading || cartsData?.length) &&
              isHomeDelivery
            "
          >
            <div class="section-title main-title">
              <span>{{ $t("Products.shipping_company") }}</span>
            </div>
            <div class="section-content">
              <div class="shipping-body">
                <Transition name="checkout-address-collapse" mode="out-in">
                  <div
                    key="selected-shipping"
                    class="checkout-selected-shipping"
                    v-if="
                      !loading &&
                      displaySelectedShippingCompany &&
                      !showCheckoutShippingList
                    "
                  >
                    <div class="shipping-option-card selected">
                      <div class="shipping-option-content">
                        <div class="d-flex align-items-center gap-3">
                          <div class="shipping-radio">
                            <div class="radio-circle selected"></div>
                          </div>
                          <div class="shipping-icon">
                            <img
                              :src="
                                displaySelectedShippingCompany.logo ||
                                truckDeliveryIcon
                              "
                              :alt="
                                displaySelectedShippingCompany.company_name ||
                                $t('Products.shipping_company')
                              "
                              class="shipping-icon-img"
                            />
                          </div>
                        </div>
                        <div class="shipping-info">
                          <h4 class="shipping-title">
                            {{ displaySelectedShippingCompany.company_name }}
                          </h4>
                          <p class="shipping-time">
                            {{
                              formatShippingDuration(
                                displaySelectedShippingCompany.shipping_duration,
                              )
                            }}
                          </p>
                        </div>
                        <div class="shipping-price">
                          {{ displaySelectedShippingCompany.shipping_cost }}
                          {{
                            displaySelectedShippingCompany.currency ||
                            $t("Products.currency")
                          }}
                        </div>
                      </div>
                    </div>

                    <div class="checkout-address-actions">
                      <button
                        type="button"
                        class="checkout-address-action"
                        @click="checkoutShippingListOpen = true"
                      >
                        <i class="fa-solid fa-truck"></i>
                        {{ $t("Products.change_shipping_company") }}
                      </button>
                    </div>
                  </div>

                  <div
                    key="shipping-list"
                    class="checkout-shipping-list"
                    v-else-if="!loading && showCheckoutShippingList"
                  >
                    <div
                      class="shipping-companies-container"
                      v-if="displayShippingCompanies.length > 0"
                    >
                      <div
                        v-for="company in displayShippingCompanies"
                        :key="getShippingCompanyId(company)"
                        class="shipping-option-card"
                        :class="{
                          selected: isShippingCompanySelected(company),
                        }"
                        @click="handleShippingCompanyClick(company)"
                      >
                        <div class="shipping-option-content">
                          <div class="d-flex align-items-center gap-3">
                            <div class="shipping-radio">
                              <div
                                class="radio-circle"
                                :class="{
                                  selected: isShippingCompanySelected(company),
                                }"
                              ></div>
                            </div>
                            <div class="shipping-icon">
                              <img
                                :src="company.logo || truckDeliveryIcon"
                                :alt="
                                  company.company_name ||
                                  $t('Products.shipping_company')
                                "
                                class="shipping-icon-img"
                              />
                            </div>
                          </div>
                          <div class="shipping-info">
                            <h4 class="shipping-title">
                              {{ company.company_name }}
                            </h4>
                            <p class="shipping-time">
                              {{
                                formatShippingDuration(
                                  company.shipping_duration,
                                )
                              }}
                            </p>
                          </div>
                          <div class="shipping-price">
                            {{ company.shipping_cost }}
                            {{ company.currency || $t("Products.currency") }}
                          </div>
                        </div>
                      </div>
                    </div>
                    <GlobalNoData
                      v-else
                      :noData_text="$t('Service.no_shipping_companies')"
                    />
                  </div>

                  <div v-else-if="loading" class="text-center p-4">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                  </div>
                </Transition>
              </div>
            </div>
          </section>

          <section
            class="checkout-section"
            v-if="
              checkoutStep === 'checkout' &&
              (loading || cartsData?.length) &&
              isBranchPickup
            "
          >
            <div class="section-title main-title">
              <span>{{ $t("Products.select_branch") }}</span>
            </div>
            <div class="section-content">
              <div class="section-body">
                <div v-if="branchesLoading" class="text-center p-4">
                  <i class="fa-solid fa-spinner fa-spin"></i>
                </div>
                <div v-else-if="branches.length" class="branch-options">
                  <button
                    v-for="branch in branches"
                    :key="branch.id"
                    type="button"
                    class="branch-option-card"
                    :class="{ selected: selectedBranch?.id === branch.id }"
                    @click="selectBranch(branch)"
                  >
                    <span class="branch-pin">
                      <i class="fa-solid fa-location-dot"></i>
                    </span>
                    <span class="branch-option-content">
                      <strong>{{ branch.name }}</strong>
                      <small v-if="branch.address">{{ branch.address }}</small>
                      <small v-if="branch.city">{{ branch.city }}</small>
                    </span>
                  </button>
                </div>
                <GlobalNoData v-else :noData_text="$t('Service.no_branches')" />
              </div>
            </div>
          </section>

          <section
            class="checkout-section cart-empty-checkout"
            v-if="isCheckoutCartEmpty"
          >
            <div class="section-content">
              <div class="section-body cart-empty-checkout-body">
                <GlobalNoData :noData_text="$t('products.empty_cart')" />
                <p class="cart-empty-checkout-desc">
                  {{ $t("Products.empty_cart_checkout_desc") }}
                </p>
                <NuxtLink
                  :to="productsPath"
                  class="custom-btn md d-inline-flex"
                >
                  {{ $t("Products.continue_shopping_btn") }}
                </NuxtLink>
              </div>
            </div>
          </section>

          <CartPaymentSection
            v-if="showCheckoutPayment"
            :payment-methods="paymentMethods"
            :brand-typies="brandTypies"
            :selected-payment-id="selectedPaymentId"
            :brand-id="brand_id"
            :embedded-active="showPaymentEmbedded && paymentOrderCreated"
            :loading="paymentBrandsLoading || !paymentBrandsLoaded"
            @select-payment="selectPaymentMethod"
            @select-brand="selectPaymentBrand"
          >
            <template #panel>
              <PaymentMyFatoorahEmbedded
                v-if="showPaymentEmbedded && paymentEmbeddedSession"
                :key="`${paymentEmbeddedSession.sessionId}-${brand_id}-${selectedCartEmbeddedOption}-${paymentOrderCreated}`"
                :session="paymentEmbeddedSession"
                :language="locale"
                :brand-panel-type="selectedCartEmbeddedPanelType"
                :payment-options="cartEmbeddedPaymentOptions"
                compact
                hide-demo-badge
                container-id="cart-payment-inline-mf"
                @success="onCartMyFatoorahPaymentSuccess"
                @error="onCartMyFatoorahPaymentError"
              >
                <template #before-container>
                  <div class="cart-embedded-methods">
                    <button
                      v-for="method in cartEmbeddedMethods"
                      :key="method.option"
                      type="button"
                      class="cart-embedded-method"
                      :class="{
                        active: selectedCartEmbeddedOption === method.option,
                      }"
                      @click="selectCartEmbeddedMethod(method)"
                    >
                      <span class="cart-embedded-method-icon">
                        <i
                          v-if="method.icon"
                          :class="method.icon"
                          aria-hidden="true"
                        ></i>
                        <span v-else>{{ method.mark }}</span>
                      </span>
                      <span>{{ $t(method.labelKey) }}</span>
                    </button>
                  </div>
                </template>
              </PaymentMyFatoorahEmbedded>
              <p v-else-if="selectedPaymentId === 2" class="payment-panel-note">
                <strong>{{ $t("Home.portfolio") }}</strong>
                {{ $t("Global.pay_wallet") }}
              </p>
              <p
                v-else-if="selectedPaymentId === ONLINE_PAY_TYPE && brand_id"
                class="payment-panel-note"
              >
                <strong>{{ selectedPaymentBrandName }}</strong>
                {{ $t("Products.confirm_payment") }}
              </p>
              <p v-else class="payment-panel-placeholder">
                {{ $t("Products.payment_panel_placeholder") }}
              </p>
            </template>
          </CartPaymentSection>

          <button
            v-if="
              showCheckoutPayment &&
              !(showPaymentEmbedded && paymentOrderCreated)
            "
            class="custom-btn w-100 checkout-submit-btn checkout-main-submit-btn"
            @click="handleSummaryAction"
          >
            {{ checkoutSubmitLabel }}
            <span class="spinner-border-sm" v-if="createOrderLoading">
              <i class="fa-solid fa-spinner fa-spin fz-16"></i>
            </span>
          </button>
        </div>
      </div>

      <!-- Cart Summary Sidebar -->
      <div
        class="col-12 col-lg-3 col-md-4"
        v-if="isPerson && cartsData?.length && checkoutStep === 'review'"
      >
        <div class="CartLayout">
          <div
            v-if="showProductDiscount"
            class="d-flex justify-content-between gap-2 flex-wrap mb-3 with_mb"
          >
            <p class="main-title mb-0 headDetails">
              {{ $t("Products.discount") }} :
            </p>
            <span
              class="main-title main-cl mb-0 priceDetails"
              v-if="!loading_details"
            >
              {{ totalPrice?.discount_amount }} {{ $t("Products.currency") }}
            </span>
            <Skeleton
              v-if="loading_details"
              width="80px"
              height=".7rem"
              class="mb-3 small"
            ></Skeleton>
          </div>

          <div
            v-if="showCouponAmount"
            class="d-flex justify-content-between gap-2 flex-wrap mb-3 with_mb"
          >
            <p class="main-title mb-0 headDetails">
              {{ couponDiscountLabel }} :
            </p>
            <span
              class="main-title main-cl mb-0 priceDetails"
              v-if="!loading_details"
            >
              {{ totalPrice?.coupon_amount }} {{ $t("Products.currency") }}
            </span>
            <Skeleton
              v-if="loading_details"
              width="80px"
              height=".7rem"
              class="mb-3 small"
            ></Skeleton>
          </div>

          <div
            class="d-flex justify-content-between gap-2 flex-wrap mb-3 with_mb"
          >
            <p class="main-title mb-0 headDetails">
              {{ $t("Products.delivery") }} :
            </p>
            <span
              class="main-title main-cl mb-0 priceDetails"
              v-if="!loading_details && totalPrice?.delivery_price"
            >
              {{ totalPrice?.delivery_price }} {{ $t("Products.currency") }}</span>
            <Skeleton
              v-if="loading_details"
              width="80px"
              height=".7rem"
              class="mb-3 small"
            ></Skeleton>
          </div>

          <div class="d-flex justify-content-between gap-2 flex-wrap mb-4">
            <p class="main-title mb-0 headDetails">
              {{ $t("Products.final_total") }} :
            </p>
            <span
              class="main-title main-cl mb-0 priceDetails"
              v-if="!loading_details && totalPrice?.final_total"
            >
              {{ totalPrice?.final_total }} {{ $t("Products.currency") }}</span
            >
            <Skeleton
              v-if="loading_details"
              width="80px"
              height=".7rem"
              class="mb-3 small"
            ></Skeleton>
          </div>
        </div>
        <button
          v-if="
            (checkoutStep === 'review' || checkoutFulfillmentConfirmed) &&
            !(showPaymentEmbedded && paymentOrderCreated)
          "
          class="custom-btn w-100 checkout-submit-btn"
          @click="handleSummaryAction"
        >
          {{ checkoutSubmitLabel }}
          <span class="spinner-border-sm" v-if="createOrderLoading">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </div>
      <div class="buy" v-if="!isPerson && cartsData?.length">
        <button
          class="custom-btn w-100 checkout-submit-btn"
          @click="handleSummaryAction"
        >
          {{ checkoutSubmitLabel }}
          <span class="spinner-border-sm" v-if="createOrderLoading">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </div>
    </div>

    <!-- successfullySent dialog -->
    <Dialog
      v-model:visible="successfullySent"
      dismissableMask
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <div class="text-center">
        <img
          src="@/assets/images/car-img.svg"
          loading="lazy"
          :alt="successDialogTitle"
          class="check-img"
        />
        <h3 class="main-title md main-cl bold mb-3">
          {{ successDialogTitle }}
        </h3>
        <h6 class="desc main-cl fw-400 mb-4">
          {{ successDialogDescription }}
        </h6>
        <NuxtLink
          :to="successDialogActionPath"
          class="custom-btn md d-inline-flex"
          @click="successfullySent = false"
        >
          {{ successDialogActionLabel }}
        </NuxtLink>
      </div>
    </Dialog>

    <Dialog
      v-model:visible="addAddressDialogVisible"
      modal
      :draggable="false"
      class="cart-address-dialog"
    >
      <template #header>
        <h2 class="cart-address-dialog-title">
          {{ cartAddressDialogTitle }}
        </h2>
      </template>

      <form class="cart-address-form" @submit.prevent="submitCartAddress">
        <div
          class="cart-address-map-shell"
          :class="
            locale === 'ar'
              ? 'cart-address-map-shell--rtl'
              : 'cart-address-map-shell--ltr'
          "
        >
          <GlobalGoogleMap
            v-model:visible="addAddressDialogVisible"
            @closeModal="updateCartAddress"
            @updateAddress="handleCartAddressUpdate"
            @handleClose="closeAddAddressDialog"
            :show_inputs="false"
            :lat="cartAddressLocation.lat"
            :lng="cartAddressLocation.lng"
            :current_location="cartAddressCurrentLocation"
            :current_location_button="true"
            :title="$t('Global.current_location')"
            :showAsDialog="false"
            :submit_location="true"
          />
        </div>

        <div class="form-group">
          <label class="label">{{ $t("Service.title_location") }}</label>
          <div class="main_input">
            <input
              v-model.trim="cartAddressTitle"
              type="text"
              class="custum-input-icon"
              :placeholder="$t('Service.enter_address')"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="label">{{ $t("Products.service_notes") }}</label>
          <textarea
            v-model.trim="cartAddressDescription"
            class="main_input main_area"
            :placeholder="$t('Products.service_notes')"
          ></textarea>
        </div>

        <button type="submit" class="custom-btn w-100">
          {{ $t("Global.save_address") }}
          <span class="spinner-border-sm" v-if="addAddressDialogLoading">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </form>
    </Dialog>

    <Dialog
      v-model:visible="orderDetailsVisible"
      modal
      :closable="false"
      :draggable="false"
      :dir="locale === 'ar' ? 'rtl' : 'ltr'"
      :position="locale === 'ar' ? 'right' : 'left'"
      :class="[
        'cart-details-dialog',
        locale === 'ar'
          ? 'cart-details-dialog--rtl'
          : 'cart-details-dialog--ltr',
      ]"
    >
      <template #header>
        <div class="cart-details-header">
          <h2>{{ $t("Global.order_details") }}</h2>
          <button
            type="button"
            class="cart-details-close"
            :aria-label="$t('Auth.close')"
            @click="orderDetailsVisible = false"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </template>

      <div class="cart-details-drawer" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
        <div v-for="item in cartsData" :key="item.id" class="cart-details-line">
          <button
            type="button"
            class="cart-details-remove"
            @click="removeDetailCartItem(item)"
            :disabled="detailCartRemoveLoading[item.id]"
            :aria-label="$t('Global.delete')"
          >
            <i
              v-if="detailCartRemoveLoading[item.id]"
              class="fa-solid fa-spinner fa-spin"
            ></i>
            <i v-else class="fa-solid fa-xmark"></i>
          </button>
          <img :src="item.image" :alt="item.name" loading="lazy" />
          <div class="cart-details-product-copy">
            <strong>{{ item.name }}</strong>
            <small v-if="item.color">{{ item.color }}</small>
          </div>
          <div
            class="cart-details-counter"
            :aria-label="$t('Products.quantity')"
          >
            <button
              type="button"
              @click="updateDetailCartQuantity(item, 'minus')"
              :disabled="detailCartLoading[item.id] || item.cart_quantity <= 1"
            >
              <i class="fa-solid fa-minus"></i>
            </button>
            <span>{{ item.cart_quantity }}</span>
            <button
              type="button"
              @click="updateDetailCartQuantity(item, 'plus')"
              :disabled="detailCartLoading[item.id]"
            >
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
          <b v-if="isPerson"
            >{{ item.total_products || item.final_total }}
            {{ $t("Products.currency") }}</b
          >
          <b v-else class="cart-details-quote-price">
            {{ $t("Products.quotation_price_short") }}
          </b>
        </div>

        <div v-if="isPerson" class="cart-details-summary">
          <div v-if="showProductDiscount">
            <span>{{ $t("Products.discount") }}</span>
            <strong
              >{{ totalPrice?.discount_amount }}
              {{ $t("Products.currency") }}</strong
            >
          </div>
          <div v-if="showCouponAmount">
            <span>{{ couponDiscountLabel }}</span>
            <strong
              >{{ totalPrice?.coupon_amount }}
              {{ $t("Products.currency") }}</strong
            >
          </div>
          <div>
            <span>{{ $t("Global.shipping_cost") }}</span>
            <strong
              >{{ totalPrice?.delivery_price || "0.00" }}
              {{ $t("Products.currency") }}</strong
            >
          </div>
          <div class="cart-details-summary-total">
            <span>{{ $t("Products.order_total") }}</span>
            <strong
              >{{ totalPrice?.final_total }}
              {{ $t("Products.currency") }}</strong
            >
          </div>
        </div>
        <div v-else class="cart-details-quotation">
          <i class="fa-regular fa-file-lines" aria-hidden="true"></i>
          <div>
            <strong>{{ $t("Products.quotation_price_title") }}</strong>
            <span>{{ $t("Products.quotation_price_desc") }}</span>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import walletIcon from "@/assets/images/wallety.svg";
import truckDeliveryIcon from "@/assets/images/truck-delivery.png";
import {
  findBrandById,
  isInstallmentBrand,
  isMadaBrand,
  isVisaBrand,
  ONLINE_PAY_TYPE,
  resolveBrandLabelKey,
  resolveBrandPayType,
  resolveBrandPanelType,
} from "@/utils/paymentBrand";

definePageMeta({
  titleKey: "Titles.cart",
});

const authStore = useAuthStore();
const { cartVal, user, lat, lng } = storeToRefs(authStore);
const userTypeCookie = useCookie("user_type");
const tokenCookie = useCookie("token");
const { getGuestId, initializeGuest } = useGuestUser();
const { openAuthDialog } = useAuthDialog();
const isAuthenticated = computed(() => Boolean(tokenCookie.value));
const isPerson = ref(
  !tokenCookie.value
    ? true
    : (userTypeCookie.value || user.value?.user_type) === "person",
);

const loading = ref(true);
const loadingMore = ref(false);
const hasLoadedOnce = ref(false);
const createOrderLoading = ref(false);
const loading_details = ref(false);
const successfullySent = ref(false);
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);
const cart_details = ref({});
const cartId = ref(null);
const address_id = ref(null);
const OrderID = ref(null);

import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });
const notes = ref(null);
const { locale } = useI18n();

const config = computed(() => {
  const headers = {
    lang: locale.value,
  };
  if (tokenCookie.value) {
    headers.Authorization = `Bearer ${tokenCookie.value}`;
  }
  return { headers };
});

const resolveCartUrl = async (url) => {
  if (tokenCookie.value) return url;
  const guestId = await getGuestId();
  return withGuestIdQuery(url, guestId);
};

const prepareGuestFormData = async (formData) => {
  if (tokenCookie.value) return formData;
  const guestId = await getGuestId();
  appendGuestIdToFormData(formData, guestId);
  return formData;
};

const syncPersonTypeFromAuth = () => {
  const userType = userTypeCookie.value || user.value?.user_type;
  isPerson.value = tokenCookie.value ? userType === "person" : true;
};

const requireAuthForCheckout = (onSuccess) => {
  if (isAuthenticated.value) return true;
  openAuthDialog("login", {
    onSuccess: async () => {
      syncPersonTypeFromAuth();
      await getCart();
      if (typeof onSuccess === "function") {
        await onSuccess();
      }
    },
  });
  return false;
};

const totalPrice = ref();
const cartsData = ref([]);
const addresses = ref([]);
const branches = ref([]);
const selectedBranch = ref(null);
const branchesLoading = ref(false);
const selectedPaymentId = ref(null); // first reversed brand (e.g. mada) applied by PaymentSection
const brandTypies = ref([]);
const paymentBrandsLoading = ref(false);
const paymentBrandsLoaded = ref(false);
const brand_id = ref(null);
const cartOrderHeroRef = ref(null);
const isOrderDetailsPillFixed = ref(false);
const couponCode = ref("");
const appliedCouponCode = ref("");
const couponLoading = ref(false);
const showCouponInput = ref(false);
const route = useRoute();
const router = useRouter();
const checkoutStep = ref(
  route.query.step === "checkout" ? "checkout" : "review",
);
const orderDetailsVisible = ref(false);
const paymentFrameUrl = ref("");
const myFatoorahSession = ref(null);
const paymentOrderCreated = ref(false);
const selectedCartEmbeddedOption = ref("Card");
const cartEmbeddedPaymentOptions = computed(() => [
  selectedCartEmbeddedOption.value,
]);
const cartEmbeddedMethods = [
  {
    option: "Card",
    labelKey: "Products.payment_card",
    panelType: "card",
    icon: "fa-regular fa-credit-card",
  },
  {
    option: "ApplePay",
    labelKey: "Products.apple_pay",
    panelType: "apple_pay",
    icon: "fa-brands fa-apple",
  },
  {
    option: "STCPay",
    labelKey: "Products.stc_pay",
    panelType: "stc_pay",
    mark: "stc",
  },
];
const {
  openPaymentWindow,
  navigatePaymentWindow,
  closePaymentWindow,
  getPaymentRedirectUrl: resolveGatewayPaymentUrl,
} = useGatewayPayment();
const detailCartLoading = ref({});
const detailCartRemoveLoading = ref({});
const detailCartQuantityTimers = ref({});
const detailCartPendingQuantity = ref({});
const currentAddressPage = ref(1);
const pageAddressLimit = ref();
const totalAddressPage = ref(0);
const loadingAddressMore = ref(false);
const addAddressDialogVisible = ref(false);
const addAddressDialogLoading = ref(false);
const checkoutAddressListOpen = ref(false);
const checkoutNotesOpen = ref(false);
const checkoutShippingListOpen = ref(false);
const cartAddressEditId = ref(null);
const cartAddressTitle = ref("");
const cartAddressDescription = ref("");
const cartAddressValue = ref("");
const cartAddressCurrentLocation = ref(false);
const cartAddressLocation = ref({
  lat: Number(lat.value) || 21.543333,
  lng: Number(lng.value) || 39.172779,
});
const deliveryMethod = ref("home");
const checkoutFulfillmentConfirmed = ref(false);
const deliveryMethods = computed(() => [
  {
    value: "home",
    label: t("Products.home_delivery"),
    description: t("Products.home_delivery_desc"),
    icon: "fa-solid fa-truck",
  },
  {
    value: "branch",
    label: t("Products.branch_pickup"),
    description: t("Products.branch_pickup_desc"),
    icon: "fa-solid fa-box-open",
  },
]);

const shippingCompanies = ref([]);
const selectedShippingCompany = ref(null);
const getShippingCompanyId = (company) =>
  company?.delivery_option_id ?? company?.pricing_id ?? company?.id ?? null;
const formatShippingDuration = (duration) => {
  if (!duration) return "";
  const map = {
    "1to5WorkingDays": t("Products.shipping_duration_1to5"),
    "1to3WorkingDays": t("Products.shipping_duration_1to3"),
    "2to4WorkingDays": t("Products.shipping_duration_2to4"),
    "3to7WorkingDays": t("Products.shipping_duration_3to7"),
  };
  if (map[duration]) return map[duration];
  return String(duration)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/to/gi, ` ${t("Products.to")} `)
    .replace(/WorkingDays/gi, t("Products.working_days"))
    .trim();
};
const parseAmount = (value) => {
  const amount = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const showProductDiscount = computed(
  () => parseAmount(totalPrice.value?.discount_amount) > 0,
);

const showCouponAmount = computed(
  () => parseAmount(totalPrice.value?.coupon_amount) > 0,
);

const couponDiscountLabel = computed(() => {
  if (appliedCouponCode.value) {
    return t("Products.coupon_discount_with_code", {
      code: appliedCouponCode.value,
    });
  }

  return t("Products.coupon_discount");
});

const applyShippingResponse = (payload) => {
  const data = payload?.data ?? payload;
  if (!data) return;

  if (data.prices) {
    totalPrice.value = data.prices;
  }

  const couponFromResponse =
    data?.coupon_num ||
    data?.prices?.coupon_num ||
    data?.prices?.coupon_code ||
    "";
  if (couponFromResponse) {
    appliedCouponCode.value = String(couponFromResponse);
  } else if (!parseAmount(data?.prices?.coupon_amount)) {
    appliedCouponCode.value = "";
    couponCode.value = "";
  }

  const companies = Array.isArray(data.shipping_companies)
    ? data.shipping_companies
    : shippingCompanies.value;
  if (Array.isArray(data.shipping_companies)) {
    shippingCompanies.value = companies;
  }

  const selectedId = data.selected_delivery_option_id;
  const matched =
    (selectedId != null &&
      companies.find(
        (company) =>
          String(getShippingCompanyId(company)) === String(selectedId),
      )) ||
    companies.find(
      (company) =>
        String(getShippingCompanyId(company)) ===
        String(getShippingCompanyId(selectedShippingCompany.value)),
    ) ||
    null;

  selectedShippingCompany.value = matched;
};
const isHomeDelivery = computed(() => deliveryMethod.value === "home");
const isBranchPickup = computed(() => deliveryMethod.value === "branch");
const isCompany = computed(() => !isPerson.value);
const getLocalizedText = (value) => {
  if (value === null || value === undefined) return "";

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        return getLocalizedText(JSON.parse(trimmed));
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }

  if (typeof value === "object") {
    return value?.[locale.value] || value?.ar || value?.en || value?.name || "";
  }

  return String(value);
};
const showCheckoutPayment = computed(
  () =>
    checkoutStep.value === "checkout" &&
    isPerson.value &&
    (loading.value || cartsData.value?.length),
);
const showCheckoutShippingList = computed(
  () => checkoutShippingListOpen.value || !displaySelectedShippingCompany.value,
);
const displayShippingCompanies = computed(() => shippingCompanies.value);
const displaySelectedShippingCompany = computed(
  () => selectedShippingCompany.value,
);
const isShippingCompanySelected = (company) =>
  String(getShippingCompanyId(displaySelectedShippingCompany.value)) ===
  String(getShippingCompanyId(company));
const isCheckoutCartEmpty = computed(
  () =>
    checkoutStep.value === "checkout" &&
    !loading.value &&
    hasLoadedOnce.value &&
    !cartsData.value?.length,
);
const productsPath = computed(() => withLocalePath("/products", locale.value));
const checkoutSubmitLabel = computed(() => {
  if (checkoutStep.value === "review") return t("Products.complete_order");
  if (isPerson.value && !checkoutFulfillmentConfirmed.value) {
    return fulfillmentConfirmLabel.value;
  }
  return isCompany.value ? t("Products.request_quote") : t("Products.buy_now");
});
const fulfillmentConfirmLabel = computed(() =>
  isBranchPickup.value
    ? t("Products.confirm_branch")
    : t("Products.confirm_shipping_company"),
);
const successDialogTitle = computed(() =>
  isPerson.value
    ? t("Global.payment_successfully")
    : t("Service.order_successfully"),
);
const successDialogDescription = computed(() =>
  isPerson.value
    ? t("Service.order_payment_successfully_desc")
    : t("Service.order_successfully_2"),
);
const successDialogActionPath = computed(() =>
  isPerson.value
    ? withLocalePath("/", locale.value)
    : withLocalePath(`/my-orders/normal-orders/${OrderID.value}`, locale.value),
);
const successDialogActionLabel = computed(() =>
  isPerson.value ? t("Home.home") : t("Home.myrequests"),
);
const paymentMethods = computed(() => [
  {
    id: 2,
    label: t("Home.portfolio"),
    icon: walletIcon,
  },
]);

const selectedPaymentBrand = computed(() =>
  findBrandById(brandTypies.value, brand_id.value),
);
const selectedPaymentBrandName = computed(() => {
  const brand = selectedPaymentBrand.value;
  if (brand?.name || brand?.title) return brand.name || brand.title;
  if (isVisaBrand(brand)) return "Visa";
  if (isMadaBrand(brand)) return "Mada";
  const labelKey = resolveBrandLabelKey(brand);
  return labelKey ? t(labelKey) : "";
});
const selectedBrandPanelType = computed(() =>
  resolveBrandPanelType(selectedPaymentBrand.value),
);
const selectedCartEmbeddedMethod = computed(
  () =>
    cartEmbeddedMethods.find(
      (method) => method.option === selectedCartEmbeddedOption.value,
    ) || cartEmbeddedMethods[0],
);
const selectedCartEmbeddedPanelType = computed(
  () => selectedCartEmbeddedMethod.value.panelType,
);
const paymentEmbeddedSession = computed(() => {
  return myFatoorahSession.value;
});
const hasLiveMyFatoorahSession = computed(() =>
  Boolean(
    myFatoorahSession.value?.sessionId &&
    !myFatoorahSession.value?.isStaticDemo,
  ),
);
const showPaymentEmbedded = computed(() =>
  Boolean(paymentEmbeddedSession.value),
);
const getOrderIdFromResponse = (payload) =>
  payload?.id || payload?.order_id || payload?.orderId || payload || "";
const getCartIdFromResponse = (payload) =>
  payload?.data?.cart_id ||
  payload?.data?.id ||
  payload?.cart_id ||
  payload?.id ||
  payload?.products?.cart_id ||
  payload?.products?.id ||
  payload?.products?.data?.[0]?.cart_id ||
  payload?.products?.data?.[0]?.id ||
  "";
const syncCartEmbeddedMethodFromBrand = () => {
  const panelType = selectedBrandPanelType.value;
  const matchingMethod = cartEmbeddedMethods.find(
    (method) => method.panelType === panelType,
  );
  selectedCartEmbeddedOption.value = matchingMethod?.option || "Card";
};
const selectCartEmbeddedMethod = (method) => {
  selectedCartEmbeddedOption.value = method.option;
};
const showPayment = async () => {
  if (paymentBrandsLoading.value) return;
  if (paymentBrandsLoaded.value && brandTypies.value.length) return;
  paymentBrandsLoading.value = true;
  try {
    const { data, error } = await fetchApiData("payment-brands", config.value);
    if (!error && data?.key === "success") {
      brandTypies.value = Array.isArray(data.data) ? data.data : [];
      if (
        Number(selectedPaymentId.value) === ONLINE_PAY_TYPE &&
        brandTypies.value.length &&
        !brand_id.value
      ) {
        // First item after reverse = last API brand (e.g. mada)
        brand_id.value = brandTypies.value[brandTypies.value.length - 1].id;
        syncCartEmbeddedMethodFromBrand();
      }
    }
  } finally {
    paymentBrandsLoaded.value = true;
    paymentBrandsLoading.value = false;
  }
};

const normalizeAddressPart = (part) =>
  String(part || "")
    .replace(/\s+/g, " ")
    .replace(/^[ØŒ,\s-]+|[ØŒ,\s-]+$/g, "")
    .trim();

const addressTranslations = {
  "Saudi Arabia": "Ø§Ù„Ø³Ø¹ÙˆØ¯ÙŠØ©",
  Jeddah: "Ø¬Ø¯Ø©",
  "Al Yaqoot": "Ø§Ù„ÙŠØ§Ù‚ÙˆØª",
};

const translateAddressPart = (part) => {
  const cleanPart = normalizeAddressPart(part);
  return addressTranslations[cleanPart] || cleanPart;
};

const formatShortAddress = (rawAddress) => {
  const raw = normalizeAddressPart(rawAddress);
  if (!raw) return "";

  const shortCodeMatch = raw.match(/\b[A-Z]{4}\d{4}\b/i);
  const shortCode = shortCodeMatch?.[0]?.toUpperCase() || "";
  const normalizedRaw = raw
    .replace(shortCodeMatch?.[0] || "", "")
    .replace(/\s+/g, " ");
  const parts = normalizedRaw
    .split(/[ØŒ,]/)
    .map((part) => normalizeAddressPart(part))
    .filter(Boolean)
    .map((part) => part.replace(/\b\d{5}(?:-\d{4})?\b/g, "").trim())
    .map((part) => part.replace(/\b(?:SA|KSA)\b/gi, "").trim())
    .map(normalizeAddressPart)
    .filter(Boolean);

  const country = parts.find((part) =>
    /Saudi Arabia|Ø§Ù„Ø³Ø¹ÙˆØ¯ÙŠØ©|Ø§Ù„Ù…Ù…Ù„ÙƒØ©/i.test(part),
  );
  const city = parts.find((part) => /Jeddah|Ø¬Ø¯Ø©/i.test(part));
  const district = parts.find((part) => /Al Yaqoot|Ø§Ù„ÙŠØ§Ù‚ÙˆØª/i.test(part));
  const arabicParts = parts.filter((part) => /[\u0600-\u06FF]/.test(part));
  const street = arabicParts.find(
    (part) => part !== country && part !== city && part !== district,
  );
  const building = parts.find((part) => /^\d{3,5}$/.test(part));
  const orderedParts = [
    shortCode,
    country ? translateAddressPart(country) : "",
    city ? translateAddressPart(city) : "",
    district ? translateAddressPart(district) : "",
    [street, building].filter(Boolean).join("ØŒ "),
  ]
    .map(normalizeAddressPart)
    .filter(Boolean);

  return orderedParts.length ? orderedParts.join(" - ") : raw;
};

const resetCartAddressDialog = () => {
  cartAddressEditId.value = null;
  cartAddressTitle.value = "";
  cartAddressDescription.value = "";
  cartAddressValue.value = "";
  cartAddressCurrentLocation.value = false;
  cartAddressLocation.value = {
    lat: Number(lat.value) || 21.543333,
    lng: Number(lng.value) || 39.172779,
  };
};

const openAddAddressDialog = async () => {
  resetCartAddressDialog();
  addAddressDialogVisible.value = true;
  await nextTick();
  setTimeout(() => {
    cartAddressCurrentLocation.value = true;
  }, 300);
};

const openEditAddressDialog = async (address) => {
  if (!address?.id) return;

  resetCartAddressDialog();
  cartAddressEditId.value = address.id;
  cartAddressTitle.value = address.title || "";
  cartAddressDescription.value = address.description || "";
  cartAddressValue.value =
    address.map_desc || address.description || address.title || "";
  cartAddressLocation.value = {
    lat: Number(address.lat) || Number(lat.value) || 21.543333,
    lng: Number(address.lng) || Number(lng.value) || 39.172779,
    address: cartAddressValue.value,
    shortAddress: formatShortAddress(cartAddressValue.value),
  };
  cartAddressCurrentLocation.value = false;
  addAddressDialogVisible.value = true;
  await nextTick();
};

const closeAddAddressDialog = () => {
  addAddressDialogVisible.value = false;
  cartAddressCurrentLocation.value = false;
};

const handleCartAddressUpdate = (newAddress) => {
  const normalizedAddress =
    typeof newAddress === "string"
      ? { ...cartAddressLocation.value, address: newAddress }
      : {
          ...cartAddressLocation.value,
          ...newAddress,
        };

  const shortAddress =
    formatShortAddress(normalizedAddress.address) || normalizedAddress.address;

  cartAddressLocation.value = {
    ...normalizedAddress,
    shortAddress,
  };

  if (shortAddress) {
    cartAddressValue.value = shortAddress;
  }
};

const updateCartAddress = () => {
  cartAddressValue.value =
    cartAddressLocation.value.shortAddress ||
    formatShortAddress(cartAddressLocation.value.address) ||
    cartAddressLocation.value.address ||
    "";
};

const cartAddressDialogTitle = computed(() =>
  cartAddressEditId.value ? t("Titles.editAddress") : t("Service.add_location"),
);

const submitCartAddress = async () => {
  updateCartAddress();
  if (!cartAddressValue.value) {
    errorToast(t("Service.enter_address_details"));
    return;
  }
  if (cartAddressTitle.value && cartAddressTitle.value.length < 3) {
    errorToast(
      t("validation.min_length", { field: t("Service.title_location") }),
    );
    return;
  }

  addAddressDialogLoading.value = true;
  const fd = new FormData();
  const mapDescription = cartAddressValue.value;
  const title =
    cartAddressTitle.value ||
    mapDescription.split(" - ")[0] ||
    t("Service.new_address");

  fd.append("title", title);
  fd.append("description", cartAddressDescription.value || mapDescription);
  fd.append("map_desc", mapDescription);
  fd.append("lat", cartAddressLocation.value.lat);
  fd.append("lng", cartAddressLocation.value.lng);
  fd.append("is_active", 1);

  const addressEndpoint = cartAddressEditId.value
    ? `update-address/${cartAddressEditId.value}?_method=put`
    : "add-address";

  const { data, error } = await submitApiForm(
    addressEndpoint,
    fd,
    "needToken",
    "post",
    config.value,
  );

  if (error || data?.key !== "success") {
    errorToast(error?.msg || data?.msg || t("common.error"));
    addAddressDialogLoading.value = false;
    return;
  }

  successToast(data.msg);
  closeAddAddressDialog();
  await getMyAddress();
  resetCheckoutPaymentStep();
  checkoutAddressListOpen.value = false;
  checkoutShippingListOpen.value = false;
  selectedShippingCompany.value = null;
  await UpdateCartDetails({ resetShipping: true });
  addAddressDialogLoading.value = false;
};

// ===================== Cart APIs =====================
const buildCartQueryParams = ({
  resetShipping = false,
  clearCoupon = false,
} = {}) => {
  const params = [];

  if (isHomeDelivery.value && activeAddress.value?.id) {
    params.push(`address_id=${activeAddress.value.id}`);
  }

  const shippingId = resetShipping
    ? null
    : getShippingCompanyId(selectedShippingCompany.value);
  if (isHomeDelivery.value && shippingId) {
    params.push(`delivery_option_id=${shippingId}`);
  }

  if (isBranchPickup.value && selectedBranch.value?.id) {
    params.push(`branch_id=${selectedBranch.value.id}`);
  }

  if (clearCoupon) {
    params.push("coupon_num=");
  } else if (appliedCouponCode.value) {
    params.push(`coupon_num=${encodeURIComponent(appliedCouponCode.value)}`);
  }

  return params;
};

const fetchCartState = async ({
  append = false,
  resetShipping = false,
  clearCoupon = false,
  refreshItems = false,
} = {}) => {
  if (append) loadingMore.value = true;
  else if (refreshItems) loading.value = true;
  else loading_details.value = true;

  if (!tokenCookie.value) {
    await initializeGuest();
  }

  const params = buildCartQueryParams({ resetShipping, clearCoupon });
  if (refreshItems || append) {
    params.unshift(`page=${currentPage.value}`);
  }

  let url = "cart";
  if (params.length > 0) {
    url += "?" + params.join("&");
  }

  const cartUrl = await resolveCartUrl(url);
  const { data, error } = await submitApiForm(
    cartUrl,
    "",
    "needToken",
    "get",
    config.value,
  );

  if (!error && data.key == "success") {
    if (refreshItems || append) {
      cartId.value = getCartIdFromResponse(data.data);
      const items = data.data.products.data || [];
      cartsData.value = append ? [...cartsData.value, ...items] : items;
      totalPage.value = data?.data.products?.pagination?.total_items || 0;
      pageLimit.value = data?.data.products?.pagination?.per_page;
      cartVal.value =
        data?.data?.products?.pagination?.total_items ??
        cartsData.value?.length ??
        0;
      hasLoadedOnce.value = true;
    }

    applyShippingResponse(data);
  }

  if (append) loadingMore.value = false;
  else if (refreshItems) loading.value = false;
  else loading_details.value = false;

  return { data, error };
};

const UpdateCartDetails = async (options = {}) =>
  fetchCartState({ ...options, refreshItems: false });

const getCart = async ({ append = false } = {}) =>
  fetchCartState({ append, refreshItems: true });

const validateCheckoutBeforePayment = () => {
  if (isHomeDelivery.value && !activeAddress.value) {
    errorToast(t("fields.select_location"));
    return false;
  }
  if (isHomeDelivery.value && !selectedShippingCompany.value) {
    errorToast(t("Products.select_shipping_company"));
    return false;
  }
  if (isBranchPickup.value && !selectedBranch.value) {
    errorToast(t("Products.select_branch_required"));
    return false;
  }
  if (isPerson.value && !cartId.value) {
    errorToast(t("common.error"));
    return false;
  }
  return true;
};

const resetCheckoutPaymentStep = () => {
  checkoutFulfillmentConfirmed.value = false;
  myFatoorahSession.value = null;
  paymentOrderCreated.value = false;
  paymentFrameUrl.value = "";
  selectedCartEmbeddedOption.value = "Card";
};

const confirmCheckoutFulfillment = async () => {
  if (!validateCheckoutBeforePayment()) return;

  checkoutFulfillmentConfirmed.value = true;
  if (isPerson.value) {
    await showPayment();
  }
  await nextTick();
  document
    .querySelector(".payment-section")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const createOrder = async () => {
  if (!requireAuthForCheckout(() => createOrder())) {
    return;
  }

  createOrderLoading.value = true;
  const fd = new FormData();
  if (!validateCheckoutBeforePayment()) {
    createOrderLoading.value = false;
    return;
  }
  if (isPerson.value && !selectedPaymentId.value) {
    errorToast(t("Products.select_payment_method"));
    createOrderLoading.value = false;
    return;
  }
  if (
    isPerson.value &&
    selectedPaymentId.value === ONLINE_PAY_TYPE &&
    !brand_id.value
  ) {
    errorToast(t("Products.select_payment_gateway"));
    createOrderLoading.value = false;
    return;
  }

  const checkoutPayType = resolveBrandPayType(
    selectedPaymentBrand.value,
    selectedPaymentId.value,
  );
  const isInstallmentPayment =
    isPerson.value && isInstallmentBrand(selectedPaymentBrand.value);
  const isOnlineCard =
    isPerson.value &&
    Number(checkoutPayType) === ONLINE_PAY_TYPE &&
    !isInstallmentPayment;
  const paymentWindow = isInstallmentPayment ? openPaymentWindow() : null;

  if (isPerson.value) {
    fd.append("cart_id", cartId.value);
  }
  fd.append("delivery_type", deliveryMethod.value === "branch" ? 2 : 1);
  if (isPerson.value) {
    fd.append("pay_type", checkoutPayType);
    if (Number(checkoutPayType) === ONLINE_PAY_TYPE) {
      fd.append("brand_id", brand_id.value);
    }
  }
  if (isHomeDelivery.value) {
    fd.append("address_id", activeAddress.value.id);
    fd.append(
      "delivery_option_id",
      getShippingCompanyId(selectedShippingCompany.value),
    );
  }
  if (isBranchPickup.value) {
    fd.append("branch_id", selectedBranch.value.id);
  }
  if (appliedCouponCode.value) {
    fd.append("coupon_num", appliedCouponCode.value);
  }
  if (notes.value) {
    fd.append("notes", notes.value);
  }

  const { data, error } = await submitApiForm(
    isPerson.value ? `pay-cart` : `store-order`,
    fd,
    "needToken",
    "post",
    config.value,
  );
  if (!error && data.key == "success") {
    OrderID.value = getOrderIdFromResponse(data.data);
    const { trackInitiateCheckout } = useTracking();
    const totalMatch = String(totalPrice.value?.final_total || "").match(
      /[\d.]+/,
    );
    trackInitiateCheckout({
      content_ids: (cartsData.value || [])
        .map((item) => item?.product_id || item?.id)
        .filter(Boolean),
      value: totalMatch ? Number(totalMatch[0]) : undefined,
      currency: "SAR",
      num_items: (cartsData.value || []).length,
      order_id: data.data,
    });
    if (isInstallmentPayment) {
      const redirectUrl =
        resolveGatewayPaymentUrl(data.data) || resolveGatewayPaymentUrl(data);
      if (redirectUrl) {
        navigatePaymentWindow(redirectUrl, paymentWindow);
        createOrderLoading.value = false;
        return;
      }
      closePaymentWindow();
      errorToast(data?.msg || t("validation.general_error"));
      createOrderLoading.value = false;
      return;
    }
    if (isOnlineCard) {
      syncCartEmbeddedMethodFromBrand();
      myFatoorahSession.value = resolveMyFatoorahSession(
        data.data,
        totalPrice.value?.final_total,
        { brandId: brand_id.value },
      );
      if (myFatoorahSession.value.orderId) {
        OrderID.value = myFatoorahSession.value.orderId;
      }
      paymentOrderCreated.value = true;
      createOrderLoading.value = false;
      return;
    }
    cartVal.value = 0;
    getCart();
    successfullySent.value = true;
  } else {
    closePaymentWindow();
    errorToast(error?.data?.msg || error?.msg || data?.msg);
  }
  createOrderLoading.value = false;
};

const onCartMyFatoorahPaymentError = (message) => {
  errorToast(message || t("validation.general_error"));
};

const onCartMyFatoorahPaymentSuccess = () => {
  cartVal.value = 0;
  getCart();
  myFatoorahSession.value = null;
  paymentOrderCreated.value = false;
  successfullySent.value = true;
};

const ensureCheckoutData = async () => {
  // Addresses are required for home delivery for both person and company users.
  if (!addresses.value.length) {
    await getMyAddress();
  }
};

const goCheckoutStep = async () => {
  if (!requireAuthForCheckout(() => goCheckoutStep())) {
    return;
  }

  checkoutStep.value = "checkout";
  resetCheckoutPaymentStep();
  await router.replace({
    query: {
      ...route.query,
      step: "checkout",
    },
  });
  await ensureCheckoutData();
  if (isHomeDelivery.value && activeAddress.value?.id) {
    await UpdateCartDetails({ resetShipping: true });
  }
  await nextTick();
  if (isPerson.value) {
    await showPayment();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const handleSummaryAction = async () => {
  if (checkoutStep.value === "review") {
    await goCheckoutStep();
    return;
  }

  if (!requireAuthForCheckout(() => handleSummaryAction())) {
    return;
  }

  if (isPerson.value && !checkoutFulfillmentConfirmed.value) {
    await confirmCheckoutFulfillment();
    return;
  }

  await createOrder();
};

const refreshCartAfterDrawerChange = async () => {
  await getCart();
  if (checkoutStep.value === "checkout" && isHomeDelivery.value) {
    await UpdateCartDetails();
  }
  if (!cartsData.value?.length) {
    orderDetailsVisible.value = false;
  }
};

const commitDetailCartQuantity = async (cart) => {
  const nextQuantity = detailCartPendingQuantity.value[cart.id];
  if (!nextQuantity) return;

  detailCartLoading.value[cart.id] = true;
  const fd = new FormData();
  fd.append("quantity", nextQuantity);
  await prepareGuestFormData(fd);

  const qtyUrl = await resolveCartUrl(
    `change-cart-quantity/${cart.id}?_method=patch`,
  );
  const { data, error } = await submitApiForm(
    qtyUrl,
    fd,
    "needToken",
    "post",
    config.value,
  );

  delete detailCartPendingQuantity.value[cart.id];
  delete detailCartQuantityTimers.value[cart.id];

  if (error || data?.key !== "success") {
    errorToast(data?.msg || t("common.error"));
    await refreshCartAfterDrawerChange();
    detailCartLoading.value[cart.id] = false;
    return;
  }

  successToast(data?.msg);
  await refreshCartAfterDrawerChange();
  detailCartLoading.value[cart.id] = false;
};

const updateDetailCartQuantity = (cart, type) => {
  if (detailCartLoading.value[cart.id]) return;

  const currentQuantity =
    detailCartPendingQuantity.value[cart.id] ?? cart.cart_quantity;
  if (type === "minus" && currentQuantity <= 1) return;
  if (type === "plus" && cart.quantity && currentQuantity >= cart.quantity) {
    errorToast(t("products.maximum_count_reached"));
    return;
  }

  const nextQuantity =
    type === "plus" ? currentQuantity + 1 : currentQuantity - 1;
  detailCartPendingQuantity.value[cart.id] = nextQuantity;
  cart.cart_quantity = nextQuantity;
  if (cart.price) {
    cart.total_products = Number((nextQuantity * cart.price).toFixed(2));
  }

  clearTimeout(detailCartQuantityTimers.value[cart.id]);
  detailCartQuantityTimers.value[cart.id] = setTimeout(() => {
    commitDetailCartQuantity(cart);
  }, 450);
};

const removeDetailCartItem = async (cart) => {
  detailCartRemoveLoading.value[cart.id] = true;
  const deleteUrl = await resolveCartUrl(`delete-cart-product/${cart.id}`);
  const { data, error } = await submitApiForm(
    deleteUrl,
    "",
    "needToken",
    "delete",
    config.value,
  );

  if (error || data?.key !== "success") {
    errorToast(data?.msg || t("common.error"));
    detailCartRemoveLoading.value[cart.id] = false;
    return;
  }

  cartVal.value = Math.max(Number(cartVal.value || 0) - 1, 0);
  successToast(data?.msg);
  await refreshCartAfterDrawerChange();
  detailCartRemoveLoading.value[cart.id] = false;
};

const { successToast, errorToast } = toastMsg();
const activeAddress = ref(null);
const showCheckoutAddressList = computed(
  () => checkoutAddressListOpen.value || !activeAddress.value,
);

const changeAddress = async (address) => {
  const fd = new FormData();
  fd.append("title", address.title);
  fd.append("description", address.description);
  fd.append("map_desc", address.map_desc);
  fd.append("lat", address.lat);
  fd.append("lng", address.lng);
  fd.append("is_active", Number(!address.is_active));
  const { data, error } = await submitApiForm(
    `update-address/${address.id}?_method=put`,
    fd,
    "needToken",
    "post",
    config.value,
  );
  if (error) {
    errorToast(error?.msg);
    return;
  }
  if (data.key == "success") {
    successToast(data.msg);
    await getMyAddress();
    // Address change → refetch cart with address only; backend returns new companies + default
    resetCheckoutPaymentStep();
    checkoutAddressListOpen.value = false;
    checkoutShippingListOpen.value = false;
    selectedShippingCompany.value = null;
    UpdateCartDetails({ resetShipping: true });
  } else {
    errorToast(data?.msg);
  }
};

const getMyAddress = async ({ append = false } = {}) => {
  if (append) loadingAddressMore.value = true;
  else loading.value = true;

  const { data, error } = await submitApiForm(
    `addresses?page=${currentAddressPage.value}`,
    "",
    "needToken",
    "get",
    config.value,
  );
  if (data.key == "success") {
    const items = data.data.data || [];
    addresses.value = append ? [...addresses.value, ...items] : items;
    totalAddressPage.value = data.data.pagination?.total_items || 0;
    pageAddressLimit.value = data.data.pagination?.per_page;
    activeAddress.value = addresses.value.find((address) => address.is_active);
  }
  loading.value = false;
  loadingAddressMore.value = false;
};

const mapBranches = (payload) => {
  const root = payload?.data ?? payload;
  const normalizeBranch = (branch, city = {}) => ({
    id: branch?.id,
    cityId: city?.id || branch?.city_id || branch?.cityId || null,
    city: getLocalizedText(city?.name || branch?.city_name || branch?.city),
    name: getLocalizedText(branch?.name),
    address: getLocalizedText(
      branch?.map_desc || branch?.address || branch?.location,
    ),
    phone: branch?.phone || "",
  });

  // Flat list: data: [...] or data.data: [...]
  const flatList = Array.isArray(root)
    ? root
    : Array.isArray(root?.data)
      ? root.data
      : Array.isArray(root?.branches)
        ? root.branches
        : null;

  if (flatList) {
    return flatList.map((branch) => normalizeBranch(branch));
  }

  // Nested cities (same shape as home address section)
  const cities = Array.isArray(root?.cities)
    ? root.cities
    : Array.isArray(root?.address?.cities)
      ? root.address.cities
      : [];

  return cities.flatMap((city) => {
    const cityBranches = Array.isArray(city?.branches) ? city.branches : [];
    return cityBranches.map((branch) => normalizeBranch(branch, city));
  });
};

const getBranches = async () => {
  branchesLoading.value = true;
  const { data, error } = await submitApiForm(
    "branches",
    "",
    "needTokenNo",
    "get",
    config.value,
  );
  if (!error && data?.key === "success") {
    branches.value = mapBranches(data);
  } else if (!error) {
    // Some APIs return the list without a key wrapper
    branches.value = mapBranches(data);
  }

  const branchToSelect = selectedBranch.value || branches.value[0] || null;
  if (branchToSelect) {
    if (isPerson.value && checkoutStep.value === "checkout") {
      await selectBranch(branchToSelect);
    } else {
      selectedBranch.value = branchToSelect;
    }
  }
  branchesLoading.value = false;
};

const loadMoreAddresses = () => {
  if (
    loadingAddressMore.value ||
    addresses.value.length >= totalAddressPage.value
  ) {
    return;
  }
  currentAddressPage.value += 1;
  getMyAddress({ append: true });
};

const loadMore = () => {
  if (loadingMore.value || cartsData.value.length >= totalPage.value) return;
  currentPage.value += 1;
  getCart({ append: true });
};

const selectShippingCompany = async (company) => {
  resetCheckoutPaymentStep();
  selectedShippingCompany.value = company;
  checkoutShippingListOpen.value = false;
  const { error, data } = await UpdateCartDetails();
  if (error || data?.key !== "success" || !validateCheckoutBeforePayment()) {
    return;
  }
  checkoutFulfillmentConfirmed.value = true;
  if (isPerson.value) {
    await showPayment();
  }
};

const handleShippingCompanyClick = async (company) => {
  await selectShippingCompany(company);
};

const selectBranch = async (branch) => {
  resetCheckoutPaymentStep();
  selectedBranch.value = branch;
  const { error, data } = await UpdateCartDetails();
  if (error || data?.key !== "success" || !validateCheckoutBeforePayment()) {
    return;
  }
  checkoutFulfillmentConfirmed.value = true;
  if (isPerson.value) {
    await showPayment();
  }
};

const selectPaymentMethod = async (id) => {
  selectedPaymentId.value = id;
  paymentFrameUrl.value = "";
  myFatoorahSession.value = null;
  paymentOrderCreated.value = false;
  if (id !== ONLINE_PAY_TYPE) {
    brand_id.value = null;
    return;
  }
  if (!brandTypies.value.length) {
    await showPayment();
  }
  if (brandTypies.value.length && !brand_id.value) {
    // First item after reverse = last API brand (e.g. mada)
    brand_id.value = brandTypies.value[brandTypies.value.length - 1].id;
    syncCartEmbeddedMethodFromBrand();
  }
};

const selectPaymentBrand = (id) => {
  selectedPaymentId.value = ONLINE_PAY_TYPE;
  brand_id.value = id;
  paymentFrameUrl.value = "";
  myFatoorahSession.value = null;
  paymentOrderCreated.value = false;
  if (!isInstallmentBrand(findBrandById(brandTypies.value, id))) {
    syncCartEmbeddedMethodFromBrand();
  }
};

const applyCoupon = async () => {
  if (!couponCode.value) {
    errorToast(t("Products.enter_coupon_code"));
    return;
  }
  couponLoading.value = true;
  appliedCouponCode.value = couponCode.value;
  const { data, error } = await UpdateCartDetails();
  couponLoading.value = false;
  if (error || data?.key !== "success") {
    appliedCouponCode.value = "";
    errorToast(data?.msg || t("Products.invalid_coupon"));
    await UpdateCartDetails();
    return;
  }
  showCouponInput.value = false;
  successToast(data?.msg || t("Products.coupon_applied"));
};

const removeCoupon = async () => {
  if (!appliedCouponCode.value && !showCouponAmount.value) return;

  couponLoading.value = true;
  couponCode.value = "";
  appliedCouponCode.value = "";
  showCouponInput.value = false;

  try {
    const { data, error } = await fetchCartState({
      clearCoupon: true,
      refreshItems: true,
    });

    if (error || data?.key !== "success") {
      errorToast(data?.msg || t("common.error"));
      return;
    }

    successToast(t("Products.coupon_removed"));
  } finally {
    couponLoading.value = false;
  }
};

const selectDeliveryMethod = (method) => {
  resetCheckoutPaymentStep();
  checkoutShippingListOpen.value = false;
  deliveryMethod.value = method;
  if (method === "branch") {
    selectedShippingCompany.value = null;
    if (!branches.value.length) {
      getBranches();
    }
  }
  UpdateCartDetails();
};

watch(
  () => route.query.step,
  (step) => {
    checkoutStep.value = step === "checkout" ? "checkout" : "review";
    resetCheckoutPaymentStep();
  },
);

watch(locale, async (nextLocale, prevLocale) => {
  if (!nextLocale || nextLocale === prevLocale) return;

  currentPage.value = 1;
  await getCart();

  if (branches.value.length) {
    await getBranches();
  }
});

const updateOrderDetailsPillPosition = () => {
  if (!import.meta.client || checkoutStep.value !== "checkout") {
    isOrderDetailsPillFixed.value = false;
    return;
  }

  const hero = cartOrderHeroRef.value;
  if (!hero) {
    isOrderDetailsPillFixed.value = false;
    return;
  }

  isOrderDetailsPillFixed.value = hero.getBoundingClientRect().bottom <= 160;
};

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("scroll", updateOrderDetailsPillPosition);
    window.removeEventListener("resize", updateOrderDetailsPillPosition);
  }
  Object.values(detailCartQuantityTimers.value).forEach((timer) => {
    clearTimeout(timer);
  });
});

onMounted(async () => {
  const userType = userTypeCookie.value || user.value?.user_type;
  // Guests default to person checkout UI until they log in.
  isPerson.value = tokenCookie.value ? userType === "person" : true;

  // Only load cart on entry. Addresses / payment brands / branches load when needed.
  await getCart();

  if (checkoutStep.value === "checkout") {
    await ensureCheckoutData();
    resetCheckoutPaymentStep();
    if (isPerson.value) {
      await showPayment();
    }
  }

  await nextTick();
  updateOrderDetailsPillPosition();
  window.addEventListener("scroll", updateOrderDetailsPillPosition, {
    passive: true,
  });
  window.addEventListener("resize", updateOrderDetailsPillPosition, {
    passive: true,
  });
});
</script>

<style scoped lang="scss">
.container {
  max-width: 1200px;
}

.cart-empty-checkout {
  width: 100%;

  .cart-empty-checkout-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 1.5rem 1rem 2rem;
  }

  .cart-empty-checkout-desc {
    margin: 0 0 1.25rem;
    max-width: 28rem;
    color: var(--main);
    font-size: 0.95rem;
    line-height: 1.6;
  }
}

.cart-order-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 960px;
  min-height: 112px;
  margin: 22px auto 44px;
  padding: 16px 28px 24px;
  background: #fff;
  border: 1px solid #f1f2f5;
}

.cart-order-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  width: 100%;
}

.cart-order-total {
  display: flex;
  align-items: baseline;
  gap: 6px;
  color: #111827;
  font-weight: 900;

  strong {
    font-size: 22px;
  }

  span {
    font-size: 14px;
  }
}

.cart-order-quotation {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border: 1px solid #dbe4f0;
  border-radius: 999px;
  background: #f8fafc;
  color: #26345e;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.4;
}

.cart-order-quotation i {
  color: #2f3f78;
  font-size: 15px;
}

.cart-order-title {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #111827;

  h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 900;
  }
}

.cart-order-logo {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  background: #f7f8fb;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 50px;
    height: 50px;
    object-fit: contain;
  }
}

.cart-details-pill {
  position: absolute;
  left: 50%;
  bottom: -16px;
  transform: translateX(-50%);
  z-index: 2;
  min-width: 120px;
  min-height: 34px;
  padding: 6px 16px;
  border: 1px solid #d1d5db;
  border-radius: 999px;
  background: #fff;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  transition:
    top 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
}

.cart-details-pill--fixed {
  position: fixed;
  top: 138px;
  bottom: auto;
  z-index: 900;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);
}

.cart-order-coupon {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: stretch;
}

.cart-order-coupon-link {
  margin-right: auto;
  width: fit-content;
  padding: 0;
  border: 0;
  background: transparent;
  color: #ef4444;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  text-decoration: underline;

  &:disabled {
    opacity: 0.7;
    cursor: wait;
  }
}

.cart-order-coupon-control {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.cart-order-coupon-control input {
  width: 100%;
  min-height: 42px;
  padding: 0 16px;
  border: 0;
  outline: none;
  color: #111827;
  font-size: 14px;
  text-align: start;
}

.cart-order-coupon-apply {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  border: 0;
  background: #222d5a;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.cart-order-coupon-apply:disabled {
  opacity: 0.75;
  cursor: not-allowed;
}

.container > .row {
  max-width: 736px;
  margin: 48px auto 96px;
  display: block;
}

.container > .row > [class*="col-"] {
  width: 100%;
  max-width: 100%;
  padding: 0;
}

.checkout-sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 0 !important;
}

.checkout-section,
.checkout-subsection {
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}

.checkout-subsection {
  margin-top: 16px;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  min-height: 56px;
  padding: 18px 21px;
  border-bottom: 1px solid #f3f4f6;
  background: #fff;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
  text-align: start;
}

.section-body,
.shipping-body {
  padding: 21px !important;
  background: #fff !important;
}

.section-body > .mb-4 {
  margin-bottom: 0 !important;
}

.delivery-methods {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.delivery-method-card {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  width: 100%;
  min-height: 66px;
  padding: 12px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  text-align: start;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.delivery-method-card:hover,
.delivery-method-card.selected {
  border-color: #14b8a6;
  background: rgba(20, 184, 166, 0.05);
  box-shadow: none;
}

.delivery-method-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #eef2ff;
  color: #222d5a;
  font-size: 16px;
}

.delivery-method-card.selected .delivery-method-icon {
  background: #222d5a;
  color: #fff;
}

.delivery-method-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.delivery-method-text strong {
  font-size: 14px;
  line-height: 20px;
}

.delivery-method-text small {
  color: #6b7280;
  font-size: 12px;
  line-height: 16px;
}

.branch-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.branch-option-card {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 12px;
  width: 100%;
  min-height: 68px;
  padding: 14px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  text-align: start;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}

.branch-option-card:hover,
.branch-option-card.selected {
  border-color: #14b8a6;
  background: rgba(20, 184, 166, 0.05);
}

.branch-pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  color: #14b8a6;
  font-size: 18px;
}

.branch-option-content {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.branch-option-content strong {
  color: #111827;
  font-size: 14px;
  line-height: 20px;
}

.branch-option-content small {
  color: #6b7280;
  font-size: 12px;
  line-height: 16px;
}

.card_location {
  height: auto;
  min-height: 62px;
  padding: 13px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  box-shadow: none;
}

.card_location:has(.fa-check-double),
.card_location.isDefault {
  border-color: #14b8a6;
  background: rgba(20, 184, 166, 0.05);
}

.checkout-selected-address {
  display: grid;
  gap: 10px;
}

.checkout-address-list,
.checkout-shipping-list,
.checkout-selected-shipping,
.checkout-selected-address {
  transform-origin: top center;
}

.checkout-selected-shipping {
  display: grid;
  gap: 10px;
}

.checkout-address-collapse-enter-active,
.checkout-address-collapse-leave-active {
  overflow: hidden;
  transition:
    opacity 0.24s ease,
    transform 0.24s ease,
    max-height 0.28s ease;
  max-height: 720px;
}

.checkout-address-collapse-enter-from,
.checkout-address-collapse-leave-to {
  opacity: 0;
  transform: translateY(-8px);
  max-height: 0;
}

.checkout-address-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.checkout-address-action {
  display: inline-flex;
  min-height: 38px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.checkout-address-action:hover {
  border-color: #222d5a;
  color: #222d5a;
}

.checkout-note-collapse {
  margin-top: 18px;
}

.checkout-note-toggle {
  display: flex;
  width: 100%;
  min-height: 48px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  text-align: start;
}

.checkout-note-title,
.checkout-note-meta {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.checkout-note-title {
  font-size: 14px;
  font-weight: 800;
}

.checkout-note-title i {
  color: #4b5563;
}

.checkout-note-meta {
  color: #6b7280;
  font-size: 12px;
}

.checkout-note-preview {
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.checkout-note-toggle .fa-chevron-down {
  transition: transform 0.2s ease;
}

.checkout-note-toggle .fa-chevron-down.is-open {
  transform: rotate(180deg);
}

.checkout-note-form {
  margin-top: 10px;
}

.header-location {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.header-location .title {
  margin: 0;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
}

.header-location .hint,
.content-location .name,
.content-location .location-desc {
  color: #6b7280;
  font-size: 12px;
  line-height: 16px;
}

.content-location {
  margin-top: 6px;
  text-align: start;
}

.content-location .location {
  display: none;
}

.card_location .custom-btn {
  min-width: 74px;
  min-height: 32px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
}

.add-location.card_location {
  display: flex;
  min-height: 46px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
  width: 100%;
  border: 1px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
  font-family: inherit;
  text-decoration: none;
}

.add-location .fa-plus {
  font-size: 16px !important;
}

.add-location .add {
  font-size: 14px !important;
}

.form-group.mt-5 {
  margin-top: 16px !important;
}

.form-group .label {
  margin-bottom: 8px;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}

.main_area {
  min-height: 96px;
  border-color: #d1d5db;
  border-radius: 8px;
  font-size: 14px;
}

.payment-panel-placeholder,
.payment-panel-note {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.7;
  text-align: center;
}

.payment-panel-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  text-align: start;
}

.payment-panel-note img {
  max-width: 76px;
  max-height: 28px;
  object-fit: contain;
}

.payment-panel-note span {
  color: #111827;
  font-size: 14px;
  font-weight: 500;
}

.cart-embedded-methods {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.cart-embedded-method {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 50px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease;
}

.cart-embedded-method.active {
  border-color: #111;
  background: #111;
  color: #fff;
  box-shadow: 0 12px 26px rgba(17, 24, 39, 0.16);
}

.cart-embedded-method-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0;
}

:global(.cart-address-dialog) {
  width: min(600px, calc(100vw - 24px));
}

:global(.cart-address-dialog .p-dialog-header) {
  padding: 18px 22px;
  border-bottom: 1px solid #f1f2f5;
}

:global(.cart-address-dialog .p-dialog-content) {
  padding: 22px;
}

:global(.cart-payment-dialog.p-dialog) {
  width: min(480px, calc(100vw - 24px));
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(6, 23, 148, 0.18);
}

:global(.cart-payment-dialog.p-dialog[dir="rtl"] .p-dialog-header),
:global(.cart-payment-dialog.p-dialog[dir="rtl"] .p-dialog-content) {
  direction: rtl;
  text-align: right;
}

:global(.cart-payment-dialog .p-dialog-header) {
  padding: 18px 20px;
  border-bottom: 1px solid #eef2f7;
  background: #fff;
}

:global(.cart-payment-dialog .p-dialog-header-icon) {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #222d5a;
  background: #f3f6ff;
}

:global(.cart-payment-dialog .p-dialog-content) {
  padding: 0;
  background: #fff;
  max-height: min(92vh, 820px);
  overflow: auto;
}

.cart-payment-dialog-title {
  margin: 0;
  color: #111827;
  font-size: 20px;
  font-weight: 900;
}

.cart-payment-host-wrap {
  padding: 16px 20px 20px;
  background: #fff;
}

.cart-address-dialog-title {
  margin: 0;
  color: #111827;
  font-size: 20px;
  font-weight: 800;
}

.cart-address-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cart-address-map-shell {
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #eef3f8;
}

.cart-address-map-shell :deep(.modal-pad) {
  padding: 0;
}

.cart-address-map-shell :deep(.map_section) {
  position: relative;
  margin: 0;
}

.cart-address-map-shell :deep(.map_section > .d-flex) {
  position: absolute;
  z-index: 5;
  top: 12px;
  right: 12px;
  left: 12px;
  gap: 10px !important;
  margin: 0 !important;
  pointer-events: none;
}

.cart-address-map-shell :deep(.main_input.with_icon) {
  position: relative;
  width: 100%;
  min-height: 0;
  padding: 0 !important;
  border: 0;
  background: transparent !important;
  box-shadow: none;
  pointer-events: auto;
  overflow: visible;
}

.cart-address-map-shell :deep(.map-search-input-wrap) {
  position: relative;
  width: 100%;
  min-height: 48px;
}

.cart-address-map-shell :deep(.main_input.with_icon .position-relative) {
  width: 100%;
}

.cart-address-map-shell :deep(.search_here) {
  width: 100%;
  min-height: 48px;
  padding-inline: 48px 18px;
  border: 1px solid #d1d5db !important;
  border-radius: 8px;
  background: #fff !important;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
  color: #111827;
  font-size: 14px;
}

.cart-address-map-shell :deep(.static-btn) {
  position: absolute;
  top: 50%;
  right: 16px;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: #9ca3af;
  pointer-events: none;
}

.cart-address-map-shell :deep(.getCurent) {
  position: absolute;
  z-index: 6;
  bottom: 18px;
  width: auto !important;
  min-width: 0 !important;
  min-height: 34px;
  padding: 6px 12px;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.16);
  color: #374151;
  font-size: 12px;
  pointer-events: auto;
}

.cart-address-map-shell--rtl :deep(.getCurent) {
  right: auto;
  left: 18px;
}

.cart-address-map-shell--ltr :deep(.getCurent) {
  right: 18px;
  left: auto;
}

.cart-address-map-shell :deep(.real_map) {
  height: 420px;
  border-radius: 0;
}

.col-12.col-lg-3.col-md-4 {
  margin-top: 16px;
}

.col-12.col-lg-3.col-md-4 > .CartLayout {
  padding: 21px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
  box-shadow: none;
}

.checkout-submit-btn {
  margin-top: 16px;
}

.with_mb,
.col-12.col-lg-3.col-md-4 .d-flex {
  min-height: 32px;
  padding-bottom: 10px;
  margin-bottom: 10px !important;
  border-bottom: 1px solid #f3f4f6;
}

.col-12.col-lg-3.col-md-4 .d-flex:last-of-type {
  border-bottom: 0;
}

.col-12.col-lg-3.col-md-4 .custom-btn,
.buy .custom-btn {
  min-height: 52px;
  border-radius: 8px;
  background: linear-gradient(90deg, #222d5a 0%, #2f3d72 100%);
  font-size: 16px;
  font-weight: 700;
}

.shipping-companies-container {
  margin-top: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.priceDetails {
  color: var(--Color-Style-Primary, #222d5a);
  font-size: 14px;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
}

.headDetails {
  color: var(--Color-Style-Dark, #0f1124);
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: normal;
}

.btn-buy {
  max-width: 260px;
  padding: 10px;
  border-radius: 8px;
  background: linear-gradient(90deg, #222d5a 0%, #2f3d72 100%);
}

.buy {
  /* max-width: 460px; */
  display: block;
  margin: auto;
  padding: 16px 0px;
  border-radius: 8px;
  /* background: #f5f6ff; */
  margin-bottom: 50px;
  display: flex;
  justify-content: center;
}

:global(.cart-details-dialog) {
  width: min(500px, 100vw) !important;
  max-width: min(500px, 100vw) !important;
  height: 100vh;
  max-height: 100vh !important;
  margin: 0 !important;
  border-radius: 0 !important;
}

:global(.cart-details-dialog .p-dialog-header) {
  min-height: 94px;
  padding: 24px 28px;
  border-bottom: 1px solid #eef1f5;
}

:global(.cart-details-dialog .p-dialog-header-icons) {
  display: none;
}

:global(.cart-details-dialog--rtl .p-dialog-header),
:global(.cart-details-dialog--rtl .p-dialog-content) {
  direction: rtl;
}

:global(.cart-details-dialog--ltr .p-dialog-header),
:global(.cart-details-dialog--ltr .p-dialog-content) {
  direction: ltr;
}

:global(.cart-details-dialog .p-dialog-content) {
  height: calc(100vh - 94px);
  padding: 0;
  overflow-y: auto;
}

:global(.p-dialog-mask.p-component-overlay:has(.cart-details-dialog)) {
  display: flex !important;
  flex-direction: row !important;
  align-items: stretch !important;
  direction: ltr !important;
  padding: 0 !important;
  overflow: hidden !important;
}

:global(.p-dialog-mask.p-component-overlay:has(.cart-details-dialog--rtl)) {
  justify-content: flex-end !important;
}

:global(.p-dialog-mask.p-component-overlay:has(.cart-details-dialog--ltr)) {
  justify-content: flex-start !important;
}

:global(.cart-details-dialog.p-dialog) {
  position: relative !important;
  inset: auto !important;
  height: 100% !important;
  max-height: 100% !important;
  margin: 0 !important;
  transform: none !important;
}

.cart-details-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  direction: inherit;

  h2 {
    margin: 0;
    color: #111827;
    font-size: 22px;
    font-weight: 900;
    text-align: start;
  }
}

.cart-details-close {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dbe4d8;
  border-radius: 8px;
  background: #f7f8f6;
  color: #6b7280;
  cursor: pointer;

  i {
    font-size: 16px;
  }
}

.cart-details-drawer {
  min-height: 100%;
  padding: 20px 28px 30px;
  background: #fff;
}

.cart-details-line {
  position: relative;
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  align-items: start;
  gap: 12px 14px;
  padding: 18px 0;
  border-bottom: 1px solid #eef1f5;
  color: #111827;

  img {
    width: 72px;
    height: 72px;
    border: 1px solid #eef1f5;
    border-radius: 8px;
    object-fit: contain;
    background: #f8fafc;
  }

  strong {
    font-size: 15px;
    font-weight: 900;
    line-height: 1.5;
  }

  b {
    grid-column: 1 / -1;
    color: #111827;
    font-size: 15px;
    font-weight: 900;
    text-align: end;
  }

  small {
    display: block;
    margin-top: 5px;
    color: #667085;
    font-size: 12px;
  }
}

.cart-details-remove {
  position: absolute;
  top: 16px;
  inset-inline-start: 0;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 50%;
  background: #fb7185;
  color: #fff;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cart-details-remove:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.cart-details-product-copy {
  padding-inline-start: 34px;
}

.cart-details-counter {
  grid-column: 1 / -1;
  width: fit-content;
  min-height: 42px;
  display: inline-grid;
  grid-template-columns: 42px 58px 42px;
  align-items: center;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  justify-self: start;
  color: #111827;
  background: #fff;
}

.cart-details-counter button,
.cart-details-counter span {
  height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cart-details-counter button {
  border: 0;
  background: #fff;
  color: #111827;
  font-size: 14px;
}

.cart-details-counter button:disabled {
  color: #cbd5e1;
  cursor: not-allowed;
}

.cart-details-counter span {
  border-inline: 1px solid #e5e7eb;
  font-size: 15px;
  font-weight: 900;
}

.cart-details-summary {
  margin-top: 40px;

  > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 0;
    color: #111827;
    font-size: 15px;
  }

  strong {
    font-weight: 900;
  }
}

.cart-details-summary-total {
  margin-top: 10px;
  font-size: 18px !important;
  font-weight: 900;
}

.cart-details-quote-price {
  max-width: 160px;
  color: #26345e;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.5;
  text-align: end;
}

.cart-details-quotation {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 32px;
  padding: 14px 16px;
  border: 1px solid #dbe4f0;
  border-radius: 12px;
  background: #f8fafc;
  color: #26345e;
  text-align: start;
}

.cart-details-quotation i {
  flex: 0 0 auto;
  margin-top: 3px;
  color: #2f3f78;
  font-size: 18px;
}

.cart-details-quotation strong,
.cart-details-quotation span {
  display: block;
}

.cart-details-quotation strong {
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 900;
}

.cart-details-quotation span {
  color: #5d667a;
  font-size: 13px;
  line-height: 1.7;
}

.payment-section {
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}

.checkout-flow-confirm-btn {
  width: 100%;
  min-height: 54px;
  margin-top: 18px;
  border-radius: 8px;
  background: #000;
  color: #fff;
  font-size: 16px;
  font-weight: 800;
}

.payment-title {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-bottom: 14px;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}

.payment-title i {
  color: #4b5563;
  font-size: 16px;
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.payment-method-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    color 0.2s ease;
}

.payment-method-card.selected {
  border-color: #222d5a;
  background: #222d5a;
  color: #fff;
}

.payment-method-card i {
  font-size: 17px;
}

.payment-method-img {
  max-width: 58px;
  max-height: 22px;
  object-fit: contain;
}

.payment-brand-methods {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.payment-brand-card {
  display: flex;
  min-height: 46px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #111827;
  font-size: 13px;
  font-weight: 700;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}

.payment-brand-card.selected {
  border-color: #222d5a;
  background: #eef2ff;
}

.payment-brand-img {
  max-width: 62px;
  max-height: 24px;
  object-fit: contain;
}

.payment-note {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin: 12px 0 0;
  color: #6b7280;
  font-size: 12px;
  line-height: 18px;
}

.payment-note span {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 3px 8px;
  border-radius: 6px;
  background: #ffe4ea;
  color: #ef2b52;
  font-weight: 700;
}

.coupon-section {
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}

.coupon-title {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-bottom: 14px;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}

.coupon-title i {
  color: #4b5563;
  font-size: 16px;
}

.coupon-control {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 8px;
}

.coupon-input {
  width: 100%;
  min-height: 52px;
  padding: 0 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #111827;
  font-size: 14px;
  text-align: start;
  outline: none;
}

.coupon-input:focus {
  border-color: #222d5a;
}

.coupon-apply-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  border: 0;
  border-radius: 8px;
  background: #222d5a;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.coupon-apply-btn:disabled {
  opacity: 0.75;
  cursor: not-allowed;
}

.coupon-used-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  padding: 12px 0 0;
  margin-top: 14px;
  border: 0;
  border-top: 1px solid #f3f4f6;
  background: transparent;
  color: #111827;
  font-size: 13px;
  text-align: start;
}

.coupon-used-row i {
  color: #9ca3af;
  font-size: 13px;
}

.coupon-used-row--muted {
  color: #4b5563;
}

.shipping-option-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 13px;
  margin-bottom: 0;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: #222d5a;
    box-shadow: 0 2px 8px rgba(6, 23, 148, 0.1);
  }

  &:last-child {
    margin-bottom: 0;
  }

  &.selected {
    border-color: #14b8a6;
    background: rgba(20, 184, 166, 0.05);
  }
}

.shipping-option-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  position: relative;

  @media (max-width: 576px) {
    flex-direction: column;
    align-items: start;
    gap: 10px;
  }
}

.shipping-info {
  flex: 1;
  text-align: start;

  .shipping-title {
    font-size: 14px;
    font-weight: 700;
    color: #0f1124;
    margin: 0 0 2px 0;
  }

  .shipping-time {
    font-size: 12px;
    color: #6b7280;
    margin: 0;
  }
}

.shipping-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;

  .shipping-icon-img {
    height: 50px;
    width: auto;
    object-fit: contain;
  }
}

.shipping-radio {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;

  .radio-circle {
    width: 16px;
    height: 16px;
    border: 2px solid #ccc;
    border-radius: 50%;
    transition: all 0.3s ease;

    &.selected {
      border-color: #222d5a;
      background: #222d5a;
      position: relative;

      &::after {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 8px;
        height: 8px;
        background: white;
        border-radius: 50%;
      }
    }
  }
}

.shipping-price {
  font-size: 14px;
  font-weight: 700;
  color: #222d5a;
  min-width: 80px;
  text-align: left;
}

@media (max-width: 768px) {
  .cart-order-hero {
    margin-top: 20px;
    min-height: 0;
    padding: 14px 16px 24px;
  }

  .cart-order-main {
    flex-direction: column;
    align-items: stretch;
  }

  .cart-order-title,
  .cart-order-total {
    justify-content: center;
  }

  .cart-order-title h1,
  .cart-order-total strong {
    font-size: 19px;
  }

  .cart-order-logo {
    width: 52px;
    height: 52px;
  }

  .cart-order-logo img {
    width: 42px;
    height: 42px;
  }

  .cart-details-pill {
    min-height: 32px;
    padding: 5px 14px;
    font-size: 13px;
  }

  .cart-details-pill--fixed {
    top: 136px;
  }

  .cart-order-coupon-control {
    grid-template-columns: 82px minmax(0, 1fr);
  }

  :global(.cart-address-dialog) {
    width: calc(100vw - 16px);
    margin: 0 8px;
  }

  :global(.cart-address-dialog .p-dialog-content) {
    padding: 16px;
  }

  :global(.cart-payment-dialog.p-dialog) {
    width: calc(100vw - 16px);
    margin: 0 8px;
    border-radius: 16px;
  }

  .cart-address-map-shell :deep(.real_map) {
    height: 360px;
  }

  .cart-address-map-shell :deep(.map_section > .d-flex) {
    right: 8px;
    left: 8px;
  }

  .cart-address-map-shell :deep(.getCurent) {
    bottom: 12px;
    min-height: 32px;
    padding: 5px 10px;
    font-size: 11px;
    max-width: none;
  }

  .cart-address-map-shell--rtl :deep(.getCurent) {
    right: auto;
    left: 12px;
  }

  .cart-address-map-shell--ltr :deep(.getCurent) {
    right: 12px;
    left: auto;
  }

  .container > .row {
    max-width: 100%;
    margin-top: 28px;
    margin-bottom: 64px;
  }

  .section-body,
  .shipping-body,
  .col-12.col-lg-3.col-md-4 > .CartLayout {
    padding: 16px !important;
  }

  .delivery-methods {
    grid-template-columns: 1fr;
  }
}
</style>
