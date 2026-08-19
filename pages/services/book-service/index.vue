<template>
  <div class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <!-- start banner -->
    <div class="service-banner">
      <img
        src="@/assets/images/service-banner.webp"
        loading="lazy"
        alt="sub-banner"
        class="sub-banner-img"
      />
      <h1 class="service-info">{{ $t("Products.askingservice_title") }}</h1>
    </div>

    <form
      @submit.prevent="submitService"
      ref="serviceForm"
      class="service-form"
    >
      <div class="with-auth text-start">
        <div class="layout-form p-0">
          <div class="with_padding">
            <!-- start to first step -->
            <div class="firstStep" :class="{ active: currentStep === 0 }">
              <h1 class="service-step-title">
                {{ $t("ServiceRequest.select_area") }}
              </h1>

              <div class="service-area-search">
                <i class="fas fa-search"></i>
                <input
                  type="search"
                  v-model="serviceAreaSearch"
                  :placeholder="$t('ServiceRequest.search_area')"
                />
              </div>

              <div class="service-area-list">
                <button
                  type="button"
                  class="service-area-card"
                  v-for="area in filteredServiceAreas"
                  :key="area.id"
                  :class="{ active: selectedServiceArea?.id === area.id }"
                  @click="selectServiceArea(area)"
                >
                  <strong>{{ area.displayIndex }} - {{ area.name }}</strong>
                  <span>{{ area.description }}</span>
                  <small v-if="area.mapDescription">
                    <i class="fa-solid fa-location-dot"></i>
                    {{ area.mapDescription }}
                  </small>
                </button>

                <div
                  v-if="!loading && !filteredServiceAreas.length"
                  class="service-area-empty"
                >
                  {{ $t("NoData.no_addresses") }}
                </div>
              </div>

              <div class="service-stepper">
                <div
                  class="stepper-item"
                  v-for="step in serviceSteps"
                  :key="step.id"
                  :class="{
                    active: step.id === currentStep,
                    done: step.id < currentStep,
                  }"
                >
                  <span class="stepper-icon">
                    <i :class="step.icon"></i>
                  </span>
                  <small>{{ step.label }}</small>
                </div>
              </div>
            </div>

            <!-- start to service info step -->
            <div class="serviceInfoStep" :class="{ active: currentStep === 1 }">
              <div class="appointment-step-head">
                <h1 class="service-step-title">
                  {{ $t("ServiceRequest.select_appointment") }}
                </h1>
              </div>

              <div class="appointment-layout">
                <aside class="available-times-panel">
                  <h2>{{ $t("ServiceRequest.available_times") }}</h2>

                  <div
                    class="available-times-list"
                    v-if="visitor_date?.name && serviceTime.length"
                  >
                    <button
                      v-for="time in serviceTime"
                      :key="time.id"
                      type="button"
                      class="available-time"
                      :class="{ active: visitor_time?.id === time.id }"
                      @click="visitor_time = time"
                    >
                      {{ formatAppointmentTime(time.name) }}
                    </button>
                  </div>

                  <div class="available-times-empty" v-else>
                    {{
                      visitor_date?.name
                        ? $t("noTime")
                        : $t("ServiceRequest.choose_day_for_times")
                    }}
                  </div>
                </aside>

                <section
                  class="appointment-calendar-panel appointment-calendar-wide"
                >
                  <flat-pickr
                    v-model="appointmentDate"
                    :config="appointmentCalendarConfig"
                    class="appointment-date-input"
                    name="appointment_date"
                    ref="flatpickr"
                  />
                </section>
              </div>

              <div class="service-stepper appointment-stepper">
                <div
                  class="stepper-item"
                  v-for="step in serviceSteps"
                  :key="step.id"
                  :class="{
                    active: step.id === currentStep,
                    done: step.id < currentStep,
                  }"
                >
                  <span class="stepper-icon">
                    <i :class="step.icon"></i>
                  </span>
                  <small>{{ step.label }}</small>
                </div>
              </div>
            </div>

            <!-- start to confirmation step -->
            <div
              class="thirdStep confirmationStep"
              :class="{ active: currentStep === 2 }"
            >
              <div class="confirmation-head">
                <h1 class="service-step-title">
                  {{ $t("ServiceRequest.confirm_booking") }}
                </h1>
                <span class="confirmation-status-icon">
                  <i class="fa-solid fa-check"></i>
                </span>
                <h2>{{ $t("ServiceRequest.review_booking") }}</h2>
                <p>{{ $t("ServiceRequest.review_booking_desc") }}</p>
              </div>

              <div class="confirmation-list">
                <article class="confirmation-row">
                  <span class="confirmation-row-icon">
                    <i class="fa-solid fa-location-dot"></i>
                  </span>
                  <div class="confirmation-row-content">
                    <span>{{ $t("ServiceRequest.area") }}</span>
                    <strong>{{ selectedServiceArea?.name || "-" }}</strong>
                  </div>
                </article>

                <article class="confirmation-row">
                  <span class="confirmation-row-icon">
                    <i class="fa-regular fa-file-lines"></i>
                  </span>
                  <div class="confirmation-row-content">
                    <span>{{ $t("ServiceRequest.consultation_type") }}</span>
                    <strong>{{
                      service_details?.name ||
                      $t("ServiceRequest.default_consultation")
                    }}</strong>
                    <small v-if="isPerson && service_details?.price"
                      >{{ service_details.price }}
                      {{ $t("ServiceRequest.currency") }}</small
                    >
                    <small v-else-if="!isPerson" class="quotation-price-inline">
                      {{ $t("Products.quotation_price_short") }}
                    </small>
                  </div>
                </article>

                <article class="confirmation-row">
                  <span class="confirmation-row-icon">
                    <i class="fa-regular fa-calendar"></i>
                  </span>
                  <div class="confirmation-row-content">
                    <span>{{ $t("ServiceRequest.date_time") }}</span>
                    <strong
                      >{{ visitor_date?.name || "-" }} -
                      {{
                        formatAppointmentTime(visitor_time?.name) || "-"
                      }}</strong
                    >
                  </div>
                </article>
              </div>

              <section class="service-payment-section" v-if="isPerson">
                <div class="service-payment-title">
                  <span>{{ $t("Global.payment") }}</span>
                  <i class="fa-regular fa-credit-card"></i>
                </div>
                <div class="service-payment-methods">
                  <button
                    v-for="brand in orderedServiceBrands"
                    :key="`brand-${brand.id}`"
                    type="button"
                    class="service-payment-method service-payment-method--brand"
                    :class="{
                      selected:
                        Number(selectedPaymentId) === ONLINE_PAY_TYPE &&
                        String(brand_id) === String(brand.id),
                    }"
                    :aria-label="brand.name"
                    @click="selectServicePaymentBrand(brand.id)"
                  >
                    <span class="service-payment-radio" aria-hidden="true">
                      <span class="service-payment-radio-dot"></span>
                    </span>
                    <span class="service-payment-visual">
                      <img
                        v-if="brand.image"
                        :src="brand.image"
                        :alt="brand.name"
                        class="service-payment-method-img"
                      />
                      <span v-else class="service-payment-method-label">{{
                        brand.name
                      }}</span>
                    </span>
                  </button>
                  <button
                    v-for="method in orderedServicePaymentMethods"
                    :key="method.id"
                    type="button"
                    class="service-payment-method"
                    :class="{
                      selected: Number(selectedPaymentId) === Number(method.id),
                    }"
                    :aria-label="method.label"
                    @click="selectServicePaymentMethod(method.id)"
                  >
                    <span class="service-payment-radio" aria-hidden="true">
                      <span class="service-payment-radio-dot"></span>
                    </span>
                    <span class="service-payment-visual">
                      <img
                        v-if="method.icon"
                        :src="method.icon"
                        :alt="method.label"
                        class="service-payment-method-img"
                      />
                      <i v-else :class="method.iconClass"></i>
                    </span>
                    <span class="service-payment-method-label">{{
                      method.label
                    }}</span>
                  </button>
                </div>

                <div
                  v-if="showServicePaymentPanel"
                  class="service-payment-inline-panel"
                  :class="{
                    'service-payment-inline-panel--embedded':
                      paymentFrameVisible && myFatoorahSession,
                  }"
                >
                  <PaymentMyFatoorahEmbedded
                    v-if="paymentFrameVisible && myFatoorahSession"
                    :key="`${myFatoorahSession.sessionId}-${brand_id}-${selectedServiceEmbeddedOption}`"
                    :session="myFatoorahSession"
                    :language="locale"
                    :brand-panel-type="selectedServiceEmbeddedPanelType"
                    :payment-options="serviceEmbeddedPaymentOptions"
                    compact
                    hide-demo-badge
                    container-id="service-myfatoorah-inline"
                    @success="onMyFatoorahPaymentSuccess"
                    @error="onMyFatoorahPaymentError"
                  >
                    <template #before-container>
                      <div class="service-embedded-methods">
                        <button
                          v-for="method in serviceEmbeddedMethods"
                          :key="method.option"
                          type="button"
                          class="service-embedded-method"
                          :class="{
                            active:
                              selectedServiceEmbeddedOption === method.option,
                          }"
                          @click="selectServiceEmbeddedMethod(method)"
                        >
                          <span class="service-embedded-method-icon">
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
                </div>
              </section>

              <button
                v-if="!(paymentFrameVisible && myFatoorahSession)"
                type="submit"
                class="custom-btn confirmation-submit"
                :disabled="submitLoading"
              >
                {{ $t("ServiceRequest.confirm_booking") }}
                <span class="spinner-border-sm" v-if="submitLoading">
                  <i class="fa-solid fa-spinner fa-spin fz-16"></i>
                </span>
              </button>

              <div class="service-stepper contact-stepper">
                <div
                  class="stepper-item"
                  v-for="step in serviceSteps"
                  :key="step.id"
                  :class="{
                    active: step.id === currentStep,
                    done: step.id < currentStep,
                  }"
                >
                  <span class="stepper-icon">
                    <i :class="step.icon"></i>
                  </span>
                  <small>{{ step.label }}</small>
                </div>
              </div>
            </div>
          </div>

          <div
            class="without_padding form-nav-actions"
            :class="{ 'confirm-nav': currentStep === 2 }"
          >
            <button
              type="button"
              class="custom-btn previous-btn"
              v-if="currentStep > 0"
              @click="currentStep--"
            >
              {{ $t("ServiceRequest.back") }}
            </button>
            <button
              type="submit"
              class="custom-btn edit-btn"
              v-if="currentStep < 2"
              :disabled="submitLoading"
            >
              {{ $t("ServiceRequest.next") }}
              <span class="spinner-border-sm" v-if="submitLoading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </div>
        </div>
      </div>
    </form>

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
          alt="check-img"
          class="check-img"
        />
        <h3 class="main-title md main-cl bold mb-3">
          {{ $t("Service.order_successfully") }}
        </h3>
        <h6 class="desc main-cl fw-400 mb-4">
          {{ $t("Service.order_successfully_3") }}
        </h6>
        <NuxtLink
          :to="'/my-orders/service-requests/' + OrderID"
          class="custom-btn md d-inline-flex"
          >{{ $t("Home.myrequests") }}</NuxtLink
        >
      </div>
    </Dialog>

  </div>
</template>

<script setup>
// flatpicker date import
import flatPickr from "vue-flatpickr-component";
import "flatpickr/dist/flatpickr.css";
import { Arabic } from "flatpickr/dist/l10n/ar";
import { useI18n } from "vue-i18n";
import monthSelectPlugin from "flatpickr/dist/plugins/monthSelect";
import walletIcon from "@/assets/images/wallety.svg";
import { findBrandById, isInstallmentBrand, ONLINE_PAY_TYPE, resolveBrandPayType, resolveBrandPanelType } from "@/utils/paymentBrand";
definePageMeta({
  titleKey: "Titles.Askingservice",
  middleware: "auth",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.request_service", to: "/services" },
  { labelKey: "Titles.Askingservice" },
]);

const { t } = useI18n({ useScope: "global" });
const route = useRoute();
const router = useRouter();
const { openAuthDialog } = useAuthDialog();
const tokenCookie = useCookie("token");

const resolveRequestedServiceId = () => {
  const raw =
    route.query.service_id ?? route.query.serviceId ?? route.query.id;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(value);
  return Number.isFinite(id) && id > 0 ? id : null;
};

// Toast
const { successToast, errorToast } = toastMsg();

// Store
const store = useAuthStore();

const requireAuthForServiceCheckout = (onSuccess) => {
  if (tokenCookie.value || store.token) return true;
  openAuthDialog("login", {
    onSuccess: typeof onSuccess === "function" ? onSuccess : undefined,
  });
  return false;
};

// Google map related
const titleLocation = ref("");
const closeModal_btn = ref(true);
const { lat, lng } = storeToRefs(store);
const location = ref({
  lat: lat.value,
  lng: lng.value,
});
const show_inputs = ref(false);
const visible = ref(false);
const address = ref("");
const currentLocation = ref(false);
const locationForm = ref(null);
const currentStep = ref(0);
const serviceForm = ref(null);
const loading = ref(false);
const submitLoading = ref(false);
const errors = ref([]);
const addresses = ref([]);
const serviceCities = addresses;
const currentAddressPage = ref(1);
const pageAddressLimit = ref();
const totalAddressPage = ref();
const showAddressPaginate = computed(() => {
  return totalAddressPage.value > pageAddressLimit.value;
});
const OrderID = ref("");
const currentPage = ref(1);
const serviceAreaSearch = ref("");
const selectedServiceArea = ref(null);
const appointmentDate = ref("");
const flatpickr = ref(null);
const serviceAreas = computed(() =>
  serviceCities.value.map((city, index) => {
    const cityId = city.city_id ?? city.id;
    return {
      id: cityId,
      city_id: cityId,
      displayIndex: index + 1,
      name: city.name || city.title || city.city_name || "",
      description: [city.city_name, city.description].filter(Boolean).join(" - "),
      mapDescription: city.map_desc || city.map_description || "",
      city,
    };
  }),
);
const filteredServiceAreas = computed(() => {
  const keyword = serviceAreaSearch.value.trim().toLowerCase();

  if (!keyword) return serviceAreas.value;

  return serviceAreas.value.filter((area) =>
    `${area.name} ${area.description} ${area.mapDescription}`
      .toLowerCase()
      .includes(keyword),
  );
});
const contactPhone = computed(() => {
  const countryCode = store.user?.country_code
    ? `+${store.user.country_code}`
    : "";
  return contactForm.phone || `${countryCode}${store.user?.phone || ""}` || "-";
});
const serviceSteps = computed(() => [
  {
    id: 0,
    label: t("ServiceRequest.steps.select_area"),
    icon: "fas fa-location-dot",
  },
  {
    id: 1,
    label: t("ServiceRequest.steps.date_time"),
    icon: "far fa-calendar",
  },
  {
    id: 2,
    label: t("ServiceRequest.steps.confirm_booking"),
    icon: "far fa-check-circle",
  },
]);

const { locale } = useI18n();
const axios = useApi();

// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${useCookie("token").value}`,
      lang: locale.value,
    },
  };
});

// Date picker Date
const calender_date = ref("");
const config_a = {
  plugins: [
    monthSelectPlugin({
      shorthand: false, // Show full month names
      dateFormat: "Y-m",
      altFormat: "F Y",
    }),
  ],
  inline: true,
  locale: process.client
    ? localStorage.getItem("locale") === "en"
      ? "default"
      : Arabic
    : "ar",
  minDate: "today",
  static: true,
  monthSelectorType: "static",
  showMonths: 1,
  prevArrow: "<",
  nextArrow: ">",
  onDayCreate: (dObj, dStr, fp, dayElem) => {
    // Style the current day
    if (
      dayElem.dateObj.getDate() === new Date().getDate() &&
      dayElem.dateObj.getMonth() === new Date().getMonth()
    ) {
      dayElem.classList.add("current-day");
    }
  },
};

// Date picker Date
const visitor_date = ref("");
const config_Date = {
  enableTime: false,
  dateFormat: "Y-m-d",
  disableMobile: true,
  locale: process.client
    ? localStorage.getItem("locale") === "en"
      ? "default"
      : Arabic
    : "ar",
  minDate: new Date(),
};

// Time picker Time
const visitor_time = ref("");
const config_Time = {
  enableTime: true,
  noCalendar: true,
  dateFormat: "H:i",
  disableMobile: true,
  locale: process.client
    ? localStorage.getItem("locale") === "en"
      ? "default"
      : Arabic
    : "ar",
};
const activeAddress = ref(null);

// Dialog
const successfullySent = ref(false);
const orderId = ref(0);
const service_details = ref(null);
const service_notes = ref(null);
const userTypeCookie = useCookie("user_type");
const selectedPaymentId = ref(null); // first reversed brand (e.g. mada)
const brandTypies = ref([]);
const brand_id = ref(null);
const paymentFrameVisible = ref(false);
const paymentFrameUrl = ref("");
const myFatoorahSession = ref(null);
const selectedServiceEmbeddedOption = ref("Card");
const serviceEmbeddedPaymentOptions = computed(() => [
  selectedServiceEmbeddedOption.value,
]);
const serviceEmbeddedMethods = [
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
  normalizeSession: normalizeServiceMyFatoorahSession,
  getRedirectUrl: getServiceMyFatoorahRedirectUrl,
} = useEmbeddedMyFatoorahPayment();
const {
  openPaymentWindow,
  navigatePaymentWindow,
  closePaymentWindow,
  getPaymentRedirectUrl: resolveGatewayPaymentUrl,
} = useGatewayPayment();
const contactForm = reactive({
  name: "",
  email: "",
  phone: "",
  address: "",
  notes: "",
});
const allServices = ref([]);
const serviceDate = ref([]);
const serviceTime = ref([]);
const appointmentTimesByDate = ref({});
const appointmentCalendarMonth = ref("");
const appointmentDatesRequestId = ref(0);
const isPerson = computed(
  () => (userTypeCookie.value || store.user?.user_type) === "person",
);
const servicePaymentMethods = computed(() => [
  {
    id: 2,
    label: t("Home.portfolio"),
    icon: walletIcon,
  },
]);

/** Brands reversed; wallet stays last via method list order below. */
const orderedServiceBrands = computed(() =>
  [...(brandTypies.value || [])].reverse(),
);
const orderedServicePaymentMethods = computed(() => {
  const methods = servicePaymentMethods.value || [];
  const wallet = methods.filter((method) => Number(method.id) === 2);
  const others = methods
    .filter((method) => Number(method.id) !== 2)
    .slice()
    .reverse();
  return [...others, ...wallet];
});
const selectedServicePaymentBrand = computed(() =>
  findBrandById(brandTypies.value, brand_id.value),
);
const selectedBrandPanelType = computed(() =>
  resolveBrandPanelType(selectedServicePaymentBrand.value),
);
const selectedServiceEmbeddedMethod = computed(
  () =>
    serviceEmbeddedMethods.find(
      (method) => method.option === selectedServiceEmbeddedOption.value,
    ) || serviceEmbeddedMethods[0],
);
const selectedServiceEmbeddedPanelType = computed(
  () => selectedServiceEmbeddedMethod.value.panelType,
);
const syncServiceEmbeddedMethodFromBrand = () => {
  const matchingMethod = serviceEmbeddedMethods.find(
    (method) => method.panelType === selectedBrandPanelType.value,
  );
  selectedServiceEmbeddedOption.value = matchingMethod?.option || "Card";
};
const selectServiceEmbeddedMethod = (method) => {
  selectedServiceEmbeddedOption.value = method.option;
};
const showServicePaymentPanel = computed(
  () => paymentFrameVisible.value && myFatoorahSession.value,
);

const showPayment = async () => {
  if (brandTypies.value.length) {
    return;
  }

  try {
    const res = await axios.get("payment-brands", config.value);
    if (res.data?.key === "success") {
      brandTypies.value = Array.isArray(res.data.data) ? res.data.data : [];

      if (selectedPaymentId.value === ONLINE_PAY_TYPE && !brand_id.value) {
        // First item after reverse = last API brand (e.g. mada)
        brand_id.value =
          brandTypies.value[brandTypies.value.length - 1]?.id || null;
        syncServiceEmbeddedMethodFromBrand();
      }
    }
  } catch (_) {}
};

const selectServicePaymentMethod = async (id) => {
  selectedPaymentId.value = id;
  brand_id.value = null;
  paymentFrameUrl.value = "";
  paymentFrameVisible.value = false;
  myFatoorahSession.value = null;
  selectedServiceEmbeddedOption.value = "Card";
};

const selectServicePaymentBrand = (id) => {
  selectedPaymentId.value = ONLINE_PAY_TYPE;
  brand_id.value = id;
  paymentFrameUrl.value = "";
  paymentFrameVisible.value = false;
  myFatoorahSession.value = null;
  syncServiceEmbeddedMethodFromBrand();
};

/** Default selection = first grid item after reverse (e.g. mada). */
const firstServicePaymentItem = computed(() => {
  const brands = orderedServiceBrands.value || [];
  if (brands.length) {
    return { type: "brand", id: brands[0].id };
  }
  const methods = orderedServicePaymentMethods.value || [];
  if (methods.length) {
    return { type: "method", id: methods[0].id };
  }
  return null;
});
let appliedServicePaymentDefaultKey = null;
watch(
  [firstServicePaymentItem, currentStep, () => brandTypies.value.length],
  ([item, step]) => {
    if (!isPerson.value || step !== 2 || !item) return;
    if (!brandTypies.value.length) return;

    const key = `${item.type}-${item.id}`;
    const isFirstSelected =
      item.type === "method"
        ? Number(selectedPaymentId.value) === Number(item.id)
        : Number(selectedPaymentId.value) === ONLINE_PAY_TYPE &&
          String(brand_id.value) === String(item.id);

    if (isFirstSelected) {
      appliedServicePaymentDefaultKey = key;
      return;
    }
    if (appliedServicePaymentDefaultKey === key) return;

    appliedServicePaymentDefaultKey = key;
    if (item.type === "brand") {
      selectServicePaymentBrand(item.id);
    } else {
      selectServicePaymentMethod(item.id);
    }
  },
  { immediate: true },
);
const getServiceOrderIdFromResponse = (payload) =>
  typeof payload === "object"
    ? payload?.id ||
      payload?.order_id ||
      payload?.orderId ||
      payload?.service_request_id ||
      payload?.serviceRequestId ||
      ""
    : payload || "";
const availableAppointmentDates = computed(() =>
  serviceDate.value.map((date) => date.name).filter(Boolean),
);
const appointmentCalendarLocale = computed(() => {
  if (locale.value === "en") {
    return { firstDayOfWeek: 6 };
  }

  return {
    ...Arabic,
    firstDayOfWeek: 6,
  };
});

const appointmentCalendarConfig = computed(() => ({
  inline: true,
  disableMobile: true,
  dateFormat: "Y-m-d",
  minDate: new Date(),
  locale: appointmentCalendarLocale.value,
  enable: [],
  prevArrow: '<i class="fas fa-chevron-right" aria-hidden="true"></i>',
  nextArrow: '<i class="fas fa-chevron-left" aria-hidden="true"></i>',
  monthSelectorType: "dropdown",
  onReady: fetchAppointmentDatesFromCalendar,
  onMonthChange: fetchAppointmentDatesFromCalendar,
  onYearChange: fetchAppointmentDatesFromCalendar,
}));
// ************************ Methods ************************

const ensureDefaultService = () => {
  if (!allServices.value.length) return;

  const requestedId = resolveRequestedServiceId();
  if (requestedId) {
    const match = allServices.value.find(
      (service) => Number(service.id) === requestedId,
    );
    if (match && Number(service_details.value?.id) !== requestedId) {
      service_details.value = match;
    }
    return;
  }

  if (!service_details.value?.id) {
    service_details.value = allServices.value[0];
  }
};

const selectServiceArea = (area) => {
  selectedServiceArea.value = area;
  contactForm.address =
    area.mapDescription || area.description || area.name || "";
};

const normalizeAppointmentDate = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return normalizeAppointmentDate(
      value.date ||
        value.name ||
        value.day ||
        value.available_date ||
        value.service_date,
    );
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  return String(value).split("T")[0].slice(0, 10);
};

const normalizeAppointmentTime = (time) => {
  if (!time) return null;

  if (typeof time === "string") {
    return {
      id: time,
      name: time,
    };
  }

  const timeValue = time.time || time.name || time.value || "";
  if (!timeValue) return null;

  return {
    id: time.id || timeValue,
    name: timeValue,
  };
};

const getPayloadRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.dates)) return payload.dates;
  return [];
};

const normalizeServiceDateRows = (payload) => {
  const rows = getPayloadRows(payload);
  const timesByDate = {};
  const dates = rows
    .map((date, index) => {
      const normalizedDate = normalizeAppointmentDate(date);
      if (!normalizedDate) return null;

      const rawTimes =
        typeof date === "object"
          ? date.times || date.available_times || date.service_times || []
          : [];
      const times = getPayloadRows(rawTimes)
        .map(normalizeAppointmentTime)
        .filter(Boolean);

      if (times.length) {
        timesByDate[normalizedDate] = times;
      }

      return {
        id: typeof date === "object" && date.id ? date.id : index + 1,
        name: normalizedDate,
      };
    })
    .filter(Boolean);

  return { dates, timesByDate };
};

const normalizeServiceTimeRows = (payload) =>
  getPayloadRows(payload).map(normalizeAppointmentTime).filter(Boolean);

const getMonthFromDate = (value = new Date()) => {
  const source = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(source.getTime())) return "";

  return `${source.getFullYear()}-${String(source.getMonth() + 1).padStart(2, "0")}`;
};

const getAppointmentPickerInstance = () => flatpickr.value?.fp || null;

const syncAppointmentCalendarDates = (
  monthValue = appointmentCalendarMonth.value,
) => {
  const instance = getAppointmentPickerInstance();
  if (!instance) return;

  instance.set("enable", availableAppointmentDates.value);
  if (monthValue) {
    instance.jumpToDate(`${monthValue}-01`, false);
  }
};

const fetchAppointmentDatesFromCalendar = (_, __, instance) => {
  if (!instance) return;
  const monthValue = getMonthFromDate(
    new Date(instance.currentYear, instance.currentMonth, 1),
  );
  appointmentCalendarMonth.value = monthValue;
  fetchAppointmentDatesByMonth(monthValue);
};

const fetchAppointmentDatesByMonth = async (
  monthValue = appointmentCalendarMonth.value || getMonthFromDate(),
) => {
  ensureDefaultService();
  if (!service_details.value?.id || !monthValue) return;

  appointmentCalendarMonth.value = monthValue;
  const requestId = appointmentDatesRequestId.value + 1;
  appointmentDatesRequestId.value = requestId;

  const { data } = await submitApiForm(
    `service-dates/${service_details.value.id}?month=${monthValue}`,
    "",
    "needToken",
    "get",
    config.value,
  );

  if (requestId !== appointmentDatesRequestId.value) return;

  if (data.key == "success") {
    const { dates, timesByDate } = normalizeServiceDateRows(data.data);

    serviceDate.value = dates;
    appointmentTimesByDate.value = timesByDate;

    syncAppointmentCalendarDates(monthValue);

    if (
      appointmentDate.value &&
      !availableAppointmentDates.value.includes(appointmentDate.value)
    ) {
      appointmentDate.value = "";
      visitor_date.value = null;
      visitor_time.value = null;
      serviceTime.value = [];
    }
  } else {
    serviceDate.value = [];
    appointmentTimesByDate.value = {};
    syncAppointmentCalendarDates(monthValue);
  }
};

const formatAppointmentTime = (value) => {
  if (!value) return "";

  const normalizedValue = String(value).trim().toLowerCase();
  const match = normalizedValue.match(
    /^(\d{1,2})(?::(\d{1,2}))?(?::\d{1,2})?\s*(am|pm)?$/,
  );
  if (!match) return String(value);

  let hour = Number(match[1]);
  const minute = match[2] || "00";
  const meridiem = match[3];
  const isPm = meridiem ? meridiem === "pm" : hour >= 12;
  const suffix =
    locale.value === "ar" ? (isPm ? "مساءً" : "صباحاً") : isPm ? "pm" : "am";

  if (meridiem === "pm" && hour < 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;
  hour = hour % 12 || 12;

  return `${hour}:${minute.padStart(2, "0")} ${suffix}`;
};

const handleAppointmentDateChange = async (selectedDate) => {
  const normalizedDate = normalizeAppointmentDate(selectedDate);
  if (
    !normalizedDate ||
    !availableAppointmentDates.value.includes(normalizedDate)
  )
    return;

  ensureDefaultService();
  visitor_date.value = {
    id: 1,
    name: normalizedDate,
  };
  calender_date.value = normalizedDate.slice(0, 7);
  visitor_time.value = null;

  if (appointmentTimesByDate.value[normalizedDate]?.length) {
    serviceTime.value = appointmentTimesByDate.value[normalizedDate];
    return;
  }

  await getTimeByDay(normalizedDate);
};

const validate = () => {
  errors.value = [];
  let activeInputs = document.querySelectorAll(
    `.validInputs.activeStep${currentStep.value}`,
  );
  for (let i = 0; i < activeInputs.length; i++) {
    const input = activeInputs[i];
    if (input.value.trim() === "") {
      errors.value.push(t(`validation.${input.name}`));
    } else if (input.value.trim().length < 3) {
      errors.value.push(
        t("validation.min_length", { field: t(`fields.${input.name}`) }),
      );
    }
  }
  if (!calender_date.value) {
    errors.value.push(t("validation.service_date"));
  }
  if (!visitor_date.value) {
    errors.value.push(t("validation.service_time"));
  }
  if (!visitor_time.value) {
    errors.value.push(t("validation.time"));
  }
  return errors.value.length > 0;
};

const fillContactFormFromUser = () => {
  const user = store.user || {};
  if (!contactForm.name && user.name) contactForm.name = user.name;
  if (!contactForm.email && user.email) contactForm.email = user.email;
  if (!contactForm.phone && user.phone) {
    const countryCode = user.country_code
      ? `+${String(user.country_code).replace(/^\+/, "")}`
      : "";
    contactForm.phone = `${countryCode}${user.phone}`;
  }
};

const fetchContactProfile = async () => {
  try {
    const { data } = await submitApiForm(
      "profile",
      "",
      "needToken",
      "get",
      config.value,
    );

    if (data?.key !== "success") {
      fillContactFormFromUser();
      return;
    }

    const profile = data.data || {};
    contactForm.name = profile.name || "";
    contactForm.email = profile.email || "";

    if (profile.phone) {
      const countryCode = profile.country_code
        ? `+${String(profile.country_code).replace(/^\+/, "")}`
        : "";
      contactForm.phone = countryCode
        ? `${countryCode}${profile.phone}`
        : String(profile.phone);
    }
  } catch {
    fillContactFormFromUser();
  }
};
const handleUpdateAddress = (newAddress) => {
  location.value = newAddress;
};

const updateAddress = () => {
  address.value = location.value.address;
  submitLocation();
};
const lastFetchedServiceCitiesId = ref(null);

const getServiceCities = async (serviceId = service_details.value?.id) => {
  const requestedId = resolveRequestedServiceId();
  const id = Number(serviceId || service_details.value?.id || requestedId);
  if (!Number.isFinite(id) || id <= 0) {
    addresses.value = [];
    lastFetchedServiceCitiesId.value = null;
    return;
  }

  // Wait for the route service to resolve — don't fetch cities for a fallback id.
  if (requestedId && id !== requestedId) {
    return;
  }

  if (lastFetchedServiceCitiesId.value === id) {
    return;
  }

  lastFetchedServiceCitiesId.value = id;
  loading.value = true;
  submitLoading.value = true;

  try {
    const response = await axios.get(`service-cities/${id}`, config.value);
    const payload = response.data?.data || {};
    const cityRows = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : [];
    const pagination = payload?.pagination || {};

    addresses.value = cityRows;
    totalAddressPage.value = pagination.total_items || cityRows.length;
    pageAddressLimit.value = pagination.per_page || cityRows.length || 1;
    activeAddress.value = null;

    if (
      selectedServiceArea.value?.city_id &&
      !cityRows.some(
        (city) =>
          (city.city_id ?? city.id) === selectedServiceArea.value.city_id,
      )
    ) {
      selectedServiceArea.value = null;
    }
  } catch (error) {
    console.error("Failed to fetch service cities:", error);
    addresses.value = [];
    lastFetchedServiceCitiesId.value = null;
  } finally {
    submitLoading.value = false;
    loading.value = false;
  }
};

const onAddressPaginate = (e) => {
  loading.value = true;
  currentAddressPage.value = e.page + 1;
  window.scrollTo(0, 0);
};

const getDateByMonth = async (event) => {
  const monthValue = event?.target?.value || event;
  await fetchAppointmentDatesByMonth(monthValue);
};
const getTimeByDay = async (dateName = visitor_date.value?.name) => {
  if (!service_details.value?.id || !dateName) return;

  const { data } = await submitApiForm(
    `service-times/${service_details.value.id}?date=${dateName}`,
    "",
    "needToken",
    "get",
    config.value,
  );

  visitor_time.value = null;
  serviceTime.value =
    data?.key === "success" ? normalizeServiceTimeRows(data.data) : [];
};

const getSelectedCityId = () =>
  selectedServiceArea.value?.city_id || selectedServiceArea.value?.id || "";

const goToServiceOrderDetails = (id = OrderID.value) => {
  if (!id) return;

  router.push(
    withLocalePath(`/my-orders/service-requests/${id}`, locale.value),
  );
};

const onMyFatoorahPaymentError = (message) => {
  errorToast(message || t("validation.general_error"));
};

const onMyFatoorahPaymentSuccess = () => {
  myFatoorahSession.value = null;
  paymentFrameVisible.value = false;
  selectedServiceEmbeddedOption.value = "Card";
  successToast(t("Global.payment_successfully"));
  if (OrderID.value) {
    goToServiceOrderDetails();
  }
};

const submitPersonServicePayment = async () => {
  if (!requireAuthForServiceCheckout(() => submitPersonServicePayment())) {
    return false;
  }

  const cityId = getSelectedCityId();
  if (!cityId) {
    errorToast(t("fields.select_location"));
    return false;
  }
  if (!selectedPaymentId.value) {
    errorToast(t("Products.select_payment_method"));
    return false;
  }
  if (selectedPaymentId.value === ONLINE_PAY_TYPE && !brand_id.value) {
    errorToast(t("Products.select_payment_gateway"));
    return false;
  }

  const checkoutPayType = resolveBrandPayType(
    selectedServicePaymentBrand.value,
    selectedPaymentId.value,
  );
  const isInstallmentPayment = isInstallmentBrand(
    selectedServicePaymentBrand.value,
  );
  const isOnlineCard = Number(checkoutPayType) === ONLINE_PAY_TYPE && !isInstallmentPayment;
  const paymentWindow = isInstallmentPayment ? openPaymentWindow() : null;

  const fd = new FormData();
  fd.append("city_id", cityId);
  fd.append("date", visitor_date.value.name);
  fd.append("service_time_id", visitor_time.value.id);
  fd.append("pay_type", checkoutPayType);
  if (Number(checkoutPayType) === ONLINE_PAY_TYPE) {
    fd.append("brand_id", brand_id.value);
  }

  const { data, error } = await submitApiForm(
    `pay-service/${service_details.value.id}`,
    fd,
    "needToken",
    "post",
    config.value,
  );

  if (error) {
    closePaymentWindow();
    errorToast(error?.data?.msg || error?.msg || t("validation.general_error"));
    return false;
  }

  if (data?.key !== "success") {
    closePaymentWindow();
    errorToast(data?.msg || t("validation.submission_failed"));
    return false;
  }

  successToast(data.msg);
  OrderID.value = getServiceOrderIdFromResponse(data.data);

  if (isInstallmentPayment) {
    const redirectUrl =
      getServiceMyFatoorahRedirectUrl(data.data) ||
      resolveGatewayPaymentUrl(data.data) ||
      resolveGatewayPaymentUrl(data);
    if (redirectUrl) {
      navigatePaymentWindow(redirectUrl, paymentWindow);
      return true;
    }
    closePaymentWindow();
    errorToast(data?.msg || t("validation.general_error"));
    return false;
  }

  if (isOnlineCard) {
    const session = normalizeServiceMyFatoorahSession(data.data, {
      brandId: brand_id.value,
      orderId: OrderID.value,
      fallbackAmount: service_details.value?.price,
    });

    if (session) {
      syncServiceEmbeddedMethodFromBrand();
      myFatoorahSession.value = session;
      if (session.orderId) {
        OrderID.value = session.orderId;
      }
      paymentFrameVisible.value = true;
      return true;
    }

    const redirectUrl = getServiceMyFatoorahRedirectUrl(data.data);
    if (redirectUrl) {
      paymentFrameUrl.value = redirectUrl;
      window.open(redirectUrl, "_blank");
      return true;
    }

    errorToast(data?.msg || t("validation.general_error"));
    return false;
  }

  if (OrderID.value) {
    goToServiceOrderDetails();
    return true;
  }

  successfullySent.value = true;
  resetForm();
  return true;
};

const submitService = async () => {
  if (currentStep.value === 0) {
    if (!selectedServiceArea.value?.id) {
      errorToast(t("ServiceRequest.select_area_required"));
      return;
    }

    ensureDefaultService();
    currentStep.value = 1;
    return;
  }

  if (!service_details.value?.id) {
    errorToast(t("validation.service_details"));
    return;
  }
  if (!calender_date.value) {
    errorToast(t("validation.calender_date"));
    return;
  }
  if (!visitor_date.value?.name) {
    errorToast(t("validation.visitor_date"));
    return;
  }
  if (!visitor_time.value?.id) {
    errorToast(t("validation.visitor_time"));
    return;
  }

  if (currentStep.value === 1) {
    currentStep.value = 2;
    return;
  }

  if (!requireAuthForServiceCheckout(() => submitService())) {
    return;
  }

  try {
    loading.value = true;
    submitLoading.value = true;

    if (isPerson.value) {
      await submitPersonServicePayment();
      return;
    }

    const fd = new FormData();
    // currentStep.value = 0

    const cityId = getSelectedCityId();
    fd.append("calender_date", calender_date.value);
    fd.append("service_id", service_details.value.id);
    fd.append("date", visitor_date.value.name);
    fd.append("service_time_id", visitor_time.value.id);
    fd.append("city_id", cityId);
    fd.append("name", (contactForm.name || store.user?.name || "").trim());
    fd.append("email", (contactForm.email || store.user?.email || "").trim());
    fd.append("phone", String(contactPhone.value || "").trim());
    fd.append(
      "address",
      (contactForm.address || selectedServiceArea.value?.name || "").trim(),
    );

    const notesValue = contactForm.notes?.trim() || service_notes.value?.trim();
    if (notesValue) {
      fd.append("notes", notesValue);
    }

    const { data, error } = await submitApiForm(
      "store-service-request",
      fd,
      "needToken",
      "post",
      config.value,
    );

    if (error) {
      errorToast(error?.msg || t("validation.general_error"));
      console.error("Error submitting form:", error);
      return;
    }

    if (data.key === "success") {
      successToast(data.msg);
      OrderID.value = data.data;
      successfullySent.value = true;
      // navigateTo('/service-requests/pending')
      resetForm();
    } else {
      errorToast(data?.msg || t("validation.submission_failed"));
    }
  } catch (err) {
    console.error("Submission error:", err);
    errorToast(err.message || t("validation.general_error"));
  } finally {
    loading.value = false;
    submitLoading.value = false;
  }
};

const resetForm = () => {
  visitor_time.value = null;
  visitor_date.value = null;
  calender_date.value = null;
  appointmentDate.value = "";
  service_details.value = null;
  service_notes.value = "";
  contactForm.name = "";
  contactForm.email = "";
  contactForm.phone = "";
  contactForm.address = "";
  contactForm.notes = "";
  selectedServiceArea.value = null;
  serviceAreaSearch.value = "";
  selectedPaymentId.value = null;
  appliedServicePaymentDefaultKey = null;
  brand_id.value = null;
  paymentFrameUrl.value = "";
  paymentFrameVisible.value = false;
  myFatoorahSession.value = null;
  selectedServiceEmbeddedOption.value = "Card";
  currentStep.value = 0;
};
const getAllService = async () => {
  const { data, error } = await submitApiForm(
    "services",
    "",
    "needToken",
    "get",
    config.value,
  );
  if (data.key == "success") {
    allServices.value = Array.isArray(data.data?.data)
      ? data.data.data
      : Array.isArray(data.data)
        ? data.data
        : [];
  }
};
const getAllServiceDate = async () => {
  const { data, error } = await submitApiForm(
    "services",
    "",
    "needToken",
    "get",
    config.value,
  );
  if (data.key == "success") {
    allServices.value = Array.isArray(data.data?.data)
      ? data.data.data
      : Array.isArray(data.data)
        ? data.data
        : [];
  }
};
// submitLocation Function
const submitLocation = async () => {
  if (!titleLocation.value) {
    errorToast(t("Service.enter_address"));
    return;
  } else if (titleLocation.value.length < 3) {
    errorToast(
      t("validation.min_length", { field: t("Service.title_location") }),
    );
    return;
  }

  const fd = new FormData();
  fd.append("location_title", titleLocation.value);
  fd.append("address_details", address.value);
  fd.append("lat", location.value.lat);
  fd.append("lng", location.value.lng);
  const { data, error } = await submitApiForm(
    "addLocation",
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
    successToast(data.message);
    orderId.value = data.id;
    successfullySent.value = true;
  } else {
    errorToast(data?.msg);
  }
};

// ************************ Mounted ************************
const changeAddress = async (address) => {
  activeAddress.value = address;

  if (address.is_active) {
    return;
  }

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
    getServiceCities();
  } else {
    errorToast(data?.msg);
  }
};
watch(currentStep, () => {
  if (currentStep.value === 1) {
    ensureDefaultService();
    fetchAppointmentDatesByMonth(
      appointmentCalendarMonth.value ||
        getMonthFromDate(appointmentDate.value || new Date()),
    );
  }

  if (currentStep.value === 2 && isPerson.value) {
    showPayment();
  }
});
watch(appointmentDate, (selectedDate) => {
  handleAppointmentDateChange(selectedDate);
});
watch(allServices, () => {
  ensureDefaultService();
  if (currentStep.value === 1) {
    fetchAppointmentDatesByMonth(
      appointmentCalendarMonth.value ||
        getMonthFromDate(appointmentDate.value || new Date()),
    );
  }
});
watch(
  () => service_details.value?.id,
  (serviceId) => {
    if (serviceId) getServiceCities(serviceId);
  },
);
watch(
  () => resolveRequestedServiceId(),
  (requestedId, previousId) => {
    if (requestedId === previousId) return;
    lastFetchedServiceCitiesId.value = null;
    selectedServiceArea.value = null;
    ensureDefaultService();
    if (service_details.value?.id) {
      getServiceCities(service_details.value.id);
    }
  },
);
onMounted(async () => {
  fetchContactProfile();
  await getAllService();
  ensureDefaultService();
});
</script>

<style lang="scss" scoped>
.service-form {
  margin-top: -100px;
  z-index: 222;
  position: relative;
  width: min(100% - 32px, 940px);
  max-width: 100%;
  margin-left: auto;
  margin-right: auto;
}

.service-form .custom-width.with-auth {
  max-width: min(100% - 48px, 1116px);
}

.accordion-collapse {
  background-color: #fff;
}

.with_padding {
  position: relative;
  padding: clamp(28px, 4vw, 45px) clamp(18px, 3.2vw, 36px) 36px;
}

.without_padding {
  padding: 0;
}

.service-banner {
  position: relative;
  border-radius: 24px;
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #0000006b;
    z-index: 0;
  }

  .sub-banner-img {
    width: 100%;
    height: 353px;
    object-fit: cover;
  }

  .service-info {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: #fff;
    text-align: center;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.5;
    margin-bottom: 0;
  }
}

.select_date {
  opacity: 0;
  height: 0;
  width: 0;
  padding: 0;
}

.custom-btn {
  &.edit-btn {
    border-top-right-radius: 0;
    border-top-left-radius: 0;
    border-bottom-right-radius: 16px;
    border-bottom-left-radius: 16px;
  }

  &.back {
    min-width: 70px;
  }
}

.service-step-title {
  margin: 0 0 28px;
  color: #202638;
  font-size: 28px;
  font-weight: 900;
  text-align: start;
}

.service-area-search {
  min-height: 52px;
  margin-bottom: 18px;
  padding: 0 18px;
  border: 1px solid #dfe5ef;
  border-radius: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 12px;

  i {
    color: #9aa7b8;
    font-size: 16px;
  }

  input {
    width: 100%;
    border: 0;
    outline: 0;
    color: #202638;
    background: transparent;
    font-size: 14px;
    text-align: end;

    &::placeholder {
      color: #9aa7b8;
    }
  }
}

.service-area-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.service-area-empty {
  padding: 28px 16px;
  border: 1px dashed #d1d5db;
  border-radius: 8px;
  color: #6b7280;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
}

.service-area-card {
  width: 100%;
  min-height: 94px;
  padding: 18px 22px;
  border: 1px solid #e3e6ec;
  border-radius: 8px;
  background: #f8f7f3;
  color: #202638;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 8px;
  text-align: start;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;

  strong {
    font-size: 15px;
    font-weight: 900;
    line-height: 1.5;
  }

  span {
    color: #7a8495;
    font-size: 13px;
    line-height: 1.8;
  }

  small {
    color: #8d98aa;
    display: flex;
    align-items: flex-start;
    gap: 6px;
    font-size: 12px;
    line-height: 1.7;
  }

  small i {
    margin-top: 4px;
    color: #222d5a;
    font-size: 11px;
  }

  &.active,
  &:hover {
    border-color: #26345e;
    background: #fbfcff;
    box-shadow: 0 8px 20px rgba(38, 52, 94, 0.08);
  }
}

.service-stepper {
  margin: 42px auto 8px;
  max-width: 640px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0;
  direction: rtl;
}

.stepper-item {
  position: relative;
  color: #a4adbb;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;

  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 20px;
    inset-inline-start: calc(50% + 24px);
    width: calc(100% - 48px);
    height: 2px;
    background: #dfe5ef;
    z-index: 0;
  }

  &.active {
    color: #26345e;

    .stepper-icon {
      background: #26345e;
      border-color: #26345e;
      color: #fff;
    }
  }

  &.done {
    color: #7a8495;

    .stepper-icon {
      background: #eef2f7;
      color: #7a8495;
    }

    &:not(:last-child)::after {
      background: #3f5069;
    }
  }

  small {
    font-size: 12px;
    font-weight: 800;
  }
}

.stepper-icon {
  position: relative;
  z-index: 1;
  width: 40px;
  height: 40px;
  border: 1px solid #dfe5ef;
  border-radius: 50%;
  background: #f6f7fa;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.appointment-step-head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 28px;
}

.appointment-layout {
  display: grid;
  grid-template-columns: minmax(220px, 300px) minmax(360px, 1fr);
  gap: clamp(20px, 3vw, 32px);
  align-items: start;
  direction: ltr;
}

.available-times-panel,
.appointment-calendar-panel {
  direction: rtl;
}

.available-times-panel {
  h2 {
    margin: 0 0 22px;
    color: #202638;
    font-size: 20px;
    font-weight: 900;
    text-align: center;
  }
}

.available-times-list {
  max-height: 390px;
  padding-inline-end: 4px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
}

.available-time {
  width: 100%;
  min-height: 52px;
  border: 1px solid #dfe5ef;
  border-radius: 8px;
  background: #f8f7f3;
  color: #26345e;
  font-size: 15px;
  font-weight: 700;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;

  &.active,
  &:hover {
    border-color: #26345e;
    background: #26345e;
    color: #fff;
  }
}

.available-times-empty {
  min-height: 120px;
  padding: 24px;
  border: 1px dashed #dfe5ef;
  border-radius: 8px;
  color: #7a8495;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.appointment-calendar-panel {
  padding-top: 0;

  :deep(.flatpickr-input) {
    display: none;
  }

  :deep(.flatpickr-calendar) {
    width: 100%;
    border: 1px solid #dfe5ef;
    border-radius: 8px;
    box-shadow: none;
    background: #fff;
  }

  :deep(.flatpickr-innerContainer),
  :deep(.flatpickr-rContainer),
  :deep(.flatpickr-days),
  :deep(.dayContainer) {
    width: 100%;
    min-width: 100%;
    max-width: 100%;
  }

  :deep(.flatpickr-months) {
    padding: 0 28px;
  }

  :deep(.flatpickr-current-month) {
    display: flex;
    flex-direction: row-reverse;
    justify-content: center;
    gap: 10px;
  }

  :deep(.flatpickr-current-month .flatpickr-monthDropdown-months),
  :deep(.flatpickr-current-month input.cur-year) {
    min-height: 32px;
    border: 1px solid #dfe5ef;
    border-radius: 4px;
    background: #f1f3f6;
    color: #26345e;
    font-size: 13px;
    font-weight: 600;
  }

  :deep(.flatpickr-weekday) {
    color: #a4adbb;
    font-weight: 700;
  }

  :deep(.flatpickr-day) {
    flex-basis: calc(100% / 7);
    max-width: calc(100% / 7);
    height: 42px;
    line-height: 42px;
    border-radius: 5px;
    color: #26345e;
  }

  :deep(.flatpickr-day.flatpickr-disabled),
  :deep(.flatpickr-day.prevMonthDay),
  :deep(.flatpickr-day.nextMonthDay) {
    color: #c3cad6;
    cursor: not-allowed;
  }

  :deep(.flatpickr-day.selected),
  :deep(.flatpickr-day:hover) {
    border-color: #26345e;
    background: #fff;
    color: #26345e;
    box-shadow: inset 0 0 0 1px #26345e;
  }
}

.appointment-calendar-wide {
  :deep(.flatpickr-calendar) {
    width: 100%;
    overflow: visible;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }

  :deep(.flatpickr-months) {
    min-height: 42px;
    padding: 0;
    margin-bottom: 18px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    direction: ltr;
  }

  :deep(.flatpickr-month) {
    order: 1;
    height: 36px;
    flex: 0 0 auto;
    width: auto;
    overflow: visible;
  }

  :deep(.flatpickr-prev-month),
  :deep(.flatpickr-next-month) {
    position: static;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: #3f5069;
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    line-height: 1;
    transition: 0.2s ease;
  }

  :deep(.flatpickr-prev-month) {
    order: 2;
    margin-inline-start: auto;
  }

  :deep(.flatpickr-next-month) {
    order: 3;
  }

  :deep(.flatpickr-prev-month:hover),
  :deep(.flatpickr-next-month:hover) {
    color: #222d5a;
    background: #f4f6fa;
  }

  :deep(.flatpickr-prev-month svg),
  :deep(.flatpickr-next-month svg) {
    display: none;
  }

  :deep(.flatpickr-current-month) {
    position: static;
    width: min(100%, 270px);
    height: 36px;
    padding: 0;
    left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    flex-direction: row;
    gap: 10px;
    direction: ltr;
    transform: none;
  }

  :deep(.flatpickr-current-month .numInputWrapper) {
    width: 118px;
    order: 1;
  }

  :deep(.flatpickr-current-month .flatpickr-monthDropdown-months) {
    order: 2;
    width: 142px;
  }

  :deep(.flatpickr-current-month input.cur-year),
  :deep(.flatpickr-current-month .flatpickr-monthDropdown-months) {
    width: 100%;
    height: 36px;
    min-height: 36px;
    padding: 0 14px;
    border: 1px solid #e0e5ee;
    border-radius: 4px;
    background: #f1f3f6;
    color: #202638;
    font-size: 14px;
    font-weight: 500;
    text-align: center;
  }

  :deep(.flatpickr-current-month .numInputWrapper span) {
    display: none;
  }

  :deep(.flatpickr-innerContainer),
  :deep(.flatpickr-rContainer) {
    width: 100%;
    min-width: 100%;
    max-width: 100%;
  }

  :deep(.flatpickr-rContainer) {
    padding: 22px 22px 18px;
    border: 1px solid #dfe5ef;
    border-radius: 8px;
    background: #fff;
  }

  :deep(.flatpickr-weekdays) {
    height: 34px;
    margin-bottom: 8px;
    direction: rtl;
  }

  :deep(.flatpickr-weekdaycontainer) {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    width: 100%;
  }

  :deep(.flatpickr-weekday) {
    width: auto;
    max-width: none;
    color: #a4adbb;
    font-size: 13px;
    font-weight: 700;
  }

  :deep(.dayContainer) {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    row-gap: 12px;
    min-height: 246px;
    padding-top: 4px;
    direction: rtl;
  }

  :deep(.flatpickr-day) {
    width: 100%;
    max-width: none;
    height: 38px;
    line-height: 38px;
    margin: 0;
    border-radius: 4px;
    justify-self: stretch;
  }

  :deep(.flatpickr-day.selected),
  :deep(.flatpickr-day:hover) {
    border-color: #3f5069;
    background: #fff;
    color: #202638;
    box-shadow: inset 0 0 0 1px #3f5069;
  }
}

.appointment-stepper {
  margin-top: 64px;
}

.contact-step-head {
  margin-bottom: 28px;
  text-align: end;

  .service-step-title {
    margin-bottom: 8px;
  }

  p {
    margin: 0;
    color: #7a8495;
    font-size: 14px;
    line-height: 1.8;
  }
}

.contact-form-head {
  margin-bottom: 34px;

  .service-step-title {
    color: #202638;
    font-size: clamp(28px, 3vw, 36px);
    font-weight: 900;
    line-height: 1.25;
  }
}

.contact-form-panel {
  width: 100%;
}

.contact-form-grid {
  display: grid;
  gap: 24px;
}

.contact-field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: #202638;
  font-size: 16px;
  font-weight: 600;
  text-align: right;

  input,
  textarea {
    width: 100%;
    border: 1px solid #dfe5ef;
    border-radius: 8px;
    background: #fff;
    color: #202638;
    font-size: 15px;
    line-height: 1.5;
    outline: none;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;

    &:focus {
      border-color: #222d5a;
      box-shadow: 0 0 0 3px rgba(6, 23, 148, 0.08);
    }
  }

  input {
    min-height: 58px;
    padding: 0 18px;
  }

  textarea {
    min-height: 132px;
    padding: 16px 18px;
    resize: vertical;
  }

  small {
    margin-top: -6px;
    color: #8a94a6;
    font-size: 13px;
    font-weight: 500;
    text-align: left;
  }
}

.contact-field-notes {
  gap: 10px;
}

.contact-layout {
  display: grid;
  grid-template-columns: minmax(260px, 320px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  direction: ltr;
}

.contact-summary-card,
.contact-address-panel {
  direction: rtl;
}

.contact-summary-card {
  padding: 22px;
  border: 1px solid #dfe5ef;
  border-radius: 10px;
  background: #f8fbff;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.summary-label {
  color: #222d5a;
  font-size: 15px;
  font-weight: 900;
}

.summary-row {
  display: flex;
  align-items: center;
  gap: 12px;

  i {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #eef3ff;
    color: #222d5a;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  div {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  small {
    color: #9aa7b8;
    font-size: 12px;
    font-weight: 700;
  }

  strong {
    color: #202638;
    font-size: 14px;
    font-weight: 900;
    overflow-wrap: anywhere;
  }
}

.contact-address-panel {
  min-width: 0;
}

.address-panel-title {
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  h2 {
    margin: 0;
    color: #202638;
    font-size: 20px;
    font-weight: 900;
  }
}

.add-address-link {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid #222d5a;
  border-radius: 8px;
  color: #222d5a;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 800;

  &:hover {
    background: #222d5a;
    color: #fff;
  }
}

.address-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.address-option {
  min-height: 132px;
  padding: 18px;
  border: 1px solid #dfe5ef;
  border-radius: 10px;
  background: #fff;
  color: #202638;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 14px;
  align-items: start;
  text-align: end;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;

  &.active,
  &:hover {
    border-color: #222d5a;
    background: #f4f9ff;
    box-shadow: 0 10px 24px rgba(6, 23, 148, 0.08);

    .address-check {
      opacity: 1;
      transform: scale(1);
    }
  }
}

.address-pin {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #f3f0ff;
  color: #221c4d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.address-content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  strong {
    color: #202638;
    font-size: 16px;
    font-weight: 900;
  }

  small,
  em {
    color: #7a8495;
    font-size: 13px;
    font-style: normal;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
}

.address-check {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #222d5a;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(0.75);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.empty-addresses {
  min-height: 190px;
  padding: 28px;
  border: 1px dashed #dfe5ef;
  border-radius: 10px;
  color: #7a8495;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;

  i {
    color: #222d5a;
    font-size: 26px;
  }

  strong {
    color: #202638;
    font-size: 16px;
  }
}

.contact-stepper {
  margin-top: 52px;
}

.confirmationStep.active {
  min-height: 600px;
}

.confirmation-head {
  margin-bottom: 30px;
  text-align: end;

  .service-step-title {
    margin-bottom: 58px;
  }

  h2,
  p {
    text-align: center;
  }

  h2 {
    margin: 14px 0 8px;
    color: #202638;
    font-size: 22px;
    font-weight: 900;
  }

  p {
    margin: 0;
    color: #7a8495;
    font-size: 14px;
  }
}

.confirmation-status-icon {
  width: 58px;
  height: 58px;
  margin: 0 auto;
  border-radius: 50%;
  background: #f4f6fa;
  color: #3f5069;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.confirmation-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  direction: rtl;
}

.confirmation-row {
  min-height: 66px;
  padding: 14px 16px;
  border-radius: 8px;
  background: #f8f6f1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.confirmation-row.large {
  min-height: 104px;
}

.confirmation-row-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  color: #3f5069;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  font-size: 16px;
}

.confirmation-row-content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: start;

  span {
    color: #b0b8c6;
    font-size: 13px;
    font-weight: 700;
  }

  strong {
    color: #202638;
    font-size: 15px;
    font-weight: 900;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  small {
    color: #7a8495;
    font-size: 13px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  .quotation-price-inline {
    width: fit-content;
    padding: 4px 8px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #26345e;
    font-weight: 700;
  }
}

.confirmation-submit {
  width: 100%;
  min-height: 44px;
  margin-top: 16px;
  border-radius: 8px;
  background: #222d5a;
  color: #fff;
  font-size: 15px;
  font-weight: 800;

  &:hover {
    background: #222d5a;
    color: #fff;
  }
}

.service-payment-section {
  padding: 16px;
  margin-top: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}

.service-payment-title {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-bottom: 14px;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}

.service-payment-title i {
  color: #4b5563;
  font-size: 16px;
}

.service-payment-methods {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(116px, 1fr));
  gap: 10px;
}

.service-payment-method {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 72px;
  padding: 12px 10px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
  color: #111827;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.service-payment-method.selected {
  border: 2px solid #111827;
  background: #fff;
  color: #111827;
  box-shadow: 0 0 0 1px #111827 inset;
}

.service-payment-radio {
  position: absolute;
  top: 8px;
  inset-inline-end: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1.5px solid #d1d5db;
  border-radius: 50%;
  background: #fff;
}

.service-payment-method.selected .service-payment-radio {
  border-color: #111827;
}

.service-payment-radio-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: transparent;
  transition: background 0.2s ease;
}

.service-payment-method.selected .service-payment-radio-dot {
  background: #111827;
}

.service-payment-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 28px;
  padding-inline: 4px;
}

.service-payment-method-label {
  max-width: 100%;
  color: #111827;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.service-payment-method-img {
  width: auto;
  max-width: 72px;
  max-height: 24px;
  object-fit: contain;
}

.service-payment-inline-panel {
  min-height: 112px;
  margin-top: 14px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
}

.service-payment-inline-panel--embedded {
  padding: 0;
  background: #fff;
  overflow: hidden;
}

.service-embedded-methods {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.service-embedded-method {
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

.service-embedded-method.active {
  border-color: #111;
  background: #111;
  color: #fff;
  box-shadow: 0 12px 26px rgba(17, 24, 39, 0.16);
}

.service-embedded-method-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0;
}

@media (max-width: 992px) {
  .service-payment-methods {
    grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
  }
}

@media (max-width: 640px) {
  .service-payment-methods {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .service-embedded-methods {
    grid-template-columns: 1fr;
  }
}

.form-nav-actions {
  padding: 26px 24px;
  border-top: 1px solid #eef1f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  .edit-btn {
    order: 1;
    width: auto;
    min-width: 90px;
    padding-inline: 28px;
    border-radius: 8px;
    margin-right: auto;
  }

  .previous-btn {
    /* order: 2; */
    min-width: 100px;
    width: auto;
    border: 1px solid #d3dae6;
    border-radius: 8px;
    background: #fff;
    color: #202638;

    &:hover {
      border-color: #26345e;
      background: #f6f8fc;
      color: #26345e;
    }
  }
}

.form-nav-actions.confirm-nav {
  justify-content: flex-end;
}

/* Only the active step should affect page height.
   Inactive absolute steps were still overflowing and creating white space under the footer. */
.firstStep,
.serviceInfoStep,
.secondStep,
.thirdStep {
  opacity: 0;
  filter: blur(5px);
  pointer-events: none;
  transition:
    opacity 0.35s ease,
    filter 0.35s ease;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  visibility: hidden;
  height: 0;
  max-height: 0;
  overflow: hidden;
  min-height: 0 !important;

  &.active {
    opacity: 1;
    filter: blur(0);
    pointer-events: all;
    position: relative;
    visibility: visible;
    height: auto;
    max-height: none;
    overflow: visible;
  }
}

@media (max-width: 1199px) {
  .service-form {
    margin-top: -80px;
    width: min(100% - 28px, 820px);
  }

  .with_padding {
    padding: 40px 24px;
  }

  .appointment-step-head {
    justify-content: center;
    margin-bottom: 24px;
  }

  .appointment-layout {
    grid-template-columns: 1fr;
    gap: 28px;
    direction: rtl;
  }

  .appointment-calendar-panel {
    order: 1;
    padding-top: 0;
  }

  .available-times-panel {
    order: 2;
  }

  .available-times-list {
    max-height: none;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding-inline-end: 0;
  }

  .appointment-calendar-panel :deep(.flatpickr-calendar) {
    margin-inline: auto;
  }

  .service-stepper {
    max-width: 560px;
  }
}

@media (max-width: 991px) {
  .service-form {
    width: min(100% - 24px, 760px);
  }
}

@media (max-width: 767px) {
  .service-form {
    width: 100%;
    margin-top: -64px;
  }

  .with_padding {
    padding: 28px 14px 30px;
  }

  .service-step-title {
    font-size: 24px;
  }

  .service-area-card {
    min-height: 78px;
    padding: 15px;
  }

  .appointment-layout {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .appointment-calendar-panel {
    padding-top: 0;
  }

  .appointment-calendar-wide {
    :deep(.flatpickr-months) {
      justify-content: center;
      gap: 8px;
    }

    :deep(.flatpickr-month) {
      order: 1;
      width: 100%;
      height: auto;
    }

    :deep(.flatpickr-current-month) {
      width: 100%;
      justify-content: center;
      flex-wrap: wrap;
      height: auto;
    }

    :deep(.flatpickr-current-month .numInputWrapper),
    :deep(.flatpickr-current-month .flatpickr-monthDropdown-months) {
      width: min(100%, 144px);
    }

    :deep(.flatpickr-prev-month) {
      order: 2;
      margin-inline-start: 0;
    }

    :deep(.flatpickr-next-month) {
      order: 3;
    }

    :deep(.flatpickr-rContainer) {
      padding: 16px 10px 14px;
    }

    :deep(.flatpickr-weekday) {
      font-size: 11px;
    }

    :deep(.dayContainer) {
      row-gap: 8px;
      min-height: 226px;
    }

    :deep(.flatpickr-day) {
      height: 34px;
      line-height: 34px;
      font-size: 12px;
    }
  }

  .available-times-list {
    grid-template-columns: 1fr;
  }

  .contact-layout {
    grid-template-columns: 1fr;
  }

  .address-panel-title {
    align-items: stretch;
    flex-direction: column;
  }

  .add-address-link {
    justify-content: center;
  }

  .address-list {
    grid-template-columns: 1fr;
  }

  .address-option {
    min-height: 118px;
    padding: 16px;
  }

  .confirmation-head {
    .service-step-title {
      margin-bottom: 36px;
    }
  }

  .confirmation-row {
    align-items: flex-start;
  }

  .form-nav-actions {
    padding: 20px 16px;
  }

  .stepper-item {
    small {
      font-size: 10px;
    }
  }
}
</style>

<style lang="scss">
.custom-date {
  margin-bottom: 50px;

  .flatpickr-innerContainer,
  .flatpickr-calendar,
  .flatpickr-rContainer,
  .flatpickr-days,
  .dayContainer {
    width: 100%;
    min-width: 100%;
    max-width: 100%;
    box-shadow: none;
  }

  .flatpickr-months .flatpickr-month {
    margin-bottom: 20px;
  }

  .dayContainer {
    gap: 0 10px;
    padding: 0 10px;
  }
}

.flatpickr-day.today {
  border-color: var(--main);
}

.flatpickr-day.selected {
  background-color: var(--main);
  color: #fff;
}

.flatpickr-day:hover {
  background-color: var(--main);
  border-color: var(--main);
  color: #fff;
}

.header-title {
  padding: 18.5px 16px;
  background-color: #222d5a0a;
  border-radius: 6px;
  color: #505050;
}
.flatpickr-wrapper {
  width: 100%;
}
.flatpickr-monthSelect-months {
  display: flex;
  justify-content: space-between;
  direction: rtl;
  flex-wrap: wrap;
  gap: 10px;
}
.flatpickr-monthSelect-month {
  width: 25%;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 5px !important;
  padding: 5px 10px !important;
}

.flatpickr-next-month,
.flatpickr-prev-month {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  &:hover {
    color: inherit !important;
  }
}
</style>
