<template>
  <div>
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

        <form ref="editProfileform" class="edit-profile-form">
          <template v-if="userType === 'company'">
            <div class="form-group">
              <label class="label">{{ $t("Auth.company_Name") }}</label>
              <div class="main_input">
                <input
                  disabled
                  type="text"
                  class="custum-input-icon"
                  name="company_name"
                  v-model="companyName"
                  :placeholder="$t('Auth.company_Name')"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="label">{{ $t("Auth.tax_number") }}</label>
              <div class="main_input">
                <input
                  disabled
                  type="text"
                  class="custum-input-icon"
                  name="commercial_number"
                  v-model="commercialNumber"
                  :placeholder="$t('Auth.tax_number')"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="label">{{ $t("Auth.short_address") }}</label>
              <div class="main_input">
                <input
                  disabled
                  type="text"
                  class="custum-input-icon"
                  v-model="address"
                  name="address"
                  :placeholder="$t('Auth.short_address')"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="label">{{ $t("Auth.triple_name") }}</label>
              <div class="main_input">
                <input
                  disabled
                  type="text"
                  class="custum-input-icon"
                  name="name"
                  v-model="contactName"
                  :placeholder="$t('Auth.triple_name')"
                />
              </div>
            </div>
          </template>

          <div class="form-group" v-else>
            <label class="label">{{ $t("Auth.triple_name") }}</label>
            <div class="main_input">
              <input
                disabled
                type="text"
                class="custum-input-icon"
                name="name"
                v-model="contactName"
                :placeholder="$t('Auth.triple_name')"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="label">{{ $t("Auth.mobile_number") }}</label>
            <div
              class="with_cun_select profile-phone-field"
              :class="isRtl ? 'is-rtl' : 'is-ltr'"
            >
              <GlobalCountryDropdown
                :disabled="true"
                v-model="selectedCountry"
                ref="countryDropdownRef"
                :placeholder="$t('Auth.mobile_number')"
              />
              <div class="main_input">
                <input
                  disabled
                  type="text"
                  class="custum-input-icon"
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
                disabled
                type="email"
                class="custum-input-icon"
                name="email"
                v-model="email"
                :placeholder="$t('Auth.email')"
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { submitApiForm } from "~/composables/useApiFetch";

const { locale } = useI18n({ useScope: "global" });
const isRtl = computed(() => locale.value === "ar");

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Home.my_account", to: "/my-account" },
  { labelKey: "MyAcount.portfolio" },
]);

definePageMeta({
  middleware: "auth",
  name: "Home.profile_personly",
});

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
