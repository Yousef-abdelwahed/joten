<template>
  <div class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />
    <div class="layout-form custom-width edit-profile">
      <div class="header-form">
        <NuxtLink to="/my-account" class="form-icon">
          <font-awesome-icon :icon="['fas', 'arrow-right']" class="icon" />
        </NuxtLink>
        <h1 class="main-title md fw-700 mb-0">
          {{ $t("MyAcount.portfolio") }}
        </h1>
      </div>

      <form
        @submit.prevent="editProfile"
        ref="editProfileform"
        class="edit-profile-form"
      >
        <template v-if="userType === 'company'">
          <div class="form-group">
            <div class="main_input">
              <input
                type="text"
                class="custum-input-icon validInputs"
                name="company_name"
                v-model="companyName"
                :placeholder="$t('Auth.company_Name')"
              />
            </div>
          </div>

          <div class="form-group">
            <div class="main_input">
              <input
                type="text"
                inputmode="numeric"
                maxlength="15"
                class="custum-input-icon validInputs"
                name="commercial_number"
                :value="commercialNumber"
                @input="onCommercialNumberInput"
                :placeholder="$t('Auth.tax_number')"
              />
            </div>
          </div>

          <div class="form-group">
            <div class="main_input">
              <input
                type="text"
                class="custum-input-icon validInputs"
                name="address"
                v-model="address"
                :placeholder="$t('Auth.short_address')"
              />
            </div>
          </div>

          <div class="form-group">
            <div class="main_input">
              <input
                type="text"
                class="custum-input-icon validInputs"
                name="name"
                v-model="contactName"
                :placeholder="$t('Auth.triple_name')"
              />
            </div>
          </div>
        </template>

        <div class="form-group" v-else>
          <div class="main_input">
            <input
              type="text"
              class="custum-input-icon validInputs"
              name="name"
              v-model="contactName"
              :placeholder="$t('Auth.triple_name')"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="label">{{ $t("Auth.mobile_number") }}</label>
          <div class="with_cun_select profile-phone-field" :class="isRtl ? 'is-rtl' : 'is-ltr'">
            <GlobalCountryDropdown
              v-model="selectedCountry"
              ref="countryDropdownRef"
              :placeholder="$t('Auth.mobile_number')"
            />
            <div class="main_input">
              <input
                type="text"
                class="custum-input-icon validInputs"
                valid="phone"
                name="phone"
                v-model="phone"
                :dir="isRtl ? 'rtl' : 'ltr'"
                :placeholder="$t('Auth.please_mobile_number')"
              />
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="label">{{ $t("Auth.email") }}</label>
          <div class="main_input">
            <input
              type="email"
              class="custum-input-icon validInputs"
              name="email"
              v-model="email"
              :placeholder="$t('Auth.email')"
            />
          </div>
        </div>

        <button class="custom-btn mx-auto w-100 mt-5" :disabled="loading">
          {{ $t("Global.Saving_changes") }}
          <span class="spinner-border-sm" v-if="loading">
            <i class="fa-solid fa-spinner fa-spin fz-16"></i>
          </span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { submitApiForm } from "~/composables/useApiFetch";

const { t, locale } = useI18n({ useScope: "global" });
const isRtl = computed(() => locale.value === "ar");
const store = useAuthStore();
const { profileHandler } = store;
const { successToast, errorToast } = toastMsg();

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Home.my_account", to: "/my-account" },
  { labelKey: "Home.edit_profile" },
]);

definePageMeta({
  name: "Home.edit_profile",
  middleware: "auth",
});

const TAX_NUMBER_LENGTH = 15;

const userType = ref("");
const loading = ref(false);
const selectedCountry = ref(null);
const countryDropdownRef = ref(null);
const companyName = ref("");
const contactName = ref("");
const phone = ref("");
const email = ref("");
const commercialNumber = ref("");
const address = ref("");
const editProfileform = ref(null);

const config = computed(() => ({
  headers: {
    Authorization: `Bearer ${useCookie("token").value}`,
    lang: locale.value,
  },
}));

const getCountryCode = () =>
  String(selectedCountry.value?.key || "966").replace(/^\+/, "");

const normalizeCommercialNumber = (value) =>
  String(value ?? "")
    .replace(/\D/g, "")
    .slice(0, TAX_NUMBER_LENGTH);

const onCommercialNumberInput = (event) => {
  commercialNumber.value = normalizeCommercialNumber(event.target.value);
};

const syncSelectedCountry = (countryCode) => {
  const countries = countryDropdownRef.value?.countries?.data;
  if (!countries?.length || !countryCode) return;

  selectedCountry.value =
    countries.find(
      (country) =>
        String(country.key).replace(/^\+/, "") ===
        String(countryCode).replace(/^\+/, ""),
    ) ||
    countries[0] ||
    null;
};

const validateProfile = () => {
  if (!contactName.value.trim()) {
    errorToast(t("Auth.enter_name"));
    return false;
  }

  if (!phone.value.trim() || phone.value.trim().length < 9) {
    errorToast(t("validation.min_length_phone"));
    return false;
  }

  if (!email.value.trim()) {
    errorToast(t("validation.email"));
    return false;
  }

  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!emailRegex.test(email.value)) {
    errorToast(t("validation.email_invalid"));
    return false;
  }

  if (userType.value === "company") {
    if (!companyName.value.trim()) {
      errorToast(t("validation.company_name"));
      return false;
    }

    if (!commercialNumber.value) {
      errorToast(t("validation.commercial_number"));
      return false;
    }

    if (commercialNumber.value.length !== TAX_NUMBER_LENGTH) {
      errorToast(t("validation.tax_number_length"));
      return false;
    }

    if (!address.value.trim()) {
      errorToast(t("validation.address"));
      return false;
    }
  }

  return true;
};

const editProfile = async () => {
  if (!validateProfile()) return;

  loading.value = true;

  const fd = new FormData(editProfileform.value);

  if (userType.value === "company") {
    fd.set("company_name", companyName.value.trim());
    fd.set("name", contactName.value.trim());
    fd.set("commercial_number", commercialNumber.value);
    fd.set("address", address.value.trim());
  } else {
    fd.set("name", contactName.value.trim());
  }

  fd.set("phone", phone.value.trim());
  fd.set("email", email.value.trim());
  fd.set("country_code", getCountryCode());

  const res = await profileHandler(fd);

  if (res.status == "success") {
    successToast(res.msg);
    setTimeout(() => {
      navigateTo("/settings");
    }, 300);
  } else {
    errorToast(res.msg);
  }

  loading.value = false;
};

const fetchProfile = async () => {
  loading.value = true;
  const { data, error } = await submitApiForm(
    "profile",
    "",
    "needToken",
    "get",
    config.value,
  );

  if (data && data.key === "success") {
    userType.value =
      data.data.user_type || useCookie("user_type").value || "person";
    companyName.value = data.data.company_name || "";
    contactName.value = data.data.name || "";
    phone.value = data.data.phone || "";
    email.value = data.data.email || "";
    commercialNumber.value = data.data.commercial_number || "";
    address.value =
      data.data.address || data.data.map_desc || data.data.site || "";

    syncSelectedCountry(data.data.country_code);

    if (countryDropdownRef.value?.countries?.data) {
      watch(
        () => countryDropdownRef.value?.countries?.data,
        () => syncSelectedCountry(data.data.country_code),
        { immediate: true },
      );
    }
  } else if (error) {
    console.error("Error fetching profile:", error);
  }

  loading.value = false;
};

onMounted(async () => {
  userType.value = useCookie("user_type").value || "person";
  await fetchProfile();
});
</script>

<style scoped lang="scss">
.profile-phone-field {
  display: flex;
  align-items: stretch;
  direction: ltr;
  overflow: hidden;
  border: 1px solid #dddddd;
  border-radius: 10px;
  box-shadow: 0 0 2px #d9d9d9;

  :deep(.dropdown_card),
  :deep(.card) {
    flex: 0 0 118px;
    width: 118px;
    min-width: 118px;
    border: 0 !important;
    border-right: 1px solid #dddddd !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  .main_input {
    flex: 1 1 auto;
    min-width: 0;
    border: 0;
    box-shadow: none;
    border-radius: 0;
  }

  .main_input input {
    width: 100%;
    border: 0;
    background: transparent;
  }

  &.is-rtl .main_input input {
    text-align: right;
    direction: rtl;
  }

  &.is-ltr .main_input input {
    text-align: left;
    direction: ltr;
  }
}
</style>
