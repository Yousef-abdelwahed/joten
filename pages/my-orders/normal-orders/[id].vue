<template>
  <div>
    <div class="container">
      <GlobalBreadcrumb :items="breadcrumbItems" />
      <div class="layout-form custom-width lg bg-transparent border-0">
        <h1 class="main-title bold lg mb-4">
          {{ $t("Global.order_details") }}
        </h1>

        <div v-if="!loading">
          <ul
            v-if="showStatusSteps"
            class="steps"
          >
            <li
              v-for="(step, index) in steps"
              :key="index"
              :class="{
                'step-item': true,
                activated: progressStatus > step.statusCode,
                active: progressStatus >= step.statusCode,
              }"
            >
              <div class="icon-done">
                <i class="fas fa-check icon"></i>
              </div>
              <span class="progress-label">
                {{ $t(step.label) }}
              </span>
            </li>
          </ul>

          <div class="container" v-if="!loading && orderStatus == 7">
            <div
              class="card d-flex gap-4 p-2 align-items-center"
              style="flex-direction: row"
            >
              <img src="@/assets/images/warning.svg" alt="warning" />
              <h3 class="main-title md mb-0">
                {{ $t("order.order_canceled") }}
              </h3>
            </div>
          </div>

          <!-- finished order -->
          <div
            class="container"
            v-if="!loading && orderStatus == 8"
            @click.prevent="shoOrderDetailsDialog = true"
          >
            <div
              class="card d-flex gap-4 px-2 py-3 justify-content-space-between"
              style="flex-direction: row"
            >
              <h3 class="main-title md mb-0">
                {{ $t("order.order_finished") }}
              </h3>
              <img src="@/assets/images/paper.svg" alt="paper" />
            </div>
          </div>

          <!-- finished order -->
          <div
            class="container"
            v-if="!loading && orderStatus == 6"
            @click.prevent="shoOrderDetailsDialog = true"
          >
            <div
              class="card d-flex gap-4 px-2 py-3 align-items-center"
              style="flex-direction: row"
            >
              <img src="@/assets/images/warning.svg" alt="warning" />
              <h3 class="main-title md mb-0">
                {{ $t("order.order_canceled") }}
              </h3>
            </div>
          </div>
        </div>

        <div
          class="d-flex align-items-center justify-content-center mb-5"
          v-if="loading"
        >
          <skeleton shape="circle" size="2rem" class="customer-img" />
          <skeleton width="300px" height="10px" />
          <skeleton shape="circle" size="2rem" class="customer-img" />
        </div>

        <div class="container my-5" v-if="!loading">
          <!-- بيانات الطلب -->
          <div class="card mb-4">
            <div class="card-header fw-bold">
              <p>
                {{ $t("global.orderdetails") }}
              </p>
              <button
                type="button"
                v-if="orderStatus == 0"
                @click.prevent="
                  ((cancelorderModel = true), (orderId = orderData.id))
                "
                class="custom-btn red-bg smm"
              >
                {{ $t("Global.refuce_order") }}
              </button>
              <div class="d-flex gap-3" v-if="orderStatus == 1">
                <button
                  type="button"
                  @click.prevent="orderPayingDialog = true"
                  class="btn-control btn-pay"
                >
                  {{
                    user_type !== "person"
                      ? $t("Global.pay_now")
                      : $t("Global.person_pay_now")
                  }}
                </button>
                <button
                  type="button"
                  v-if="user_type !== 'person'"
                  @click="handleRefuse"
                  class="custom-btn red-bg smm"
                >
                  {{ $t("Global.refuce") }}
                </button>
                <button
                  type="button"
                  v-if="user_type !== 'person'"
                  @click.prevent="
                    ((cancelorderModel = true), (orderId = orderData.id))
                  "
                  class="custom-btn red-bg smm"
                >
                  {{ $t("Global.closeOrder") }}
                </button>
              </div>
              <button
                type="button"
                v-if="orderStatus == 4"
                @click.prevent="
                  ((reportorderModel = true), (orderId = orderData.id))
                "
                class="custom-btn red-bg smm"
              >
                {{ $t("Global.report") }}
              </button>
              <button
                type="button"
                v-if="orderStatus == 5"
                @click.prevent="orderDone"
                class="btn-control btn-pay"
              >
                {{ $t("Global.recieve") }}
              </button>
            </div>
            <div class="card-body">
              <p>
                {{ $t("order.number") }}:
                <span class="text-muted">{{ orderData.order_num }}</span>
              </p>
              <p>
                {{ $t("order.products_price") }}:
                <span class="text-muted"
                  >{{ orderData.total_products }}
                  <img
                    src="@/assets/images/Saudi_Riyal.svg"
                    :alt="$t('Products.currency')"
                    class="currency-img"
                /></span>
              </p>
              <p>
                {{ $t("order.discount_price") }}:
                <span class="text-muted"
                  >{{ orderData.coupon_amount }}
                  <img
                    src="@/assets/images/Saudi_Riyal.svg"
                    :alt="$t('Products.currency')"
                    class="currency-img"
                /></span>
              </p>
              <p>
                {{ $t("order.delivery_price") }}:
                <span class="text-muted"
                  >{{ orderData.deliver_price }}
                  <img
                    src="@/assets/images/Saudi_Riyal.svg"
                    :alt="$t('Products.currency')"
                    class="currency-img"
                /></span>
              </p>
              <p v-if="orderData?.deliver_time">
                {{ $t("order.delivery_time") }}:
                <span class="text-muted">{{ orderData.deliver_time }}</span>
              </p>
              <p v-if="orderData?.vat_amount">
                {{ $t("Global.value_added_tax") }}:
                <span class="text-muted"
                  >{{ orderData.vat_amount }}
                  <img
                    src="@/assets/images/Saudi_Riyal.svg"
                    :alt="$t('Products.currency')"
                    class="currency-img"
                /></span>
              </p>
              <p>
                {{ $t("order.delivery_address") }}:
                <span class="text-muted">{{
                  orderData.address?.map_desc
                }}</span>
              </p>
              <p>
                {{ $t("order.payment_method") }}:
                <span class="text-muted">{{ orderData.pay_type_text }}</span>
              </p>
              <p>
                {{ $t("order.date") }}:
                <span class="text-muted">{{ orderData.created_at }}</span>
              </p>
              <p v-if="orderData?.final_total">
                {{ $t("Products.final_total") }}:
                <span class="text-muted"
                  >{{ orderData.final_total }}
                  <img
                    src="@/assets/images/Saudi_Riyal.svg"
                    :alt="$t('Products.currency')"
                    class="currency-img"
                /></span>
              </p>
            </div>
          </div>

          <!-- الطلبات -->
          <div class="card mb-4">
            <div class="card-header fw-bold">
              <p>
                {{ $t("global.order") }}
              </p>
            </div>
            <div class="card-body">
              <div
                class="row mb-4 w-100 rowCard"
                v-for="(item, i) in orderData.products"
                :key="i"
              >
                <div class="col-md-2 text-center">
                  <img
                    :src="item.image"
                    :alt="item.name || $t('Titles.product_details')"
                    class="img-fluid rounded product-image"
                  />
                </div>

                <div :class="orderStatus == 8 ? 'col-md-7' : 'col-md-8'">
                  <h6 class="mb-1">{{ item.name }}</h6>
                  <div class="text-muted mb-0">
                    <div v-if="item.color">
                      {{ $t("Products.color") }}: {{ item.color }} <br />{{
                        $t("Products.size")
                      }}:
                      {{ item.size }}
                    </div>
                    <div v-if="item.standard">
                      {{ $t("common.standard") }}: {{ item.standard }}
                    </div>
                  </div>
                  <span class="fw-bold main-cl"
                    >{{ item.price }} {{ orderData.currency }}</span
                  >
                </div>
                <div
                  class="row align-items-center"
                  :class="
                    orderStatus == 8
                      ? 'col-md-3 justify-content-space-between'
                      : 'col-md-2 justify-content-end'
                  "
                >
                  <div
                    class="border quantity py-2 d-flex align-items-center justify-content-center"
                  >
                    {{ item.quantity }}
                  </div>
                  <buttn
                    class="btn-rate w-50"
                    @click.prevent="showRating(item.product_id)"
                    v-if="orderStatus == 8"
                  >
                    {{ $t("Global.rate") }}
                  </buttn>
                </div>
              </div>
            </div>
          </div>

          <!-- سبب الإلغاء -->
          <div
            class="card mb-5"
            v-if="orderData.cancel_reason && orderStatus == 7"
          >
            <div class="card-header fw-bold">
              <p>
                {{ $t("Global.reason_couse") }}
              </p>
            </div>
            <div class="card-body">
              <p class="text-muted">
                {{
                  orderData.cancel_reason
                    ? orderData.cancel_reason
                    : $t("NoData.no_notes")
                }}
              </p>
            </div>
          </div>

          <!-- سبب الرفض -->
          <div
            class="card mb-5"
            v-if="orderData.cancel_reason && orderStatus == 6"
          >
            <div class="card-header fw-bold">
              <p>
                {{ $t("order.cancel_reason") }}
              </p>
            </div>
            <div class="card-body pt-0">
              <p class="text-muted">
                {{
                  orderData.cancel_reason
                    ? orderData.cancel_reason
                    : $t("NoData.no_notes")
                }}
              </p>
            </div>
          </div>

          <!-- ملاحظات -->
          <div class="card" v-if="hasOrderNotes">
            <div class="card-header fw-bold">
              <p>
                {{ $t("Products.service_notes") }}
              </p>
            </div>
            <div class="card-body pt-0">
              <p class="text-muted">
                {{ orderData.notes ? orderData.notes : $t("NoData.no_notes") }}
              </p>
            </div>
          </div>
        </div>

        <div class="row" v-if="loading">
          <div class="col-12 mb-4" v-for="i in 3" :key="i">
            <skeleton width="100%" height="190px" class="mx-auto" />
          </div>
        </div>
      </div>
      <img
        src="@/assets/images/chat.svg"
        :alt="$t('Global.order_details')"
        v-if="orderStatus >= 1 && !chatOpen"
        class="chat pointer"
        @click="toggleChat"
      />
    </div>

    <!-- Order Prompt -->
    <transition name="slide-down-fade">
      <div
        v-if="!loading && showOrderPrompt && orderStatus == 1"
        class="order-accepted-prompt"
      >
        <div class="prompt-content">
          <span class="prompt-text">{{ $t("order.order_message") }}</span>
        </div>
      </div>
    </transition>

    <div
      class="chat-container"
      v-if="chatOpen"
      :class="{ open: chatOpen, closed: !chatOpen }"
    >
      <div class="chat-header">
        <div class="d-flex alasbaghArabicname">
          <img
            v-if="siteLogo"
            :src="siteLogo"
            class="chatLogo"
            alt="Arabian Paints"
          />
          <div>
            <p class="company">{{ $t("company") }}</p>
            <p class="alasbagh">{{ $t("alasbaghArabic") }}</p>
          </div>
        </div>
        <button type="button" class="close btn" @click.prevent="toggleChat">
          <i class="fa-solid fa-circle-xmark text-light"></i>
        </button>
      </div>

      <div class="chat-body" v-if="chatOpen">
        <div class="messages-container" ref="messagesContainer">
          <div
            class="chat-message test"
            v-for="(msg, index) in messages"
            :key="index"
          >
            <div class="w-100" :class="{ customer: user.id != msg.sender_id }">
              <div
                class="d-flex"
                :dir="user.id == msg.sender_id ? 'rtl' : 'ltr'"
              >
                <img
                  v-if="user.id != msg.sender_id && siteLogo"
                  :src="siteLogo"
                  class="chatLogo"
                  loading="lazy"
                  alt="Arabian Paints"
                />
                <div class="bubble" style="white-space: break-spaces">
                  <p :class="user.id != msg.sender_id ? 'text-black' : ''">
                    {{ msg.body }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="chat-input">
          <Textarea
            v-model="newMessage"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.enter.shift.exact.prevent="newline"
            :placeholder="$t('enterMsg')"
            class="noRezie"
          />
          <button
            type="button"
            class="chat-send-btn"
            @click="sendMessage"
            :aria-label="$t('enterMsg')"
          >
            <i class="pi pi-send" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Dialog of activation Code -->
    <Dialog
      v-model:visible="successfullySent"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <div class="text-center">
        <img
          src="@/assets/images/check.png"
          loading="lazy"
          :alt="$t('Orders.order_successfully')"
          class="check-img"
        />
        <h3 class="main-title bold mb-4">
          {{ $t("Global.authorization_sent_to_mobile") }}
        </h3>
        <button type="button" @click="trackOrder" class="custom-btn mr-auto">
          {{ $t("Global.track_your_order") }}
        </button>
      </div>
    </Dialog>

    <!-- Dialog of cancel order  -->
    <Dialog
      v-model:visible="cancelorderModel"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <form @submit.prevent="cancelOrder">
        <div class="text-center">
          <h1 class="main-title lg bold mb-4 main-cl">
            {{ $t("order.cancel_order") }}
          </h1>
          <h1 class="main-title bold mb-4 text-start">
            {{ $t("Global.reason_couse") }}
          </h1>
          <textarea
            class="main_input main_area mb-4 validInputs"
            v-model="reason_report"
            :placeholder="$t('Global.write_reason')"
          ></textarea>

          <div class="section-btns">
            <button type="submit" class="custom-btn btn-refuce sm">
              {{ $t("Global.sure") }}
              <span class="spinner-border-sm" v-if="loading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
            <button
              type="button"
              @click="cancelorderModel = false"
              class="custom-btn btn-pay sm cancel"
            >
              {{ $t("Global.return") }}
            </button>
          </div>
        </div>
      </form>
    </Dialog>

    <!-- Dialog of report the order -->
    <Dialog
      v-model:visible="reportorderModel"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <form @submit.prevent="reportOrder">
        <div class="text-center">
          <h1 class="main-title bold mb-4">{{ $t("Global.reason_couse") }}</h1>
          <textarea
            class="main_input main_area mb-4 validInputs"
            v-model="reason_report"
            :placeholder="$t('Global.write_reason')"
          ></textarea>

          <div class="section-btns">
            <button type="submit" class="custom-btn btn-refuce sm">
              {{ $t("Global.sure") }}
              <span
                class="spinner-border spinner-border-sm"
                v-if="loading"
                role="status"
                aria-hidden="true"
              ></span>
            </button>
            <button
              type="button"
              @click="reportorderModel = false"
              class="custom-btn btn-pay sm cancel"
            >
              {{ $t("Global.return") }}
            </button>
          </div>
        </div>
      </form>
    </Dialog>

    <!-- Dialog of payment -->
    <Dialog
      v-model:visible="orderPayingDialog"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <h1 class="text-center main-title bold mb-4">
        {{ $t("Global.choose_payment") }}
      </h1>

      <form>
        <div class="order-payment-summary">
          <div>
            <span>{{ $t("Global.value_added_tax") }}</span>
            <strong>{{ orderData.vat_amount }} {{ orderData.currency }}</strong>
          </div>
          <div>
            <span>{{ $t("Global.total") }}</span>
            <strong>{{ orderData.final_total }} {{ orderData.currency }}</strong>
          </div>
        </div>

        <CartPaymentSection
          class="order-payment-section"
          :payment-methods="orderPaymentMethods"
          :brand-typies="brandTypies"
          :selected-payment-id="paymentID"
          :brand-id="brand_id"
          :embedded-active="!!orderMyFatoorahSession"
          :loading="paymentBrandsLoading"
          @select-payment="selectOrderPaymentMethod"
          @select-brand="selectOrderPaymentBrand"
        >
          <template #panel>
            <PaymentMyFatoorahEmbedded
              v-if="orderMyFatoorahSession"
              :key="`${orderMyFatoorahSession.sessionId}-${brand_id}-${selectedOrderEmbeddedOption}`"
              :session="orderMyFatoorahSession"
              :language="locale"
              :brand-panel-type="selectedOrderEmbeddedPanelType"
              :payment-options="orderEmbeddedPaymentOptions"
              compact
              hide-demo-badge
              container-id="order-payment-inline-mf"
              @success="onOrderMyFatoorahPaymentSuccess"
              @error="onOrderMyFatoorahPaymentError"
            >
              <template #before-container>
                <div class="order-embedded-methods">
                  <button
                    v-for="method in orderEmbeddedMethods"
                    :key="method.option"
                    type="button"
                    class="order-embedded-method"
                    :class="{
                      active: selectedOrderEmbeddedOption === method.option,
                    }"
                    @click="selectOrderEmbeddedMethod(method)"
                  >
                    <span class="order-embedded-method-icon">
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
          </template>
        </CartPaymentSection>

        <div v-if="false" class="payment-items input-g">

          <div
            class="payment-item mb-3"
            v-for="(pay, i) in paymentItems"
            :key="pay.id"
          >
            <input
              type="radio"
              name="pay_type"
              :value="pay.id"
              v-model="paymentID"
              :id="`payment${i}`"
              class="payment-input d-none"
            />
            <label
              :for="`payment${i}`"
              class="payment-label"
            >
              <div class="right d-flex justify-content-space-between w-100">
                <div class="content d-flex gap-3">
                  <div class="circle"></div>
                  <div class="name">{{ $t(pay.name) }}</div>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <img :src="pay.icon" :alt="pay.name || pay.label || $t('Global.pay')" class="payment-img-icon" />
                </div>
              </div>
            </label>
          </div>

          <div
            class="payment-items input-g d-flex flex-wrap justify-content-space-between"
            v-if="paymentID == ONLINE_PAY_TYPE"
          >
            <div
              class="payment-item w-40"
              v-for="(pay, i) in orderedBrandTypies"
              :key="pay.id"
            >
              <input
                type="radio"
                name="brand_id"
                :value="pay.id"
                v-model="brand_id"
                :id="`brand${i}`"
                class="payment-input d-none"
              />
              <label :for="`brand${i}`" class="payment-label">
                <div class="right d-flex justify-content-space-between w-100">
                  <div class="content d-flex gap-3">
                    <div class="circle"></div>
                    <div class="name">{{ pay?.name || "" }}</div>
                  </div>
                  <img :src="pay?.image" :alt="pay?.name || pay?.label || $t('Global.pay_online')" class="payment-img-brand" />
                </div>
              </label>
            </div>
          </div>
        </div>

        <div v-if="!orderMyFatoorahSession" class="text-center">
          <button
            type="submit"
            class="custom-btn sm d-inline-flex with_disabled"
            @click.prevent="paymentDone"
            :disabled="!allRadiosChecked"
          >
            {{ $t("Global.sure") }}
            <span
              class="spinner-border spinner-border-sm"
              v-if="paymentLoading"
              role="status"
              aria-hidden="true"
            ></span>
          </button>
        </div>
      </form>
    </Dialog>

    <!-- Dialog of service rating -->
    <Dialog
      v-model:visible="serviceRatingDialog"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <form @submit.prevent="orderRatingForm">
        <div class="text-center">
          <h1 class="main-title bold mb-4">
            {{ $t("Global.service_rating") }}
          </h1>
          <div class="d-flex justify-content-center rate-parent mb-4">
            <Rating v-model="customerRate" :cancel="false" :dir="'ltr'" />
          </div>

          <label class="label text-start">{{
            $t("Global.write_evaluation")
          }}</label>
          <textarea
            class="main_input main_area mb-4 validInputs"
            valid="rate"
            v-model="comment"
            :placeholder="$t('Global.write_evaluation_desc')"
          ></textarea>

          <div class="section-btns">
            <button type="submit" class="custom-btn w-100">
              {{ $t("Global.rate_now") }}
              <span
                class="spinner-border spinner-border-sm"
                v-if="loading"
                role="status"
                aria-hidden="true"
              ></span>
            </button>
          </div>
        </div>
      </form>
    </Dialog>

    <!-- Dialog of order details -->
    <Dialog
      v-model:visible="shoOrderDetailsDialog"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <div class="orderDetailsDialog">
        <nuxt-link :to="invoice" target="_blank">
          <img src="@/assets/images/Download.svg" class="downloadIcon" :alt="$t('Catalogs.download_pdf') || 'Download'" />
        </nuxt-link>
        <div class="text-center mb-5">
          <img src="@/assets/images/jotunInvoice.png" alt="Arabian Paints invoice" />
        </div>

        <!-- Order Details -->
        <div class="row justify-content-space-between gap-4 mb-3 with_mb">
          <div class="col-md-5">
            <p class="font-semibold">
              {{ $t("invoice.invoiceNumber") }}:
              <span class="font-normal">{{ orderData.order_num }}</span>
            </p>
          </div>
          <div class="col-md-5">
            <p class="font-semibold">
              {{ $t("invoice.orderNumber") }}:
              <span class="font-normal">{{ orderData.order_num }}</span>
            </p>
          </div>
          <div class="col-md-5">
            <p class="font-semibold">
              {{ $t("invoice.orderDate") }}:
              <span class="font-normal">{{ orderData.created_at }}</span>
            </p>
          </div>
          <div class="col-md-5">
            <p class="font-semibold">
              {{ $t("invoice.orderTime") }}:
              <span class="font-normal">{{ orderData.order_time }}</span>
            </p>
          </div>
        </div>

        <!-- Prices Section -->
        <div class="mb-4 with_mb">
          <div class="space-y-2">
            <div
              v-for="(item, index) in orderData.products"
              :key="index"
              class="row justify-content-space-between"
            >
              <div class="col-md-6">
                <span>{{ item.name }}</span>
              </div>
              <div class="col-md-6">
                <span>{{ $t("invoice.productPrice") }}:</span>
                <span>{{ item.price }} {{ item.currency }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Store Info -->
        <div class="mb-4 with_mb row">
          <div class="col-md-6">
            <p class="font-semibold mb-2">
              {{ $t("invoice.storeName") }}:
              <span class="font-normal">{{ orderData.site_name }}</span>
            </p>
          </div>
          <div class="col-md-6">
            <p class="font-semibold mb-2">
              {{ $t("invoice.commercialRegister") }}:
              <span class="font-normal">{{
                orderData.commercial_register
              }}</span>
            </p>
          </div>
        </div>

        <!-- Payment Summary -->
        <div class="space-y-3 mt-4">
          <div class="row justify-content-space-between">
            <div class="col-md-6">
              <span>{{ $t("invoice.productsCount") }}:</span>
              <span>{{ orderData?.products?.length }}</span>
            </div>
            <div class="col-md-6">
              <span>{{ $t("invoice.paymentMethod") }}:</span>
              <span>{{ orderData.pay_type_text }}</span>
            </div>
            <div class="col-md-6">
              <span>{{ $t("invoice.totalProducts") }}:</span>
              <span
                >{{ orderData.total_products }} {{ orderData.currency }}</span
              >
            </div>
            <div class="col-md-6">
              <span>{{ $t("invoice.discount") }}:</span>
              <span>{{ orderData.vat_amount }} {{ orderData?.currency }}</span>
            </div>
          </div>
          <div class="flex justify-between">
            <span>{{ $t("invoice.deliveryFee") }}:</span>
            <span>15 {{ $t("common.currency") }}</span>
          </div>
          <div class="flex justify-between font-bold text-lg">
            <span>{{ $t("invoice.total") }}:</span>
            <span>{{ orderData.final_total }} {{ orderData.currency }}</span>
          </div>
        </div>
        <img :src="orderData?.qr_code" class="qr-img" :alt="$t('Global.order_details') || 'Order QR code'" />
      </div>
    </Dialog>

    <!-- Dialog maaap -->
    <ClientOnly v-if="rentalOptionCheck">
      <Dialog
        v-model:visible="place_of_deliveryDialog"
        modal
        class="custum_dialog_width"
        :draggable="false"
      >
        <div class="text-center">
          <p class="main-title mb-4">{{ $t("Global.place_of_delivery") }}</p>
          <Googlemap
            height="300px"
            apiKey="AIzaSyAboccHIj2gkfRleovrCxpYdePLR6ao1EY"
            :autocomplete="false"
            :language="language"
            class="autocomplete-dropdown"
            :location="defaultLocation"
          />
        </div>
      </Dialog>
    </ClientOnly>
  </div>
</template>

<script setup>
import wallety from "@/assets/images/wallety.svg";
import Googlemap from "vue-google-maps-ui";
import { findBrandById, isInstallmentBrand, ONLINE_PAY_TYPE, resolveBrandPayType, resolveBrandPanelType } from "@/utils/paymentBrand";

// import plugin
import VOtpInput from "vue3-otp-input";

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Home.myrequests", to: "/my-orders" },
  { labelKey: "normalOrder", to: "/my-orders/normal-orders" },
  { labelKey: "Global.order_details" },
]);

const steps = [
  { statusCode: 0, label: "Global.new" },
  { statusCode: 1, label: "Global.pay" },
  { statusCode: 2, label: "Global.pending" },
  { statusCode: 3, label: "Global.Prepared" },
  { statusCode: 4, label: "Global.delivery" },
  { statusCode: 5, label: "Global.finished" },
];

// Map API status codes to stepper progress (0-5).
// Status 16 = "تم الدفع" (paid) → payment step completed, move to preparing.
const STATUS_PROGRESS_MAP = {
  0: 0,
  1: 1,
  16: 2,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
};

const showOrderPrompt = ref(false);

const route = useRoute();
const router = useRouter();
const paymentLoading = ref(false);

const showPrompt = () => {
  setTimeout(() => {
    showOrderPrompt.value = true;
    setTimeout(() => {
      showOrderPrompt.value = false;
    }, 2000);
  }, 1000);
};

definePageMeta({
  middleware: "auth",
  name: "Global.order_details",
});
const productId = ref(null);
const chatOpen = ref(false);

// مصفوفة لتخزين الرسائل
const messages = ref([]);
const newMessage = ref("");
const messagesContainer = ref(null);

const setChatOpenClass = (isOpen) => {
  if (!import.meta.client) return;
  document.body.classList.toggle("order-chat-open", Boolean(isOpen));
};

const toggleChat = async () => {
  if (!chatOpen.value) {
    const roomId = await createRoom();
    chatOpen.value = true;
    setChatOpenClass(true);
    socket.value.emit("enterChat", { room_id: roomId });
    await getMessages(roomId);
    scrollToBottom();
  } else {
    socket.value.emit("exitChat", {});
    chatOpen.value = false;
    setChatOpenClass(false);
  }
};

onUnmounted(() => {
  setChatOpenClass(false);
});

const newline = () => {
  newMessage.value += "\n";
};

// create room (copy)
const createRoom = async () => {
  const fd = new FormData();
  fd.append("order_id", route.params.id);
  fd.append("memberable_id", 1);
  fd.append("memberable_type", "Admin");
  const { data } = await submitApiForm(
    "create-private-room",
    fd,
    "needToken",
    "post",
    config.value,
  );
  if (data.key === "success") {
    await router.push({ query: { id: data.data.room.id } });
    return data.data.room.id;
  }
};

const getMessages = async (roomId) => {
  if (!roomId) return;
  const { data } = await submitApiForm(
    `get-room-messages/${roomId}`,
    "",
    "needToken",
    "get",
    config.value,
  );
  if (data.key === "success") {
    messages.value = data.data.messages.data.reverse();
    nextTick(() => {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    });
  }
};

const reason_cansel = ref("");
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });

const { id } = useRoute().params;
const orderId = ref();
// response
const { response } = responseApi();
const cancelorderModel = ref(false);
// axios
const axios = useApi();

const loading = ref(true);

const place_of_deliveryDialog = ref(false);

const defaultLocation = ref({
  lat: "",
  lng: "",
});

// toast
const { successToast, errorToast } = toastMsg();

// pinia store
const store = useAuthStore();
const globalStore = useGlobalStore();

// token
const { token, user } = storeToRefs(store);
const { siteLogo } = storeToRefs(globalStore);

const errors = ref([]);

// config
const { locale } = useI18n();
// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${useCookie("token").value}`,
      lang: locale.value,
    },
  };
});
// variable
const countStatus = ref(false);
const countDown = ref(60);
const ratingData = ref({});
const comment = ref(null);
const orderPayingDialog = ref(false);
const verifyCode = ref(false);
const bindModal = ref("");
const successfullySent = ref(false);
const otpInput = ref(null);

const paymentBrand = ref(null);
const ordertype = ref(null);
const orderStatus = ref(0);

const progressStatus = computed(() => {
  const status = Number(orderStatus.value);
  if (Object.prototype.hasOwnProperty.call(STATUS_PROGRESS_MAP, status)) {
    return STATUS_PROGRESS_MAP[status];
  }
  return status >= 0 && status <= 5 ? status : 0;
});

const showStatusSteps = computed(() => {
  const status = Number(orderStatus.value);
  // Hide stepper for cancelled (6, 7) and finished (8) — those use special cards.
  return status !== 6 && status !== 7 && status !== 8;
});
const orderData = ref([]);
const paymentID = ref(null); // first reversed brand (e.g. mada) applied by PaymentSection
const paymentBrandsLoading = ref(true);
const orderMyFatoorahSession = ref(null);
const selectedOrderEmbeddedOption = ref("Card");
const orderEmbeddedPaymentOptions = computed(() => [
  selectedOrderEmbeddedOption.value,
]);
const orderEmbeddedMethods = [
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
  normalizeSession: normalizeOrderMyFatoorahSession,
  getRedirectUrl: getOrderPaymentRedirectUrl,
} = useEmbeddedMyFatoorahPayment();
const {
  openPaymentWindow,
  navigatePaymentWindow,
  closePaymentWindow,
} = useGatewayPayment();
const rentalOptionCheck = ref(false);
const user_type = useCookie("user_type").value;
import { io } from "socket.io-client";
const socket = ref(null);

const hasValue = (value) => {
  if (value === null || value === undefined) return false;
  const normalized = String(value).trim().toLowerCase();
  return normalized !== "" && normalized !== "null" && normalized !== "undefined";
};

const hasOrderNotes = computed(() => hasValue(orderData.value?.notes));
socket.value = io("https://dashboard.arabianpaints.sa:4831", {
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  transports: ["websocket"],
  query: {
    sender_id: user.value.id,
    sender_type: "User",
    sender_name: user.value.name,
    avatar: user.value.avatar,
    lang: process.client ? localStorage.getItem("lang") : "ar" || "ar",
  },
});

const selectOrderPaymentMethod = async (id) => {
  paymentID.value = id;
  orderMyFatoorahSession.value = null;
  selectedOrderEmbeddedOption.value = "Card";

  if (id == ONLINE_PAY_TYPE && !brandTypies.value.length) {
    await showPayment();
  }
};

const selectOrderPaymentBrand = async (id) => {
  paymentID.value = ONLINE_PAY_TYPE;
  brand_id.value = id;
  orderMyFatoorahSession.value = null;
  syncOrderEmbeddedMethodFromBrand();
};

watch(paymentID, (newVal) => {
  if (newVal != ONLINE_PAY_TYPE) {
    brand_id.value = null;
    orderMyFatoorahSession.value = null;
    selectedOrderEmbeddedOption.value = "Card";
  } else if (!brandTypies.value.length) {
    showPayment();
  }
});

watch(orderPayingDialog, (visible) => {
  if (!visible) {
    orderMyFatoorahSession.value = null;
    selectedOrderEmbeddedOption.value = "Card";
    paymentLoading.value = false;
  }
});

const roomId = computed(() => route.query.id);

socket.value.on("connect", () => {
  // Removed console.log
});

socket.value.on("disconnect", () => {
  // Removed console.log
});

const receiver_id = ref(null);
const orderPaymentMethods = computed(() => [
  {
    id: 2,
    label: t("Home.portfolio"),
    icon: wallety,
  },
]);
const brandTypies = ref([]);
const orderedBrandTypies = computed(() =>
  [...(brandTypies.value || [])].reverse(),
);
const brand_id = ref(null);
const selectedOrderPaymentBrand = computed(() =>
  findBrandById(brandTypies.value, brand_id.value),
);
const selectedOrderBrandPanelType = computed(() =>
  resolveBrandPanelType(selectedOrderPaymentBrand.value),
);
const selectedOrderEmbeddedMethod = computed(
  () =>
    orderEmbeddedMethods.find(
      (method) => method.option === selectedOrderEmbeddedOption.value,
    ) || orderEmbeddedMethods[0],
);
const selectedOrderEmbeddedPanelType = computed(
  () => selectedOrderEmbeddedMethod.value.panelType,
);
const syncOrderEmbeddedMethodFromBrand = () => {
  const matchingMethod = orderEmbeddedMethods.find(
    (method) => method.panelType === selectedOrderBrandPanelType.value,
  );
  selectedOrderEmbeddedOption.value = matchingMethod?.option || "Card";
};
const selectOrderEmbeddedMethod = (method) => {
  selectedOrderEmbeddedOption.value = method.option;
};
// variable for rating
const serviceRatingDialog = ref(false);
const reportorderModel = ref(false);
const shoOrderDetailsDialog = ref(false);
const customerRate = ref(null);
const invoice = ref(null);
// methods
const allRadiosChecked = computed(() => {
  if (paymentID.value == ONLINE_PAY_TYPE) return brand_id.value !== null;
  return orderPaymentMethods.value.some((pay) => pay.id === paymentID.value);
});
const countDownTimer = () => {
  countStatus.value = true;
  if (countDown.value > 0) {
    setTimeout(() => {
      countDown.value -= 1;
      countDownTimer();
    }, 1000);
  } else {
    countStatus.value = false;
    countDown.value = 60;
  }
};

// validation Function
const validate = () => {
  let allInputs = document.querySelectorAll(".validInputs");
  for (let i = 0; i < allInputs.length; i++) {
    if (allInputs[i].value === "") {
      errors.value.push(t(`validation.${allInputs[i].getAttribute("valid")}`));
    }
  }
};

// chat
function sendMessageTosocket() {
  socket.value.emit("sendMessage", {
    receiver_id: receiver_id.value,
    receiver_type: "Delegate",
    room_id: route.query.id,
    type: "text",
    body: newMessage.value,
  });
}

// send message
const sendMessage = async () => {
  sendMessageTosocket();
  newMessage.value = "";
  setTimeout(() => {
    scrollToBottom();
  }, 100);
};

// scroll function
function scrollToBottom() {
  const element = messagesContainer.value;
  if (element) {
    element.scrollBy(0, 100000);
  }
}

// payment order

// call api receive-order to send code
const receiveOrder = () => {
  const fd = new FormData();
  fd.append("order_id", id);
  axios
    .post("receive-order", fd, config.value)
    .then((res) => {
      if (response(res) == "success") {
      }
    })
    .catch((err) => {});
};
const handleRefuse = () => {
  axios
    .get(`refuse-order/${route.params.id}`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        successToast(res.data.msg);
        navigateTo("/my-orders/normal-orders?status=new");
      }
    })
    .catch((err) => {});
};
const showPayment = () => {
  paymentBrandsLoading.value = true;
  return axios
    .get(`payment-brands`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        brandTypies.value = res.data.data;
      }
    })
    .catch((err) => {})
    .finally(() => {
      paymentBrandsLoading.value = false;
    });
};

// resend code
const resendCode = () => {
  const fd = new FormData();
  fd.append("order_id", id);
  axios
    .post("tm-resend-code", fd, config.value)
    .then((res) => {
      if (response(res) == "success") {
        successToast(res.data.msg);
        countStatus.value = true;
        countDownTimer();
      }
    })
    .catch((err) => {});
};

// verify_code receive order
const orderVerifyCode = async () => {
  receiveOrder();
  loading.value = true;
  const fd = new FormData();
  fd.append("code", bindModal.value);
  fd.append("order_id", id);

  await axios
    .post("confirm-tm", fd, config.value)
    .then((res) => {
      if (response(res) == "success") {
        verifyCode.value = false;
        otpInput.value = null;
        successfullySent.value = true;
      } else {
        errorToast(res.data.msg);
      }
      loading.value = false;
    })
    .catch((err) => {});
};
// Rate Order
const orderRatingForm = () => {
  loading.value = true;
  const fd = new FormData();
  fd.append("product_id", productId.value);
  fd.append("rate", customerRate.value);
  fd.append("comment", comment.value);
  validate();
  if (errors.value.length) {
    errorToast(errors.value[0]);
    loading.value = false;
    errors.value = [];
  } else {
    axios
      .post(`rate-order/${id}`, fd, config.value)
      .then((res) => {
        if (response(res) == "success") {
          successToast(res.data.msg);
          setTimeout(() => {
            serviceRatingDialog.value = false;
          }, 1000);
          orderDetails();
        } else {
          errorToast(res.data.msg);
        }
        loading.value = false;
      })
      .catch((err) => {});
  }
};
const showRating = (id) => {
  productId.value = id;
  serviceRatingDialog.value = true;
};
const trackOrder = () => {
  successfullySent.value = false;
  orderDetails();
};

const rentalOption = () => {
  const formDataString = localStorage.getItem("formData");
  if (formDataString) {
    const formData = JSON.parse(formDataString);
    if (formData.rentalOption == 1) {
      rentalOptionCheck.value = true;
    }
  }
};

const reason_report = ref("");

// service rating dialog
const serviceRating = () => {
  serviceRatingDialog.value = true;
};
const cancelOrder = (orderData) => {
  if (!reason_report.value) {
    errorToast(t("validation.cancel_reason"));
    return;
  }
  loading.value = true;
  axios
    .post(
      `cancel-order/${orderId.value}`,
      {
        cancel_reason: reason_report.value,
      },
      config.value,
    )
    .then((res) => {
      if (response(res) == "success") {
        cancelorderModel.value = false;
        successToast(res.data.msg);
        setTimeout(() => {
          navigateTo("/my-orders");
        }, 1000);
      } else {
        errorToast(res.data.msg);
      }
      loading.value = false;
    })
    .catch((err) => {
      loading.value = false;
    });
};
const orderDone = (orderData) => {
  axios
    .get(`finish-order/${route.params.id}`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        successToast(res.data.msg);
        navigateTo("/my-orders/normal-orders?status=finished");
      }
    })
    .catch((err) => {});
};
const orderInvoice = () => {
  axios
    .get(`order-invoice-download/${route.params.id}`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        invoice.value = res.data.data;
      }
    })
    .catch((err) => {});
};
const reportOrder = (orderData) => {
  axios
    .post(
      `report-order/${orderId.value}`,
      {
        report: reason_report.value,
      },
      config.value,
    )
    .then((res) => {
      if (response(res) == "success") {
        navigateTo("/my-orders");
      } else {
        errorToast(res.data.msg);
      }
    })
    .catch((err) => {});
};

// get order-details data
const orderDetails = async () => {
  loading.value = true;
  await axios
    .get(`order-details/${route.params.id}`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        orderData.value = res.data.data;
        orderStatus.value = res.data.data.status;
        showPrompt();
      }
      loading.value = false;
    })
    .catch((err) => {});
};

useOrderDetailsAutoRefresh(orderDetails, () => route.params.id);

const paymentDone = () => {
  if (paymentID.value == ONLINE_PAY_TYPE && brand_id.value === null) {
    errorToast(t("invoice.brand_type"));
    return;
  }

  const checkoutPayType = resolveBrandPayType(
    selectedOrderPaymentBrand.value,
    paymentID.value,
  );
  const isInstallmentPayment = isInstallmentBrand(
    selectedOrderPaymentBrand.value,
  );
  const paymentWindow = isInstallmentPayment ? openPaymentWindow() : null;

  paymentLoading.value = true;
  const fd = new FormData();
  if (Number(checkoutPayType) === ONLINE_PAY_TYPE) {
    fd.append("brand_id", brand_id.value);
  }
  fd.append("pay_type", checkoutPayType);

  axios
    .post(`pay-order/${route.params.id}`, fd, config.value)
    .then((res) => {
      if (response(res) == "success") {
        const { trackPurchase } = useTracking();
        const priceRaw =
          orderData.value?.final_total ||
          orderData.value?.total ||
          orderData.value?.price ||
          0;
        const priceMatch = String(priceRaw).match(/[\d.]+/);
        trackPurchase({
          order_id: route.params.id,
          value: priceMatch ? Number(priceMatch[0]) : undefined,
          currency: "SAR",
          content_ids: (
            orderData.value?.products ||
            orderData.value?.items ||
            []
          )
            .map((p) => p?.product_id || p?.id)
            .filter(Boolean),
          num_items:
            (orderData.value?.products || orderData.value?.items || [])
              .length || undefined,
        });
        if (isInstallmentPayment) {
          const redirectUrl =
            getOrderPaymentRedirectUrl(res.data.data) ||
            getOrderPaymentRedirectUrl(res.data);
          if (redirectUrl) {
            navigatePaymentWindow(redirectUrl, paymentWindow);
            orderPayingDialog.value = false;
            paymentLoading.value = false;
            return;
          }
          closePaymentWindow();
          errorToast(res.data.msg || t("validation.general_error"));
          paymentLoading.value = false;
          return;
        }
        if (Number(checkoutPayType) === ONLINE_PAY_TYPE) {
          const session = normalizeOrderMyFatoorahSession(res.data.data, {
            brandId: brand_id.value,
            orderId: route.params.id,
            fallbackAmount: orderData.value?.final_total,
          });

          if (session) {
            syncOrderEmbeddedMethodFromBrand();
            orderMyFatoorahSession.value = session;
            paymentLoading.value = false;
            return;
          }

          const redirectUrl = getOrderPaymentRedirectUrl(res.data.data);
          if (redirectUrl) {
            window.open(redirectUrl, "_blank");
            orderPayingDialog.value = false;
            paymentLoading.value = false;
            return;
          }
        }
        paymentLoading.value = false;
        setTimeout(() => {
          orderPayingDialog.value = false;
          setTimeout(() => {
            orderDetails();
            successToast(res.data.msg);
          }, 500);
        }, 500);
      } else {
        closePaymentWindow();
        errorToast(res.data.msg);
      }
      paymentLoading.value = false;
    })
    .catch((err) => {
      closePaymentWindow();
      paymentLoading.value = false;
    });
};

const onOrderMyFatoorahPaymentError = (message) => {
  errorToast(message || t("validation.general_error"));
};

const onOrderMyFatoorahPaymentSuccess = async () => {
  orderMyFatoorahSession.value = null;
  selectedOrderEmbeddedOption.value = "Card";
  orderPayingDialog.value = false;
  await orderDetails();
  successToast(t("Global.payment_successfully"));
};

socket.value.on("sendMessageRes", function (data) {
  messages.value.push(data);
  setTimeout(() => {
    scrollToBottom();
  }, 0.1);
});

onMounted(() => {
  orderDetails();
  rentalOption();
  showPayment();
  orderInvoice();
});
</script>

<!-- start style -->
<style lang="scss">
.product-image {
  max-height: 100px;
  object-fit: cover;
  width: 120px;
}
.steps {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;
  justify-content: center;
  gap: 16px;
  max-width: 100%;
  margin: 0 auto 20px;
  padding: 10px 4px 26px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;

  &.small {
    &::before {
      width: 50%;
    }
  }

  .icon-done {
    width: 28px;
    height: 28px;
    background-color: transparent;
    border: 1px solid #000;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    position: relative;
    transition: all 0.3s ease-out;
    z-index: 4;

    .icon {
      display: none;
    }

    &::before {
      content: "";
      width: 100%;
      height: 100%;
      padding: 17px;
      position: absolute;
      border: 1.6px dashed transparent;
      top: 50%;
      transform: translateY(-50%);
      border-radius: 50%;
      transition: all 0.3s ease-out;
    }
  }

  .progress-label {
    color: #828282;
    line-height: 1.4;
    white-space: nowrap;
  }

  .step-item {
    flex: 0 0 auto;
    margin: 0 auto;
    min-width: 104px;
    text-align: center;
    display: flex;
    justify-content: center;
    align-items: center;
    transform: none;
    gap: 10px;

    &.active,
    &.activeState {
      .icon-done {
        background-color: var(--main);
        color: #fff;

        .icon {
          display: block;
        }

        &::before {
          border-color: var(--main);
        }
      }

      .progress-label {
        color: #333333;
      }
    }

    &.activated {
      .icon-done {
        background-color: #6e6f7a;
        color: #fff;

        .icon {
          display: block;
        }

        &::before {
          border-color: #6e6f7a;
        }
      }

      .progress-label {
        color: #333333;
      }
    }
  }
}

@media (max-width: 768px) {
  .steps {
    justify-content: flex-start;
    gap: 12px;
    margin-bottom: 18px;
    padding: 8px 2px 20px;
    -webkit-overflow-scrolling: touch;
  }

  .steps .step-item {
    min-width: 112px;
    gap: 8px;
  }

  .steps .icon-done {
    flex: 0 0 28px;
  }

  .steps .progress-label {
    font-size: 14px;
    white-space: normal;
    text-align: start;
  }
}

.steps-content {
  width: 400px;
  background: rgba(224, 148, 65, 20%);
  margin: 0 auto;
  max-width: 100%;
  padding: 10px 15px;
  text-align: start;
  border-radius: 5px;
  gap: 10px;
  display: flex;
  font-size: 15px;
  font-weight: bold;

  .hint {
    color: var(--main);
  }
}

.card {
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
  border-radius: 8px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  background: var(--Color-Style-White, #fcfcfc);
  display: flex;
  text-align: start;

  .card-header {
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background-color: transparent;

    p {
      color: var(--Color-Style-Dark, #0f1124);
      text-align: right;

      font-size: 16px;
      font-style: normal;
      font-weight: 700;
      line-height: normal;
    }

    width: 100%;
  }

  .card-body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 24px;
    width: 100%;

    p {
      width: 100%;
      text-align: start;
      display: flex;
      justify-content: space-between;
    }
  }
}

.quantity {
  border-radius: 50%;
  width: 35px;
  height: 35px;
  background: rgba(34, 28, 77, 0.08);
  color: var(--Color-Style-Dark, #0f1124);
  text-align: center;
  font-size: 15px;
  font-style: normal;
  font-weight: 600;
  line-height: normal;
}

.rowCard {
  border-radius: 8px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  background: var(--Color-Style-White, #fcfcfc);
  justify-content: space-between;
  padding: 16px;
  align-items: center;
  align-self: stretch;
  margin: 0;
}

.btn-control {
  border-radius: 8px;
  display: flex;
  width: 111px;
  height: 40px;
  padding: 10px;
  justify-content: center;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  text-align: center;
  font-size: 14px;
  font-weight: 700;
  line-height: normal;
  color: var(--Color-Style-White, #fcfcfc);
}

.btn-pay {
  background: var(--Color-Style-Primary, #222D5A) !important;
  color: #fff !important;
}

.btn-refuce {
  background: var(--Color-Style-Red, #ff0002) !important;
  color: #fff !important;
}

.justify-content-space-between {
  justify-content: space-between !important;
}

.order-payment-summary {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
  padding: 14px 16px;
  border: 1px solid #eef1f5;
  border-radius: 12px;
  background: #f9fafb;
}

.order-payment-summary > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #26345e;
  font-size: 14px;
}

.order-payment-summary strong {
  color: #111827;
  font-weight: 800;
  white-space: nowrap;
}

.order-payment-section {
  margin-bottom: 18px;
}

.order-embedded-methods {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.order-embedded-method {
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

.order-embedded-method.active {
  border-color: #111;
  background: #111;
  color: #fff;
  box-shadow: 0 12px 26px rgba(17, 24, 39, 0.16);
}

.order-embedded-method-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0;
}

.payment-img {
  object-fit: scale-down;
  max-width: 30px;
  max-height: 30px;
}

.payment-items {
  display: grid;
  gap: 12px;
  padding: 20px;

  .payment-item {
    .payment-input {
      display: none;
    }

    .payment-label {
      padding: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: #f8f8f8;
      cursor: pointer;
      border-radius: 12px;
      border: 1px solid transparent;
      transition: all 0.4s ease;

      .right {
        display: flex;
        align-items: center;
        gap: 14px;

        .payment-img {
          max-width: 30px;
          max-height: 30px;
          object-fit: fill;
        }

        .name {
          color: #000;
          margin-bottom: 3px;
          display: block;
        }

        .text {
          color: #000;
          font-size: 12px;
          text-align: start;
        }
      }

      .circle {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 1px solid var(--main);
        position: relative;
        transition: all 0.4s ease;

        &::after {
          content: "";
          height: 6px;
          width: 10px;
          border-left: 3px solid var(--main);
          border-bottom: 3px solid var(--main);
          border-radius: 1px;
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -60%) rotate(-45deg);
          transform-origin: center center;
        }
      }
    }
  }
}

.payment-item .payment-input:checked + .payment-label {
  background-color: #fff;
  border-color: var(--main);
}

.payment-item .payment-input:checked + .payment-label .circle {
  opacity: 1;
  background-color: var(--main);
  color: #fff;
  &::after {
    border-left: 3px solid #fff;
    border-bottom: 3px solid #fff;
  }
}

.payment-item .payment-input:checked + .payment-label {
  background-color: rgba(224, 148, 65, 0.2);
  border-color: transparent;
}

@media screen and (max-width: 425px) {
  .payment-item {
    width: 100%;
  }

  .payment-item .payment-label {
    padding: 18px 14px;
    width: 100%;
  }

  .payment-item .payment-label .right .name {
    font-size: 15px;
  }
}

.w-40 {
  width: 40%;
}

.btn-rate {
  color: var(--Color-Style-White, #fcfcfc);
  text-align: center;
  font-family: "IBM Plex Sans Arabic";
  font-size: 14px;
  font-style: normal;
  font-weight: 700;
  line-height: normal;
  display: flex;
  padding: 10px;
  justify-content: center;
  align-items: center;
  gap: 10px;
  border-radius: 8px;
  background: var(--Color-Style-Orange, #ffb200);
}

.orderDetailsDialog {
  p {
    color: var(--Color-Style-Dark, #0f1124);

    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
  }

  span {
    color: var(--Color-Style-Dark, #0f1124);

    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    margin: 8px 4px;
    line-height: normal;
  }
}

.downloadIcon {
  cursor: pointer;
  text-align: end;
  margin-right: auto;
  display: block;
}

.chat {
  position: fixed;
  bottom: 20px;
  z-index: 10050;
}

.chat-container {
  position: fixed;
  bottom: 1rem;
  width: 300px;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  z-index: 10050;
  transition:
    height 0.3s ease,
    transform 0.3s ease;
}

.chat-container.closed {
  height: 40px;
  cursor: pointer;
}

.chat-container.open {
  height: 600px;
  width: 500px;
}

@media (max-width: 768px) {
  .chat-container.open {
    width: min(400px, calc(100vw - 32px));
  }
}

@media (max-width: 520px) {
  .chat {
    bottom: 96px;
    z-index: 10050;
  }

  .chat-container.open {
    inset: 0;
    width: 100%;
    height: 100dvh;
    border-radius: 0;
    z-index: 10050;
  }

  .chat-body {
    height: calc(100% - 78px);
  }

  .chat-input {
    padding: 8px 10px;
  }

  .chat-input .p-inputtextarea {
    min-height: 50px;
    padding-inline: 12px 52px;
  }

  .chat-send-btn {
    inset-inline-end: 14px;
  }
}

.chat-header {
  background-color: #007ad9;
  color: #fff;
  padding: 10px;
  font-weight: bold;
  text-align: center;
  display: flex;
  gap: 30px;
  justify-content: space-between;
  align-items: center;
}

.alasbaghArabicname {
  display: flex;
  gap: 30px;
  align-items: center;
}

.chat-body {
  display: flex;
  flex-direction: column;
  height: calc(100% - 80px);
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background-color: #f9f9f9;
  scroll-behavior: smooth;
  position: relative;
  z-index: 1;
}

.chat-message {
  display: flex;
  margin-bottom: 10px;
}

.chat-message {
  justify-content: flex-end;
  align-self: flex-end;
}

.chat-message.agent {
  justify-content: flex-start;
  align-self: flex-start;
}

.bubble {
  padding: 8px;
  border-radius: 10px;
  background-color: #6577f5;
  color: #fff;
  max-width: 50%;
  word-wrap: break-word;
}

.chat-message .customer .bubble {
  background-color: #f1f1f1;
}

.chat-input {
  display: flex;
  align-items: center;
  padding: 8px;
  border-top: 1px solid #ddd;
  position: relative;
  background: #fff;
  z-index: 2;
}

.chat-input .p-inputtextarea {
  flex: 1;
  margin-inline-end: 5px;
  padding-inline-end: 52px;
  box-shadow: none;
}

.chat-send-btn {
  position: absolute;
  inset-inline-end: 16px;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: #007ad9;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3;

  .pi {
    font-size: 16px;
  }
}

.chatLogo {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 50%;
}

.company {
  color: #ddd;

  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  line-height: normal;
  text-align: start !important;
}

.alasbagh {
  color: #fff;

  font-size: 16px;
  font-style: normal;
  font-weight: 600;
  line-height: normal;
}

.fa-circle-xmark {
  font-size: 18px;
}

.time {
  color: #ccc;
}

.noRezie {
  resize: none;
}
</style>

<style lang="scss" scoped>
.currency-img {
  width: 20px;
  height: 20px;
}
</style>

<style lang="scss">
.payment-img-brand {
  max-width: 35px;
  object-fit: cover;
}

.qr-img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  display: block;
  margin: 25px auto 10px;
}
</style>
