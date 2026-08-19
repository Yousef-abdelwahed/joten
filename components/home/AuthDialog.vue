<template>
  <Dialog
    v-model:visible="visible"
    modal
    :dismissableMask="true"
    :draggable="false"
    :showHeader="false"
    class="auth-home-dialog"
  >
    <div class="auth-dialog-shell">
      <button
        type="button"
        class="auth-dialog-close"
        :aria-label="$t('Auth.close')"
        @click="closeAuthDialog"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>

      <div
        class="auth-dialog-panel"
        :class="`auth-dialog-panel--${view}`"
        :dir="isRtl ? 'rtl' : 'ltr'"
      >
        <template v-if="view === 'login'">
          <h1 class="main-title md fw-700 mb-3">{{ $t("Auth.login") }}</h1>
          <div class="register-form-intro">
            <p>
              {{ $t("Auth.dont_have_account") }}
              <button type="button" @click="setView('register-type')">
                {{ $t("Auth.register_link") }}
              </button>
            </p>
          </div>

          <form
            class="register-dialog-form"
            @submit.prevent="login"
            ref="loginForm"
          >
            <div class="form-group">
              <div class="main_input">
                <input
                  type="text"
                  class="custum-input-icon validInputs"
                  valid="phone"
                  name="phone"
                  v-model="phone"
                  :placeholder="$t('Auth.phone_email')"
                />
              </div>
            </div>

            <button
              type="submit"
              class="custom-btn w-100 mr-auto"
              :disabled="loading"
            >
              {{ $t("Auth.continue") }}
              <span class="spinner-border-sm" v-if="loading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </form>
        </template>

        <template v-else-if="view === 'register-type'">
          <h1 class="main-title md fw-700 mb-3">{{ $t("Auth.registration") }}</h1>
          <h3 class="desc mb-4">{{ $t("Auth.select_account_type") }}</h3>
          <div class="register-type-selector" :dir="isRtl ? 'rtl' : 'ltr'">
            <button
              type="button"
              class="register-type-card"
              @click="selectUserType('company')"
            >
              <span class="register-type-icon">
                <i class="fa-regular fa-building"></i>
              </span>
              <strong>{{ $t("Auth.company") }}</strong>
            </button>

            <button
              type="button"
              class="register-type-card"
              @click="selectUserType('person')"
            >
              <span class="register-type-icon">
                <i class="fa-regular fa-user"></i>
              </span>
              <strong>{{ $t("Auth.personal") }}</strong>
            </button>
          </div>
        </template>

        <template v-else-if="view === 'register-form'">
          <h1 class="main-title md fw-700 mb-3">{{ $t("Auth.registration") }}</h1>
          <div class="register-form-intro">
            <p>
              {{ $t("Auth.already_have_account_prompt") }}
              <button type="button" @click="setView('login')">
                {{ $t("Auth.login") }}
              </button>
            </p>
            <p class="existing-customer">
              {{ $t("Auth.existing_customer") }}
            </p>
            <button
              type="button"
              class="register-back-btn"
              @click="goBackFromRegister"
            >
              <i
                class="fa-solid"
                :class="isRtl ? 'fa-chevron-right' : 'fa-chevron-left'"
              ></i>
              {{ $t("Auth.back") }}
            </button>
          </div>

          <form
            v-if="userType === 'company' && registerStep === 1"
            class="register-dialog-form"
            @submit.prevent="goToPersonalStep"
          >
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

            <button type="submit" class="custom-btn custom-btn--thin w-100 mr-auto">
              {{ $t("Auth.continue_to_personal_data") }}
            </button>
          </form>

          <form
            v-else
            class="register-dialog-form"
            @submit.prevent="signUp"
            ref="signUpForm"
          >
            <div class="form-group">
              <div class="main_input">
                <input
                  type="text"
                  class="custum-input-icon validInputs"
                  name="name"
                  v-model="fullName"
                  :placeholder="$t('Auth.triple_name')"
                />
              </div>
            </div>

            <div class="form-group">
              <div class="with_cun_select auth-phone-field">
                <GlobalCountryDropdown
                  v-model="selectedCountry"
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
              <div class="main_input">
                <input
                  type="email"
                  class="custum-input-icon"
                  name="email"
                  v-model="email"
                  pattern="^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$"
                  :placeholder="$t('Auth.email')"
                />
              </div>
            </div>

            <div class="radios form-group check-inner mb-4 auth-consent">
              <label class="custom-radio custom-check" :class="{ 'is-checked': terms }">
                <span class="mark">
                  <i class="fas fa-check icon"></i>
                </span>
                <input
                  type="checkbox"
                  name="terms"
                  v-model="terms"
                  class="d-none"
                />

                <div class="check-text hint d-flex">
                  {{ $t("Auth.register_agree_prefix") }}
                  <button
                    type="button"
                    class="anchor terms-dialog-trigger"
                    @click.stop.prevent="openTermsDialog"
                  >
                    {{ $t("Auth.terms_and_privacy") }}
                  </button>
                </div>
              </label>
            </div>

            <button
              type="submit"
              class="custom-btn w-100 mr-auto"
              :disabled="loading"
            >
              {{ $t("Auth.continue") }}
              <span class="spinner-border-sm" v-if="loading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </form>
        </template>

        <template v-else-if="view === 'activation'">
          <h1 class="main-title md fw-700 mb-3">{{ $t("Auth.verification_code") }}</h1>
          <h3 class="desc mb-4">{{ $t("Auth.enter_activation_code_mobile") }}</h3>
          <form class="register-dialog-form" @submit.prevent="verificationCode">
            <div class="layout-activate d-flex" dir="ltr">
              <VOtpInput
                ref="otpInput"
                v-model:value="bindModal"
                input-classes="otp-input"
                separator=" "
                :num-inputs="4"
                :should-auto-focus="true"
                :is-input-num="true"
                :placeholder="['0', '0', '0', '0']"
              />
            </div>

            <div class="auth-resend-row">
              <button type="button" @click="resendCode" :disabled="countStatus">
                {{ $t("Auth.resend_verification_code") }}
              </button>
              <span v-if="countStatus">{{ countDown }} : 00</span>
            </div>

            <button
              type="submit"
              class="custom-btn w-100 mr-auto"
              :disabled="loading"
            >
              {{ $t("Auth.confirmation") }}
              <span class="spinner-border-sm" v-if="loading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </form>
        </template>
      </div>
    </div>
  </Dialog>

  <Dialog
    v-model:visible="termsDialogVisible"
    modal
    :draggable="false"
    :dismissableMask="true"
    class="auth-terms-dialog"
  >
    <template #header>
      <h2 class="auth-terms-dialog__title">
        {{ $t("Auth.terms_and_conditions") }}
      </h2>
    </template>

    <div class="auth-terms-dialog__body" :dir="isRtl ? 'rtl' : 'ltr'">
      <div v-if="termsLoading" class="auth-terms-dialog__loading">
        <Skeleton v-for="i in 6" :key="i" height=".65rem" class="mb-3" />
      </div>
      <div
        v-else
        class="auth-terms-dialog__content"
        v-html="sanitizeHtml(termsContent)"
      ></div>
    </div>
  </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import VOtpInput from "vue3-otp-input";

const {
  authDialogVisible,
  authDialogView,
  closeAuthDialog,
  consumeAuthRedirectPath,
  consumeAuthSuccessCallback,
} = useAuthDialog();
const visible = authDialogVisible;
const view = authDialogView;

const { locale, t } = useI18n({ useScope: "global" });
const isRtl = computed(() => locale.value === "ar");
const { successToast, errorToast } = toastMsg();
const store = useAuthStore();
const { signInHandler, signUpHandler, verificationHandler } = store;
const deviceStore = useDeviceStore();
const { getGuestId } = useGuestUser();
const axios = useApi();
const { response } = responseApi();
const { sanitizeHtml } = useSanitizeHtml();
const { get: getDashboardData } = useDashboardApi();

const loginForm = ref(null);
const signUpForm = ref(null);
const otpInput = ref(null);
const selectedCountry = ref(null);
const phone = ref("");
const email = ref("");
const userType = ref("");
const registerStep = ref(1);
const companyName = ref("");
const fullName = ref("");
const address = ref("");
const commercialNumber = ref("");
const terms = ref(false);
const loading = ref(false);
const termsDialogVisible = ref(false);
const termsLoading = ref(false);
const termsContent = ref("");
const bindModal = ref("");
const countStatus = ref(false);
const countDown = ref(60);
let countdownTimer;

const TAX_NUMBER_LENGTH = 15;

const normalizeCommercialNumber = (value) =>
  String(value ?? "")
    .replace(/\D/g, "")
    .slice(0, TAX_NUMBER_LENGTH);

const onCommercialNumberInput = (event) => {
  commercialNumber.value = normalizeCommercialNumber(event.target.value);
};

const getCountryCode = () => selectedCountry.value?.key || "966";

const setView = (nextView) => {
  view.value = nextView;
};

const selectUserType = (type) => {
  userType.value = type;
  registerStep.value = type === "company" ? 1 : 2;
  companyName.value = "";
  fullName.value = "";
  address.value = "";
  commercialNumber.value = "";
  phone.value = "";
  email.value = "";
  terms.value = false;
  setView("register-form");
};

const goBackFromRegister = () => {
  if (userType.value === "company" && registerStep.value === 2) {
    registerStep.value = 1;
    return;
  }

  registerStep.value = 1;
  setView("register-type");
};

const validateCompanyStep = () => {
  if (!companyName.value?.trim()) {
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

  if (!address.value?.trim()) {
    errorToast(t("validation.address"));
    return false;
  }

  return true;
};

const goToPersonalStep = () => {
  if (!validateCompanyStep()) return;
  registerStep.value = 2;
};

const validatePersonalStep = () => {
  if (!fullName.value?.trim()) {
    errorToast(t("Auth.enter_name"));
    return false;
  }

  return validatePhone();
};

const setPendingUser = () => {
  store.user = {
    ...store.user,
    phone: phone.value,
    email: email.value,
    country_code: getCountryCode(),
  };
};

const validatePhone = () => {
  if (!phone.value || String(phone.value).trim().length < 9) {
    errorToast(t("validation.min_length_phone"));
    return false;
  }

  return true;
};

const startCountdown = () => {
  clearInterval(countdownTimer);
  countStatus.value = true;
  countDown.value = 60;
  countdownTimer = setInterval(() => {
    countDown.value -= 1;
    if (countDown.value <= 0) {
      clearInterval(countdownTimer);
      countStatus.value = false;
    }
  }, 1000);
};

const openActivation = () => {
  bindModal.value = "";
  setPendingUser();
  setView("activation");
  startCountdown();
  nextTick(() => {
    otpInput.value?.focusInput?.(0);
  });
};

const openTermsDialog = async () => {
  termsDialogVisible.value = true;

  if (termsContent.value || termsLoading.value) return;

  termsLoading.value = true;
  try {
    const payload = await getDashboardData("terms");
    termsContent.value = payload?.data || payload?.description || "";
  } catch (error) {
    console.error("[auth-dialog] failed to load terms", error);
    termsContent.value = "";
  } finally {
    termsLoading.value = false;
  }
};

const completeAuthFlow = async () => {
  const redirectPath = consumeAuthRedirectPath();
  const onSuccess = consumeAuthSuccessCallback();
  closeAuthDialog();

  if (typeof onSuccess === "function") {
    await onSuccess();
  }

  if (redirectPath) {
    await navigateTo(redirectPath);
  }
};

const appendGuestIdToAuthForm = async (formData) => {
  try {
    const guestId = await getGuestId();
    if (guestId) {
      formData.append("guest_id", guestId);
    }
  } catch (error) {
    console.error("[auth-dialog] failed to resolve guest_id", error);
  }
};

const ensureDeviceDetails = async () => {
  if (deviceStore.device_id && deviceStore.device_type) return;
  await deviceStore.fetchDeviceDetails();
};

const login = async () => {
  if (!validatePhone()) return;

  loading.value = true;
  await ensureDeviceDetails();
  const fd = new FormData(loginForm.value);
  fd.append("country_code", getCountryCode());
  fd.append("device_id", deviceStore.device_id);
  fd.append("device_type", deviceStore.device_type);
  fd.append("lang", locale.value);
  await appendGuestIdToAuthForm(fd);

  const res = await signInHandler(fd);
  loading.value = false;

  if (res.status === "success") {
    useCookie("token").value = store.token;
    successToast(res.msg);
    await completeAuthFlow();
    return;
  }

  if (res.status === "needActive") {
    openActivation();
    return;
  }

  errorToast(res.msg);
};

const signUp = async () => {
  if (!terms.value) {
    errorToast(t("validation.terms_accepted"));
    return;
  }

  if (!validatePersonalStep()) return;

  loading.value = true;
  const fd = new FormData(signUpForm.value);
  fd.append("user_type", userType.value);
  fd.append("country_code", getCountryCode());
  fd.append("lang", locale.value);

  if (userType.value === "company") {
    fd.set("company_name", companyName.value.trim());
    fd.set("commercial_number", String(commercialNumber.value));
    fd.set("map_desc", address.value.trim());
  }
  // fd.append("image", "");
  // if (userType.value === "company") {
  //   fd.append("map_desc", address.value);
  //   fd.append("lat", "");
  //   fd.append("lng", "");
  //   fd.append("commercial_certificate", "");
  // }

  const res = await signUpHandler(fd);
  loading.value = false;

  if (res.status === "success") {
    successToast(res.msg);
    openActivation();
    return;
  }

  if (res.status === "needApprove") {
    successToast(res.msg);
    closeAuthDialog();
    return;
  }

  errorToast(res.msg);
};

const verificationCode = async () => {
  if (!bindModal.value) {
    errorToast(t("validation.code"));
    return;
  }

  loading.value = true;
  await ensureDeviceDetails();
  const fd = new FormData();
  fd.append("code", bindModal.value);
  fd.append("phone", store.user.phone);
  fd.append("country_code", store.user.country_code);
  fd.append("device_id", deviceStore.device_id);
  fd.append("device_type", deviceStore.device_type);
  await appendGuestIdToAuthForm(fd);

  const res = await verificationHandler(fd);
  loading.value = false;

  if (res.status === "success") {
    successToast(res.msg);
    await completeAuthFlow();
    return;
  }

  if (res.status === "needApprove") {
    successToast(res.msg);
    closeAuthDialog();
    return;
  }

  errorToast(res.msg);
};

const resendCode = async () => {
  setPendingUser();
  const res = await axios.get(
    `resend-code?country_code=${store.user.country_code}&phone=${store.user.phone}`,
  );
  if (response(res) === "success") {
    successToast(res.data.msg);
    startCountdown();
  } else {
    errorToast(res.data.msg);
  }
};

watch(visible, (isVisible) => {
  if (!isVisible) {
    clearInterval(countdownTimer);
    return;
  }

  if (!view.value) {
    setView("login");
  }
});

onMounted(() => {
  deviceStore.fetchDeviceDetails();
});
</script>

<style scoped lang="scss">
:global(.p-dialog-mask) {
  background: rgba(15, 23, 42, 0.42) !important;
  backdrop-filter: blur(2px);
}

:global(.auth-home-dialog) {
  width: min(920px, calc(100vw - 48px)) !important;
  max-width: min(920px, calc(100vw - 48px)) !important;
  border-radius: 18px;
  overflow: visible;
  box-shadow: 0 24px 72px rgba(15, 23, 42, 0.28);
}

:global(.auth-home-dialog .p-dialog-content) {
  padding: 0 !important;
  border-radius: 18px;
  background: transparent;
  overflow: visible;
}

.auth-dialog-shell {
  width: 100% !important;
  max-width: 100% !important;
  height: 584px !important;
  min-height: 584px !important;
  margin: 0 !important;
  padding: 0 !important;
  display: grid !important;
  grid-template-columns: minmax(330px, 45%) minmax(0, 55%) !important;
  grid-template-rows: 1fr !important;
  direction: ltr !important;
  border-radius: 18px !important;
  overflow: hidden !important;
  background: #fff !important;
  box-shadow: none !important;
}

.auth-dialog-shell::before {
  content: "" !important;
  display: block !important;
  grid-column: 1 !important;
  height: 100% !important;
  min-height: 584px !important;
  background-image: url("/images/auth.png") !important;
  background-size: cover !important;
  background-position: center center !important;
}

.auth-dialog-panel {
  grid-column: 2;
  direction: rtl;
  width: min(360px, calc(100% - 64px));
  justify-self: center;
  align-self: center;
  display: flex;
  flex-direction: column;
  color: #101828;

  &[dir="ltr"] {
    direction: ltr;

    > .main-title,
    > .desc,
    .register-form-intro,
    .register-dialog-form .label,
    .register-dialog-form .check-text {
      text-align: left !important;
    }

    .register-form-intro .existing-customer {
      margin: 15px auto 16px 0;
      padding-left: 0;
      padding-right: 14px;

      &::after {
        left: auto;
        right: 0;
      }
    }

    .register-back-btn {
      margin: 0 auto 15px 0;
    }

    .register-dialog-form {
      .main_input input,
      .with_cun_select input {
        text-align: left;
      }

      .with_cun_select > .main_input input {
        direction: ltr;
      }
    }
  }

  &[dir="rtl"] {
    .register-dialog-form .with_cun_select > .main_input input {
      text-align: right;
      direction: rtl;
    }
  }
}

.auth-dialog-panel--register-form {
  width: min(360px, calc(100% - 64px));
  max-height: calc(584px - 54px);
  padding: 18px 4px 18px 0;
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.auth-dialog-panel > .main-title {
  margin: 0 0 4px !important;
  padding: 0 !important;
  color: #101828;
  font-size: 30px !important;
  font-weight: 900 !important;
  line-height: 1.25 !important;
  text-align: right !important;
}

.auth-dialog-panel > .desc {
  margin: 0 0 34px !important;
  color: #344054;
  font-size: 15px !important;
  font-weight: 500 !important;
  text-align: right !important;
}

.auth-dialog-panel--login .register-form-intro {
  margin-bottom: 20px;
}

.auth-dialog-panel--register-form > .main-title {
  margin-bottom: 8px !important;
}

.auth-dialog-panel--login .register-dialog-form,
.auth-dialog-panel--activation .register-dialog-form,
.auth-dialog-panel--register-form .register-dialog-form {
  width: 100%;
}

.auth-dialog-close {
  position: absolute;
  top: 18px;
  left: 18px;
  grid-column: 1 !important;
  direction: ltr !important;
  z-index: 3;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  color: #5f6876;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
}

.register-type-selector {
  width: min(360px, 100%);
  justify-self: center;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.register-type-card {
  min-height: 146px;
  padding: 22px 14px;
  border: 1px solid #d5dbe6;
  border-radius: 11px;
  background: #fff;
  color: #151b2d;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;

  &:hover {
    border-color: #222D5A;
    box-shadow: 0 16px 28px rgba(6, 23, 148, 0.12);
    transform: translateY(-2px);
  }

  strong {
    font-size: 16px;
    font-weight: 900;
  }
}

.register-type-icon {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #f8fafc;
  color: #6f7785;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 23px;
}

.register-form-intro {
  width: 100%;
  justify-self: center;
  color: #344054;
  font-size: 15px;
  line-height: 1.6;
  text-align: right;

  p {
    margin-bottom: 3px;
  }

  a,
  button {
    border: 0;
    background: transparent;
    color: #0078c9;
    font-weight: 800;
    padding: 0;
  }

  .existing-customer {
    position: relative;
    width: fit-content;
    margin: 15px 0 16px auto;
    padding-left: 14px;
    color: #0078c9;
    font-size: 14px;

    &::after {
      content: "";
      position: absolute;
      left: 0;
      top: 2px;
      width: 2px;
      height: calc(100% - 4px);
      background: #ff8a00;
      border-radius: 999px;
    }
  }
}

.register-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 15px auto;
  font-size: 15px;
  cursor: pointer;
}

.register-dialog-form {
  .form-group {
    margin-bottom: 14px;
  }

  .main_input,
  .with_cun_select {
    width: 100%;
    min-height: 50px;
    border: 1px solid #d5dbe6;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    overflow: hidden;
  }

  .main_input input,
  .with_cun_select input {
    width: 100%;
    min-height: 50px;
    padding: 0 18px;
    text-align: right;
    font-size: 15px;
    color: #101828;
  }

  .with_cun_select {
    display: flex;
    align-items: stretch;
    direction: ltr;
    height: 44px !important;
    min-height: 44px !important;
    max-height: 44px !important;
    padding: 0;

    > .main_input {
      flex: 1 1 auto;
      min-width: 0;
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      border: 0;
      border-radius: 0;
      box-shadow: none;
      background: transparent;
    }

    > .main_input input {
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      padding: 0 16px;
    }

    :deep(.country-dropdown),
    :deep(.country_drop),
    :deep(.dropdown),
    :deep(.p-dropdown) {
      flex: 0 0 118px;
      width: 118px;
      min-width: 118px;
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      padding: 0 7px !important;
      border: 0 !important;
      border-right: 1px solid #d5dbe6 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
    }

    :deep(.p-dropdown-label),
    :deep(.p-dropdown-trigger) {
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      display: inline-flex;
      align-items: center;
    }
  }

  .auth-phone-field {
    :deep(.dropdown_card),
    :deep(.card) {
      flex: 0 0 118px;
      width: 118px;
      min-width: 118px;
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      border: 0 !important;
      border-right: 1px solid #d5dbe6 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
    }

    :deep(.flex-group-me) {
      height: 44px;
      gap: 6px;
      justify-content: center;
      white-space: nowrap;
    }

    :deep(.p-dropdown-label) {
      padding-inline: 4px !important;
    }
  }

  .label {
    display: block;
    margin: 0 0 6px;
    color: #667085;
    font-weight: 500;
    font-size: 13px;
    text-align: right;
  }

  .auth-consent {
    margin-bottom: 18px !important;
  }

  .custom-check {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 10px;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d8e0ee;
    border-radius: 10px;
    background: #f8fbff;
    cursor: pointer;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease;
  }

  .custom-check.is-checked {
    border-color: #0d86cf;
    background: #eef8ff;
  }

  .custom-check .mark {
    flex: 0 0 20px;
    width: 20px;
    height: 20px;
    margin: 1px 0 0;
    border: 1.5px solid #b9c5d8;
    border-radius: 6px;
    background: #fff;
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease;
  }

  .custom-check .mark .icon {
    opacity: 0;
  }

  .custom-check.is-checked .mark {
    border-color: #0d86cf;
    background: #0d86cf;
  }

  .custom-check.is-checked .mark .icon {
    opacity: 1;
  }

  .check-text {
    display: block !important;
    flex: 1 1 auto;
    color: #667085;
    font-size: 12.5px;
    line-height: 1.65;
    text-align: right;
  }

  .terms-dialog-trigger {
    border: 0;
    background: transparent;
    padding: 0;
    color: #0078c9;
    font: inherit;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .custom-btn {
    min-height: 50px;
    margin-top: 0;
    border-radius: 8px;
    background: #222D5A;
    font-size: 15px;
    font-weight: 900;
  }

  .custom-btn--thin {
    min-height: 46px;
    font-size: 14px;
    font-weight: 700;
  }
}

.auth-resend-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 18px 0;
  color: #0078c9;

  button {
    border: 0;
    background: transparent;
    color: inherit;
    font-weight: 800;
  }
}

:global(.auth-terms-dialog) {
  width: min(760px, calc(100vw - 32px)) !important;
  max-width: min(760px, calc(100vw - 32px)) !important;
  border-radius: 16px;
  overflow: hidden;
}

:global(.auth-terms-dialog .p-dialog-header) {
  padding: 18px 22px 12px;
  border-bottom: 1px solid #eef1f6;
}

:global(.auth-terms-dialog .p-dialog-content) {
  padding: 0;
}

.auth-terms-dialog__title {
  margin: 0;
  color: #222D5A;
  font-size: 20px;
  font-weight: 900;
}

.auth-terms-dialog__body {
  max-height: min(62vh, 560px);
  padding: 22px;
  overflow-y: auto;
  color: #344054;
  text-align: right;

  &[dir="ltr"] {
    text-align: left;
  }
}

.auth-terms-dialog__content {
  font-size: 15px;
  line-height: 1.8;

  :deep(*) {
    color: inherit;
    line-height: inherit;
  }

  :deep(p) {
    margin: 0 0 12px;
  }
}

@media (max-width: 640px) {
  :global(.auth-home-dialog) {
    width: min(440px, calc(100vw - 24px)) !important;
    max-width: min(440px, calc(100vw - 24px)) !important;
  }

  .auth-dialog-shell {
    display: block !important;
    height: auto !important;
    min-height: auto !important;
    padding: 22px 18px 26px !important;
  }

  .auth-dialog-shell::before {
    height: 190px !important;
    min-height: 190px !important;
    margin: -22px -18px 24px;
    border-radius: 18px 18px 0 0;
  }

  .auth-dialog-panel,
  .auth-dialog-panel--register-form {
    width: 100%;
    max-height: none;
    padding-inline-end: 0;
    overflow: visible;
  }

  .auth-dialog-panel > .main-title,
  .auth-dialog-panel > .desc,
  .register-form-intro {
    text-align: center !important;
  }

  .register-type-selector {
    grid-template-columns: 1fr;
  }
}
</style>
