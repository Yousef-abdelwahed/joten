<template>

    <div class="">
        <div class="container">
            <GlobalBreadcrumb :items="breadcrumbItems" />
            <div class="layout-form custom-width lg bg-transparent border-0 pt-0">
                <h1 class="main-title bold lg mb-4">{{ $t("Global.order_details") }}</h1>

                <div v-if="!loading">

                    <!-- <ul v-if="orderStatus !== 14 && orderStatus !== 15" class="steps">
                        <li v-for="(step, index) in steps" :key="index" :class="{
                            'step-item': true,
                            'activated': (orderStatus !== 13 && orderStatus > step.statusCode) ,
                            'active': (orderStatus === 13 && index === 0) || 
                             (orderStatus !== 13 && orderStatus >= step.statusCode)}">
                            <div class="icon-done">
                                <i class="fas fa-check icon"></i>
                            </div>
                            <span class="progress-label">{{ $t(step.label) }}</span>
                        </li>
                    </ul> -->

                    <ul v-if="orderStatus !== 14 && orderStatus !== 15" class="steps">
                        <li v-for="(step, index) in steps" :key="index" :class="{
                            'step-item': true,
                            'activated': (orderStatus > step.statusCode && orderStatus !== 13) || 
                                    (orderStatus === 12 && index === steps.length - 1),
                            'active': (orderStatus === 13 && index === 0) || 
                                    (orderStatus !== 13 && orderStatus >= step.statusCode)
                        }">
                            <div class="icon-done">
                                <i class="fas fa-check icon"></i>
                            </div>
                            <span class="progress-label">{{ $t(step.label) }}</span>
                        </li>
                    </ul>
                    


                    <div class="container" v-else-if="orderStatus == 14">
                        <div class="card d-flex gap-4 p-2 align-items-center" style="flex-direction: row;">
                            <img src="@/assets/images/warning.svg" alt="">
                            <h3 class="main-title md bold mb-0">{{ $t("order.order_canceled") }}</h3>
                        </div>
                    </div>

                    <div class="container" v-else-if="orderStatus == 15">
                        <div class="card d-flex gap-4 px-2 py-3 justify-content-space-between align-items-center"
                            style="flex-direction: row;">
                            <h3 class="main-title md bold mb-0">{{ $t("order.order_finished") }}</h3>
                            <div class="d-flex gap-2">
                                <img src="@/assets/images/paper.svg" @click.prevent="shoOrderDetailsDialog = true" alt="">
                                <button class="btn-rate custom-btn smm" v-if="!orderData.is_rated" @click.prevent="showRating(orderData.id)">
                                {{ $t("Global.rate") }}
                            </button>
                        </div>
                        </div>
                    </div>

                </div>

                <div class="d-flex align-items-center justify-content-center mb-5" v-if="loading">
                    <skeleton shape="circle" size="2rem" class="customer-img" />
                    <skeleton width="300px" height="10px" />
                    <skeleton shape="circle" size="2rem" class="customer-img" />
                </div>

                <div class="container my-5" v-if="!loading">
                    <!-- بيانات الطلب -->
                    <div class="card mb-4">
                        <div class="card-header fw-bold">
                            <p>
                                {{ $t('global.orderdetails') }}
                            </p>
                            <button type="button" v-if="orderStatus == 0"
                                @click.prevent="cancelorderModel = true, orderId = orderData.id"
                                class="btn-control btn-refuce">{{
                                    $t("Global.refuce_order") }}</button>
                            <div class="d-flex gap-3" v-if="orderStatus == 9 || orderStatus == 13">
                                <button type="button" @click.prevent="orderPayingDialog = true"
                                    class="btn-control btn-pay">{{ $t("Global.pay_now") }}</button>
                                <button type="button" @click="handleRefuse" class="btn-control btn-refuce">{{
                                    $t("Global.refuce") }}</button>
                                <button type="button" @click.prevent="cancelorderModel = true, orderId = orderData.id"
                                    class="btn-control btn-refuce ">{{ $t("Global.closeOrder") }}</button>
                            </div>

                        </div>
                        <div class="card-body">
                            <p>{{ $t('order.number') }}: <span class="text-muted">{{ orderData.order_num }}</span></p>
                            <p>{{ $t('order.price_value') }}: <span class="text-muted">{{ orderData?.total_products }} {{ orderData?.currency }}</span></p>
                            <p v-if="hasValue(orderData.notes)">{{ $t('order.details') }}: <span class="text-muted">{{ orderData.notes }}</span></p>
                            <p>{{ $t('order.products_price') }}: <span class="text-muted">{{
                                orderData.price_after_discount || orderData.final_total }} {{
                                        orderData.currency }}</span></p>
                            <p v-if="orderData.deliver_time">{{ $t('order.delivery_time') }}: <span
                                    class="text-muted">{{ orderData.deliver_time }}</span></p>
                            <p>{{ $t('Service.address') }}: <span class="text-muted">{{
                                orderData?.map_desc }}</span></p>
                            <p>{{ $t('order.time') }}: <span class="text-muted">{{ orderData.time }}</span></p>
                            <p>{{ $t('service.date') }}: <span class="text-muted">{{ orderData.created_at ||
                                orderData.date }}</span></p>
                        </div>
                    </div>
                    <!-- ملاحظات -->
                    <div class="card" v-if="hasValue(orderData.notes)">
                        <div class="card-header fw-bold">
                            <p>
                                {{ $t('Products.service_notes') }}
                            </p>
                        </div>
                        <div class="card-body">
                            <p class="text-muted">
                                {{ orderData.notes }}
                            </p>
                        </div>
                    </div>
                    <div class="card mt-4" v-if="hasValue(orderData.cancel_reason)">
                        <div class="card-header fw-bold">
                            <p>
                                {{ $t('Products.cancel_reason') }}
                            </p>
                        </div>
                        <div class="card-body">
                            <p class="text-muted">
                                {{ orderData.cancel_reason }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Order Prompt -->
                <transition name="slide-down-fade">
                    <div v-if="showOrderPrompt" class="order-accepted-prompt">
                        <div class="prompt-content">
                            <span class="prompt-text">{{ $t('order.order_prompt_price') }}</span>
                        </div>
                    </div>
                </transition>
                

                <div class="row" v-if="loading">
                    <div class="col-12 mb-4" v-for="i in 3" :key="i">
                        <skeleton width="100%" height="190px" class="mx-auto" />
                    </div>
                </div>
              <!--  <nuxt-link to="/contact-us" v-if="orderStatus >= 14" class="chat">
                <img src="@/assets/images/chat.svg" alt="">
            </nuxt-link>-->

            </div>
        </div>

        <Dialog v-model:visible="successfullySent" modal class="custum_dialog_width" :draggable="false">
            <div class="text-center">
                <img src="@/assets/images/check-mark.gif" loading="lazy" alt="check-img" class="check-img lg">
                <h3 class="main-title bold mb-4">{{ $t('Global.authorization_sent_to_mobile') }}</h3>
                <button type="button" @click="trackOrder" class="custom-btn mr-auto"> {{ $t('Global.track_your_order')
                    }} </button>
            </div>
        </Dialog>


        <!-- start to rating the service -->
        <Dialog v-model:visible="cancelorderModel" modal class="custum_dialog_width" :draggable="false">
            <form @submit.prevent="cancelOrder">
                <div class="text-center">
                    <h1 class="main-title bold mb-4">{{ $t('Global.reason_couse') }}</h1>


                    <textarea class="main_input main_area mb-4 validInputs" v-model="reason_report"
                        :placeholder="$t('Global.write_reason')"></textarea>

                    <div class="section-btns">
                        <button type="submit" class="custom-btn red-bg sm">
                            {{ $t('Global.sure') }}
                            <span class="spinner-border spinner-border-sm" v-if="loading" role="status"
                                aria-hidden="true"></span>
                        </button>
                        <button type="button" @click="cancelorderModel = false" class="custom-btn btn-pay sm cancel">
                            {{ $t('Global.return') }} </button>
                    </div>
                </div>
            </form>
        </Dialog>

        <!-- start to report the service -->
        <Dialog v-model:visible="reportorderModel" modal class="custum_dialog_width" :draggable="false">
            <form @submit.prevent="reportOrder">
                <div class="text-center">
                    <h1 class="main-title bold mb-4">{{ $t('Global.reason_couse') }}</h1>


                    <textarea class="main_input main_area mb-4 validInputs" v-model="reason_cansel"
                        :placeholder="$t('Global.write_reason')"></textarea>

                    <div class="section-btns">
                        <button type="submit" class="custom-btn btn-refuce sm">
                            {{ $t('Global.sure') }}
                            <span class="spinner-border spinner-border-sm" v-if="loading" role="status"
                                aria-hidden="true"></span>
                        </button>
                        <button type="button" @click="reportorderModel = false" class="custom-btn btn-pay sm cancel">
                            {{ $t('Global.return') }} </button>
                    </div>
                </div>
            </form>
        </Dialog>

        <!-- Payment Dialog -->
        <Dialog v-model:visible="orderPayingDialog" modal class="custum_dialog_width"
            :draggable="false">

            <h1 class="text-center main-title bold mb-4">{{ $t('Global.choose_payment') }}</h1>
            <form>

                <div class="payment-items input-g">

                    <div class="payment-item mb-3" v-for="(pay, i) in paymentItems" :key="pay.id">

                        <input type="radio" name="pay_type" :value="pay.id" v-model="paymentID" :id="`payment${i}`"
                            class="payment-input d-none">
                        <label :for="`payment${i}`" class="payment-label">

                            <div class="right d-flex justify-content-space-between w-100">
                                <div class="content d-flex gap-3">
                                    <div class="circle"></div>
                                    <div class="name">{{ $t(pay.name) }}</div>
                                </div>
                                <img :src="pay.icon" alt="" class="payment-img-icon">
                            </div>
                        </label>

                    </div>

                </div>
                <div class="payment-items input-g d-flex flex-wrap justify-content-space-between" v-if="paymentID == ONLINE_PAY_TYPE">

                    <div class="payment-item w-40" v-for="(pay, i) in orderedBrandTypies" :key="pay.id">

                        <input type="radio" name="pay_type" :value="pay.id" v-model="brand_id" :id="`brand${i}`"
                            class="payment-input d-none">
                        <label :for="`brand${i}`" class="payment-label">

                            <div class="right d-flex justify-content-space-between w-100">
                                <div class="content d-flex gap-3">
                                    <div class="circle"></div>
                                    <div class="name">{{ pay?.name || '' }}</div>
                                </div>
                                <img :src="pay?.image" alt="" class="payment-img-brand">
                            </div>
                        </label>

                    </div>

                </div>

                <div class="text-center">
                    <button type="submit" class="custom-btn sm d-inline-flex with_disabled" @click.prevent="paymentDone"
                        :disabled="!allRadiosChecked">
                        {{ $t('Global.sure') }}
                        <span class="spinner-border spinner-border-sm" v-if="loading" role="status"
                            aria-hidden="true"></span>
                    </button>
                </div>
            </form>


        </Dialog>

        <!-- Service Rating Dialog -->
        <Dialog v-model:visible="serviceRatingDialog" modal class="custum_dialog_width" :draggable="false">
            <form @submit.prevent="orderRatingForm">
                <div class="text-center">
                    <h1 class="main-title bold mb-4">{{ $t('Global.service_rating') }}</h1>
                    <div class="d-flex justify-content-center rate-parent mb-4">
                        <Rating v-model="customerRate" :cancel="false" :dir="'ltr'" />
                    </div>

                    <label class="label text-start">{{ $t('Global.write_evaluation') }}</label>

                    <textarea class="main_input main_area mb-4 validInputs" valid="rate" v-model="comment"
                        :placeholder="$t('Global.write_evaluation_desc')"></textarea>

                    <div class="section-btns">
                        <button type="submit" class="custom-btn sm">
                            {{ $t('Global.send_evaluation') }}
                            <span class="spinner-border spinner-border-sm" v-if="loading" role="status"
                                aria-hidden="true"></span>
                        </button>
                        <button type="button" @click="serviceRatingDialog = false" class="custom-btn sm cancel">
                            {{ $t('Global.not_now') }} </button>
                    </div>
                </div>
            </form>
        </Dialog>

        <!-- start sent Successfully -->
        <Dialog v-model:visible="shoOrderDetailsDialog" modal class="custum_dialog_width" :draggable="false">
            <div class="orderDetailsDialog">
                <NuxtLink :to="invoice" target="_blank">
                    <img src="@/assets/images/Download.svg" class="downloadIcon" alt="download-invoice">
                </NuxtLink>
                <div class="text-center mb-4">
                    <img src="@/assets/images/jotunInvoice.png" alt="">
                </div>

                <!-- Order Details -->
                <div class="row justify-content-space-between gap-4 mb-3 with_mb">

                    <div class="col-md-5">
                        <p class="font-semibold">{{ $t('invoice.invoiceNumber') }}: <span class="font-normal">{{orderData.order_num}}</span>
                        </p>
                    </div>
                    <div class="col-md-5">
                        <p class="font-semibold">{{ $t('invoice.orderNumber') }}: <span class="font-normal">{{orderData.order_num}}</span>
                        </p>
                    </div>
                    <div class="col-md-5">
                        <p class="font-semibold">{{ $t('invoice.orderDate') }}:<span
                                class="font-normal">{{orderData.date}}</span></p>
                    </div>
                    <div class="col-md-5">
                        <p class="font-semibold">{{ $t('invoice.orderTime') }}: <span class="font-normal">{{ orderData.time }}</span>
                        </p>
                    </div>
                    <div class="col-md-5">
                        <p class="font-semibold">{{ $t('order.service_name') }}: <span class="font-normal">{{ orderData?.service }}</span>
                        </p>
                    </div>
                    <div class="col-md-5">
                        <p class="font-semibold">{{ $t('order.service_price') }}: <span class="font-normal">{{ orderData?.price_after_discount }} {{ orderData?.currency }}</span>
                        </p>
                    </div>
                </div>

                <!-- Store Info -->
                <div class="mb-4 row with_mb">
                    <div class="col-md-6">
                        <p class="font-semibold">{{ $t('invoice.storeName') }}: <span class="font-normal">{{  orderData.site_name }}</span></p>
                    </div>
                    <div class="col-md-6">
                        <p class="font-semibold">{{ $t('invoice.commercialRegister') }}: <span
                                class="font-normal">{{orderData.commercial_register}}</span></p>
                    </div>
                </div>

                <!-- Payment Summary -->
                <div class="space-y-3 mt-4">
                    <div class="row justify-content-space-between">
                        <div class="col-md-6">
                            <span>{{ $t('invoice.paymentMethod') }}:</span>
                            <span>{{ orderData?.pay_type_text }}</span>
                        </div>
                        <div class="col-md-6">
                            <span>{{ $t('invoice.totalProducts') }}:</span>
                            <span>{{orderData.total_products}} {{ orderData.currency }}</span>
                        </div>
                        <div class="col-md-6 5555">
                            <span>{{ $t('invoice.discount') }}:</span>
                            <span>{{ orderData.coupon_amount }} {{ orderData.currency }}</span>
                        </div>
                    </div>
                    <div class="flex justify-between font-bold text-lg">
                        <span>{{ $t('invoice.total') }}:</span>
                        <span>{{orderData.final_total}} {{ orderData.currency }}</span>
                    </div>
                </div>
                <img :src="orderData?.qr_code"
                    class="d-block text-center d-flex align-items-center justify-content-center my-5 mx-auto" alt="">
            </div>
        </Dialog>

        <!-- Evaluation Sent Successfully -->
        <Dialog v-model:visible="sent_Successfully" modal class="custum_dialog_width" :draggable="false">
            <div class="text-center">
                <img src="@/assets/images/check.png" alt="check-img" class="check-img">
                <h1 class="main-title bold mb-4">{{ $t('Global.evaluation_sent_successfully') }}</h1>
            </div>
        </Dialog>

        <!-- Dialog maaap -->
        <ClientOnly v-if="rentalOptionCheck">
            <Dialog v-model:visible="place_of_deliveryDialog" modal class="custum_dialog_width" :draggable="false">
                <div class="text-center">
                    <p class="main-title mb-4">{{ $t('Global.place_of_delivery') }}</p>
                    <Googlemap height="300px" apiKey="AIzaSyAboccHIj2gkfRleovrCxpYdePLR6ao1EY" :autocomplete="false"
                        :language="language" class="autocomplete-dropdown" :location="defaultLocation" />
                </div>
            </Dialog>
        </ClientOnly>

    </div>

</template>

<script setup>
import visa from "@/assets/images/visa.png";
import wallety from "@/assets/images/wallety.svg";
import Googlemap from 'vue-google-maps-ui';
import { findBrandById, isInstallmentBrand, ONLINE_PAY_TYPE, resolveBrandPayType } from "@/utils/paymentBrand";

// import plugin
import VOtpInput from "vue3-otp-input";

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
    { labelKey: 'Home.myrequests', to: '/my-orders' },
    { labelKey: 'serviceOrder', to: '/my-orders/service-requests' },
    { labelKey: 'order.details' },
]);

const steps = [
    { statusCode: 9, label: 'Global.newOrder' },
    { statusCode: 10, label: 'Global.approved' },
    { statusCode: 11, label: 'Global.finishedDone' },
    { statusCode: 12, label: 'Global.pendingService' },

]
const shoOrderDetailsDialog = ref(false);

definePageMeta({
    middleware: 'auth',
    name: "fields.order_details",
})

const newInvoice = ref(null);

const productId = ref(null);

const reason_cansel = ref("")
import { useI18n } from 'vue-i18n';
const { t } = useI18n({ useScope: 'global' });

const hasValue = (value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (value === null || value === undefined) return false;
    const normalizedValue = String(value).trim().toLowerCase();
    return normalizedValue !== "" && normalizedValue !== "null" && normalizedValue !== "undefined";
};

const { id } = useRoute().params;
const orderId = ref()
// response
const { response } = responseApi();
const cancelorderModel = ref(false);
// axios
const axios = useApi();

const loading = ref(true);

const place_of_deliveryDialog = ref(false);

const defaultLocation = ref({
    lat: '',
    lng: '',
});


// toast
const { successToast, errorToast } = toastMsg();

// pinia store
const store = useAuthStore();

// token
const { token } = storeToRefs(store);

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
const bindModal = ref('');
const successfullySent = ref(false);
const otpInput = ref(null);
const route = useRoute();
const router = useRouter();
const paymentBrand = ref(null);
const ordertype = ref(null);
const orderStatus = ref(0);
const orderData = ref([]);
const paymentID = ref(4); // online — first option; brand defaults to first reversed (mada)
const rentalOptionCheck = ref(false);
const user_type = useCookie('user_type').value

const showOrderPrompt = ref(false);

// Display order: reverse non-wallet methods, wallet last
const paymentItems = ref([
    {
        id: 4,
        name: 'Global.pay_online',
        icon: visa
    },
    {
        id: 2,
        name: 'Home.portfolio',
        icon: wallety
    },
])
const brandTypies = ref([])
const orderedBrandTypies = computed(() =>
  [...(brandTypies.value || [])].reverse(),
)
const brand_id = ref(null);
// variable for rating
const serviceRatingDialog = ref(false);
const reportorderModel = ref(false);
const sent_Successfully = ref(false);
const customerRate = ref(null);


// ******************* methods *******************

const showPrompt = () => {
    setTimeout(() => {
        showOrderPrompt.value = true;
        setTimeout(() => {
            showOrderPrompt.value = false;
        }, 2000);
    }, 1000);
};
const allRadiosChecked = computed(() => {
    return paymentItems.value.some(pay => pay.id === paymentID.value)
})

const countDownTimer = () => {
    countStatus.value = true;
    if (countDown.value > 0) {
        setTimeout(() => {
            countDown.value -= 1;
            countDownTimer();
        }, 1000);
    } else {
        // Hide the countdown when countDown reaches 0
        countStatus.value = false;
        countDown.value = 60;
    }
};

// validation Function
const validate = () => {
    let allInputs = document.querySelectorAll('.validInputs');
    for (let i = 0; i < allInputs.length; i++) {
        if (allInputs[i].value === '') {
            errors.value.push(t(`validation.${allInputs[i].getAttribute('valid')}`));
        }
    }
};


// payment order

// call api receive-order to send code 
const receiveOrder = () => {
    const fd = new FormData();
    fd.append("order_id", id);
    axios.post("receive-order", fd, config.value).then(res => {
        if (response(res) == "success") {
        }
    }).catch(err => {});
};

const handleRefuse = () => {

    axios.get(`refuse-service-request/${route.params.id}`, config.value).then(res => {

        if (response(res) == "success") {
            successToast(res.data.msg);
            showPrompt();
            orderDetails()
        } else if (res.data.key == "fail") {
            errorToast(res.data.msg)
        }
    }).catch(err => {
        console.log(err, "err")
    });

};
const showPayment = () => {

    axios.get(`payment-brands`, config.value).then(res => {
        if (response(res) == "success") {
            brandTypies.value = res.data.data
            // Default to first brand after reverse (e.g. mada)
            if (
              Number(paymentID.value) === ONLINE_PAY_TYPE &&
              !brand_id.value &&
              Array.isArray(brandTypies.value) &&
              brandTypies.value.length
            ) {
              brand_id.value =
                brandTypies.value[brandTypies.value.length - 1]?.id ?? null;
            }
        }
    }).catch(err => {});
};
const invoice = ref(null)
const orderInvoice = () => {
    axios.get(`service-invoice-download/${route.params.id}`, config.value).then(res => {
        if (response(res) == "success") {
            invoice.value = res.data.data 
        }
    }).catch(err => {});
}

// resend code 
const resendCode = () => {
    const fd = new FormData();
    fd.append("order_id", id);
    axios.post("tm-resend-code", fd, config.value).then(res => {
        if (response(res) == "success") {
            successToast(res.data.msg);
            countStatus.value = true;
            countDownTimer();
        }
    }).catch(err => {});
};

// verify_code receive order
const orderVerifyCode = async () => {
    receiveOrder();
    loading.value = true;
    const fd = new FormData();
    fd.append("code", bindModal.value);

    fd.append("order_id", id);

    await axios.post("confirm-tm", fd, config.value).then(res => {
        if (response(res) == "success") {
            verifyCode.value = false;
            otpInput.value = null;
            successfullySent.value = true;
        } else {
            errorToast(res.data.msg)
        }
        loading.value = false;
    }).catch(err => {});

};
// Rate Order
const orderRatingForm = () => {
    loading.value = true;

    const fd = new FormData();
    fd.append("product_id", productId.value);
    fd.append("rate", customerRate.value);
    fd.append("comment", comment.value);
   
    axios.post(`rate-service/${id}`, fd, config.value).then(res => {
            if (response(res) == "success") {
                successToast(res.data.msg);
                serviceRatingDialog.value = false;
                orderDetails();
            } else {
                errorToast(res.data.msg)
            }
            loading.value = false;
        }).catch(err => {});
};
const showRating = (id) => {
    productId.value = id
    serviceRatingDialog.value = true
};
const trackOrder = () => {
    successfullySent.value = false;
    orderDetails();
}

const rentalOption = () => {
    const formDataString = localStorage.getItem('formData');
    if (formDataString) {
        const formData = JSON.parse(formDataString);
        if (formData.rentalOption == 1) {
            rentalOptionCheck.value = true;
        }
    }
}


// service rating dialog
const serviceRating = () => {
    serviceRatingDialog.value = true;
}
const cancelOrder = (orderData) => {
    axios.post(`cancel-service-request/${orderId.value}`, {
        cancel_reason: reason_report.value
    }, config.value).then(res => {
        if (response(res) == "success") {
            navigateTo('/my-orders');
        } else {
            errorToast(res.data.msg)
        }
    }).catch(err => {});
}
const orderDone = (orderData) => {
    axios.get(`finish-order/${route.params.id}`, config.value).then(res => {
        if (response(res) == "success") {
            successToast(res.data.msg);
            navigateTo('/my-orders/service-requests?status=finished');
        }
    }).catch(err => {});
}
const reason_report = ref('');
const reportOrder = (orderData) => {
    axios.post(`report-order/${orderId.value}`, {
        report: reason_report.value
    }, config.value).then(res => {
        if (response(res) == "success") {
            navigateTo('/my-orders');
        } else {
            errorToast(res.data.msg)
        }
    }).catch(err => {});
}

// get order-details data
const orderDetails = async () => {
    loading.value = true;
    await axios.get(`service-request-details/${route.params.id}`, config.value).then(res => {
        if (response(res) == "success") {
            orderData.value = res.data.data;
            orderStatus.value = res.data.data.status;

        }
        loading.value = false;
    }).catch(err => {});
};

useOrderDetailsAutoRefresh(orderDetails, () => route.params.id);

const paymentDone = () => {
    loading.value = true;
    const selectedBrand = findBrandById(brandTypies.value, brand_id.value);
    const checkoutPayType = resolveBrandPayType(selectedBrand, paymentID.value);
    const fd = new FormData();
    if (Number(checkoutPayType) === ONLINE_PAY_TYPE) {
        fd.append("brand_id", brand_id.value);
    }
    fd.append("pay_type", checkoutPayType);

    axios.post(`pay-service-request/${route.params.id}`, fd, config.value).then(res => {
        if (response(res) == "success") {
            if (Number(checkoutPayType) === ONLINE_PAY_TYPE || isInstallmentBrand(selectedBrand)) {
                const redirectUrl =
                    res.data.data?.url ||
                    res.data.data?.redirect_url ||
                    res.data.data?.payment_url;
                if (redirectUrl) {
                    setTimeout(() => {
                        window.open(redirectUrl, "_blank");
                    }, 1000)
                }
            }
            orderPayingDialog.value = false;
            successToast(res.data.msg);
            orderDetails()
        } else {
            errorToast(res.data.msg)
        }
        loading.value = false;

    }).catch(err => {});

}

onMounted(() => {
    orderDetails()
    rentalOption();
    showPayment();
    orderInvoice();
});



</script>
<style lang="scss">
.steps {
    display: flex;
    flex-wrap: wrap;
    margin: 0 auto 20px;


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
    }

    .step-item {
        flex-grow: 1;
        margin: 0 auto;
        width: fit-content;
        text-align: center;
        display: flex;
        justify-content: center;
        align-items: center;
        transform: translateY(15px);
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
    // padding: 0px 27px 38px 26px;
    flex-direction: column;
    align-items: flex-start;
    gap: 24px;
    border-radius: 8px;
    border: 0.5px solid rgba(0, 0, 0, 0.16);
    background: var(--Color-Style-White, #FCFCFC);
    display: flex;
    text-align: start;

    .card-header {
        padding: 16px 30px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        background-color: transparent;

        p {
            color: var(--Color-Style-Dark, #0F1124);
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
        padding-top: 0;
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
    width: 60px;
    height: 60px;
    background: rgba(34, 28, 77, 0.08);
    color: var(--Color-Style-Dark, #0F1124);
    text-align: center;
    font-family: "Noto Sans Arabic";
    font-size: 16.041px;
    font-style: normal;
    font-weight: 600;
    line-height: normal;
}

.rowCard {
    border-radius: 8px;
    border: 0.5px solid rgba(0, 0, 0, 0.16);
    background: var(--Color-Style-White, #FCFCFC);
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
    font-style: normal;
    font-weight: 700;
    line-height: normal;
    color: var(--Color-Style-White, #FCFCFC);
}

.btn-pay {
    background: var(--Color-Style-Primary, #222D5A) !important;
    color: #fff !important;
}

.btn-refuce {
    background-color: transparent !important;
    border: 1px solid var(--Color-Style-Primary, #FF0002) !important;
    color: #FF0002 !important;
}

.justify-content-space-between {
    justify-content: space-between !important;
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
            padding: 10px 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background-color: #F8F8F8;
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

.payment-item .payment-input:checked+.payment-label {
    background-color: #fff;
    border-color: var(--main);
}

.payment-item .payment-input:checked+.payment-label .circle {
    opacity: 1;
}

.payment-item .payment-input:checked+.payment-label {
    background-color: rgba(224, 148, 65, .2);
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
    color: var(--Color-Style-White, #FCFCFC);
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
    background: var(--Color-Style-Orange, #FFB200);
}

.orderDetailsDialog {
    p {
        color: var(--Color-Style-Dark, #0F1124);
        
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        line-height: normal;

    }

    span {
        color: var(--Color-Style-Dark, #0F1124);
        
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
.chat{
    position: fixed;
    bottom: 20px;
    right: 120px;
}

</style>
