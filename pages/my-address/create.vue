<template>
  <div class="container address-create-page">
    <GlobalBreadcrumb :items="breadcrumbItems" />
    <div class="custom-width text-start address-filed">
      <div class="layout-form">
        <div class="with_padding">
          <div class="address-create-header">
            <NuxtLink
              to="/my-address"
              class="address-create-close"
              aria-label="close"
            >
              <i class="fa-solid fa-xmark"></i>
            </NuxtLink>
            <h1 class="main-title text-center md fw-700 mb-0">
              {{ $t("Service.new_address") }}
            </h1>
          </div>

          <form ref="locationForm">
            <!-- google map -->

            <div class="address-map-shell">
              <GlobalGoogleMap
                v-model:visible="visible"
                @closeModal="updateAddress"
                @updateAddress="handleUpdateAddress"
                @handleClose="handleClose"
                :show_inputs="show_inputs"
                :lat="location.lat"
                :lng="location.lng"
                :current_location="currentLocation"
                :current_location_button="true"
                :title="$t('Global.current_location')"
                :showAsDialog="false"
                :submit_location="true"
              />
            </div>

            <div class="form-group address-name-field">
              <label class="label">
                {{ $t("Service.title_location") }}
              </label>
              <div class="main_input">
                <input
                  type="text"
                  v-model="titleLocation"
                  class="custum-input-icon"
                  name="name"
                  :placeholder="$t('Service.enter_address')"
                />
              </div>
            </div>

            <div class="form-group address-description-field">
              <label class="label"> وصف البيت <span>(اختياري)</span> </label>
              <div class="main_input">
                <input
                  type="text"
                  v-model="houseDescription"
                  class="custum-input-icon"
                  name="address"
                  placeholder="وصف البيت"
                />
              </div>
            </div>

            <div class="d-flex align-items-center mt-4 g-3">
              <h4 class="main-title normal mb-0 mr-3">
                {{ $t("Global.default_address") }}
              </h4>
              <label class="switch">
                <input type="checkbox" v-model="isDefault" />
                <div class="switch-slider round"></div>
              </label>
            </div>

            <button
              type="submit"
              @click.prevent="submitLocation"
              class="custom-btn w-100 mt-4"
            >
              {{ $t("Global.save_address") }}
              <span class="spinner-border-sm" v-if="loading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  name: "Service.add_location",
  middleware: "auth",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "MyAcount.my_addresses", to: "/my-address" },
  { labelKey: "Service.new_address" },
]);

import { useI18n } from "vue-i18n";

// ******************* Data *********************

// i18n
const { t } = useI18n({ useScope: "global" });

// Toast
const { successToast, errorToast } = toastMsg();

// Store
const store = useAuthStore();

const { locale } = useI18n();

const { token } = storeToRefs(store);

// axios
const axios = useApi();

// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${token.value}`,
      lang: locale.value,
    },
  };
});

const titleLocation = ref("");

const { lat, lng } = storeToRefs(store);

const location = ref({
  lat: lat.value,
  lng: lng.value,
});

const show_inputs = ref(false);

const visible = ref(false);

const address = ref("");

const houseDescription = ref("");

const currentLocation = ref(false);

const isDefault = ref(false);

const router = useRouter();

const loading = ref(false);

// ************************ Methods ************************

const normalizeAddressPart = (part) => {
  return String(part || "")
    .replace(/\s+/g, " ")
    .replace(/^[،,\s-]+|[،,\s-]+$/g, "")
    .trim();
};

const addressTranslations = {
  "Saudi Arabia": "السعودية",
  Jeddah: "جدة",
  "Al Yaqoot": "الياقوت",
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
    .split(/[،,]/)
    .map((part) => normalizeAddressPart(part))
    .filter(Boolean)
    .map((part) => part.replace(/\b\d{5}(?:-\d{4})?\b/g, "").trim())
    .map((part) => part.replace(/\b(?:SA|KSA)\b/gi, "").trim())
    .map(normalizeAddressPart)
    .filter(Boolean);

  const country = parts.find((part) =>
    /Saudi Arabia|السعودية|المملكة/i.test(part),
  );
  const city = parts.find((part) => /Jeddah|جدة/i.test(part));
  const district = parts.find((part) => /Al Yaqoot|الياقوت/i.test(part));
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
    [street, building].filter(Boolean).join("، "),
  ]
    .map(normalizeAddressPart)
    .filter(Boolean);

  return orderedParts.length ? orderedParts.join(" - ") : raw;
};

const handleUpdateAddress = (newAddress) => {
  const normalizedAddress =
    typeof newAddress === "string"
      ? { ...location.value, address: newAddress }
      : {
          ...location.value,
          ...newAddress,
        };

  const shortAddress = formatShortAddress(normalizedAddress.address);

  location.value = {
    ...normalizedAddress,
    shortAddress,
  };

  if (normalizedAddress.address) {
    address.value = shortAddress || normalizedAddress.address;
  }
};

const updateAddress = () => {
  address.value =
    location.value.shortAddress ||
    formatShortAddress(location.value.address) ||
    location.value.address;
  submitLocation();
};

const handleClose = () => {
  visible.value = false;
  show_inputs.value = false;
};

// submitLocation Function
const submitLocation = async () => {
  if (!address.value) {
    errorToast(t("Service.enter_address_details"));
    return;
  } else if (titleLocation.value && titleLocation.value.length < 3) {
    errorToast(
      t("validation.min_length", { field: t("Service.title_location") }),
    );
    return;
  }

  loading.value = true;
  const fd = new FormData();
  const mapDescription =
    location.value.shortAddress ||
    formatShortAddress(location.value.address) ||
    address.value;
  const title =
    titleLocation.value ||
    mapDescription.split(" - ")[0] ||
    t("Service.new_address");
  fd.append("title", title);
  fd.append("description", houseDescription.value || mapDescription);
  fd.append("map_desc", mapDescription);
  fd.append("lat", location.value.lat);
  fd.append("lng", location.value.lng);
  fd.append("is_active", Number(isDefault.value));
  const { data, error } = await submitApiForm(
    "add-address",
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
    router.push({ path: "/my-address" });
  } else {
    errorToast(data?.msg);
  }
  loading.value = false;
};

// ************************ OnMounted ************************

onMounted(() => {
  setTimeout(() => {
    currentLocation.value = true;
  }, 300);
});
</script>

<style lang="scss" scoped>
.address-filed {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  max-width: 600px;
  margin-inline: auto;
  @media (max-width: 768px) {
    border: 0;
  }
}
.address-create-page {
  max-width: 100%;
  padding-inline: 0;
}

.address-create-page .custom-width {
  max-width: 600px;
  width: 100%;
}

.address-create-page .layout-form {
  border: 0;
  box-shadow: none;
  background: #fff;
}

.address-create-page .with_padding {
  padding: 0 8px 24px;
}

.address-create-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  margin-bottom: 0;
  background: #fff;
}

.address-create-close {
  position: absolute;
  inset-inline-start: 0;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ef4444;
  border-radius: 50%;
  color: #ef4444;
  font-size: 16px;
  text-decoration: none;
  background: #fff;
}

.address-map-shell {
  position: relative;
  overflow: hidden;
  background: #eef3f8;
}

.address-map-shell :deep(.modal-pad) {
  padding: 0;
}

.address-map-shell :deep(.map_section) {
  position: relative;
}

.address-map-shell :deep(.map_section > .d-flex) {
  position: absolute;
  z-index: 5;
  top: 18px;
  left: 18px;
  right: 18px;
  display: flex !important;
  align-items: center;
  gap: 12px !important;
  margin: 0 !important;
  padding: 0;
  border-radius: 8px;
  background: transparent;
  pointer-events: none;
}

.address-map-shell :deep(.main_input.with_icon) {
  position: relative;
  width: 100%;
  order: 1;
  min-height: 0;
  padding: 0 !important;
  border: 0;
  border-radius: 4px;
  background: transparent !important;
  box-shadow: none;
  pointer-events: auto;
  overflow: visible;
}

.address-map-shell :deep(.map-search-input-wrap) {
  position: relative;
  width: 100%;
  min-height: 52px;
}

.address-map-shell :deep(.main_input.with_icon .position-relative) {
  width: 100%;
}

.address-map-shell :deep(.search_here) {
  height: 52px;
  min-height: 52px;
  padding-inline: 18px 54px;
  background: #fff !important;
  border: 1px solid #d1d5db !important;
  border-radius: 4px;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
  font-size: 14px;
  text-align: start;
}

.address-map-shell :deep(.static-btn) {
  position: absolute;
  z-index: 2;
  top: 50%;
  left: 18px;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: transparent;
  color: #9ca3af;
  pointer-events: none;
}

.address-map-shell :deep(.getCurent) {
  position: absolute;
  z-index: 6;
  top: auto;
  bottom: 18px;
  left: 0;
  right: auto;
  flex: 0 0 auto;
  width: auto !important;
  min-width: 0 !important;
  min-height: 34px;
  padding: 6px 12px;
  border-radius: 6px;
  background: #fff;
  color: #505050;
  font-size: 12px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.18);
  pointer-events: auto;
}

.address-map-shell :deep(.getCurent)::after {
  content: "\f192";
  margin-inline-start: 6px;
  font-family: "Font Awesome 6 Free";
  font-weight: 900;
  font-size: 12px;
  color: #6b7280;
}

.address-map-shell :deep(.real_map) {
  height: 420px;
  border-radius: 0;
}

.address-map-shell :deep(.gm-style-mtc),
.address-map-shell :deep(.gm-fullscreen-control) {
  margin-top: 96px !important;
}

.address-name-field,
.address-description-field {
  margin-top: 18px;
}

.address-name-field .label,
.address-description-field .label {
  display: block;
  text-align: start;
  font-size: 16px;
  font-weight: 700;
}

.address-description-field .label span {
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
}

.address-name-field .main_input,
.address-description-field .main_input {
  min-height: 50px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}

.switch {
  position: relative;
  display: inline-block;
  width: 45px;
  height: 18px;
}

.switch input {
  display: none;
}

.switch-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: transparent;
  -webkit-transition: 0.4s;
  transition: 0.4s;
  border: 1.5px solid var(--main);
}

.switch-slider:before {
  position: absolute;
  content: "";
  height: 12px;
  width: 12px;
  left: 4px;
  top: 50%;
  background-color: var(--main);
  transition: 0.4s;
  transform: translateY(-50%);
}

input:checked + .switch-slider {
  background-color: var(--main);
  border-color: var(--main);
}

input:focus + .switch-slider {
  box-shadow: 0 0 1px #101010;
}

input:checked + .switch-slider:before {
  -webkit-transform: translate(25px, -50%);
  -ms-transform: translate(25px, -50%);
  transform: translate(25px, -50%);
  background-color: #fff;
}

.switch-slider.round {
  border-radius: 34px;
}

.switch-slider.round:before {
  border-radius: 50%;
}

@media (max-width: 768px) {
  .address-map-shell :deep(.map_section > .d-flex) {
    left: 10px;
    right: 10px;
    gap: 8px !important;
  }

  .address-map-shell :deep(.getCurent) {
    bottom: 14px;
    min-height: 32px;
    padding: 5px 10px;
    font-size: 11px;
  }

  .address-map-shell :deep(.real_map) {
    height: 360px;
  }

  .address-map-shell :deep(.gm-style-mtc),
  .address-map-shell :deep(.gm-fullscreen-control) {
    margin-top: 88px !important;
  }
}
</style>
