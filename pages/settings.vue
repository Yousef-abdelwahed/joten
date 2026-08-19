<template>
  <div>
    <div class="container">
      <GlobalBreadcrumb :items="breadcrumbItems" />
      <div class="layout-form custom-width edit-profile mb-5">
        <div class="header-form">
          <NuxtLink to="/my-account" class="form-icon">
            <i class="fas fa-chevron-right icon"></i>
          </NuxtLink>
          <h1 class="main-title md fw-700 mb-0">
            {{ $t("MyAcount.settings") }}
          </h1>
        </div>
        <div class="edit-profile-form justify-content-center card-setting">
          <router-link class="layout-form sm" to="/edit-profile">
            <div class="div d-flex align-items-center gap-3">
              <i class="far fa-edit fz-17 icon"></i>
              {{ $t("Home.edit_profile") }}
            </div>
            <i class="fas fa-chevron-left"></i>
          </router-link>

          <button
            type="button"
            class="layout-form sm w-100"
            @click="changeMobileNumber()"
          >
            <div class="div d-flex align-items-center gap-3">
              <i class="fas fa-sync fz-17 icon"></i>
              {{ $t("Global.change_mobile_number") }}
            </div>
            <i class="fas fa-chevron-left"></i>
          </button>

          <button
            @click="deleteAcount = true"
            class="layout-form sm del-color w-100"
          >
            <div class="div d-flex align-items-center gap-3">
              <i class="fas fa-trash-alt fz-17 icon"></i>
              {{ $t("Global.delete_account") }}
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- activate Dialog -->
    <Dialog
      @hide="stepOTP = 1"
      v-model:visible="activateDialog"
      modal
      class="custum_dialog_width auth-daialog"
      :draggable="false"
    >
      <div class="main-text center">
        <h1 class="main-title lg">{{ $t("Auth.activation_code") }}</h1>
        <p class="main-desc">{{ $t("Auth.please_enter_activation_code") }}</p>
      </div>
      <form @submit.prevent="verificationCode" class="custom-form-width">
        <div class="layout-activate d-flex" dir="ltr">
          <v-otp-input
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

        <div
          class="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-3 custom-width-otp"
        >
          <div class="new-sign mb-3">
            <button
              type="button"
              @click="resendCode"
              :disabled="countStatus"
              :class="{ disabledClass: countStatus }"
            >
              {{ $t("Auth.resend_code") }}
            </button>
          </div>

          <div class="text-center main-cl mb-3" v-if="countStatus">
            <span>{{ countDown }} </span> : <span>00</span>
          </div>
        </div>

        <button type="submit" class="custom-btn md mr-auto">
          {{ $t("Auth.confirmation") }}
          <span
            class="spinner-border spinner-border-sm"
            v-if="loading"
            role="status"
            aria-hidden="true"
          ></span>
        </button>
      </form>
    </Dialog>

    <!-- change phone -->
    <Dialog
      v-model:visible="changephoneDialog"
      modal
      class="custum_dialog_width auth-daialog"
      :draggable="false"
    >
      <div class="main-text center">
        <h1 class="main-title md fw-700 mb-3 text-center">
          {{ $t("Global.new_mobile") }}
        </h1>
        <p class="main-desc mb-3">{{ $t("Auth.enter_new_mobile") }}</p>
      </div>

      <form @submit.prevent="changePhone" ref="changePhoneForm">
        <!-- phone -->
        <div class="form-group">
          <label class="label">
            {{ $t("Global.new_mobile") }}
          </label>
          <div class="with_cun_select">
            <div class="main_input">
              <i class="fas fa-mobile-alt sm-icon"></i>
              <input
                type="number"
                class="custum-input-icon validInputs"
                valid="phone"
                name="phone_email"
                v-model="phone"
                :placeholder="$t('Auth.enter_new_mobile')"
              />
            </div>
            <GlobalCountryDropdown
              v-model="selectedCountry"
              ref="countryDropdownRef"
              :placeholder="$t('Auth.select_country')"
            />
          </div>
        </div>

        <button
          type="submit"
          class="custom-btn md mr-auto"
          @click.prevent="changePhone()"
          :disabled="loading"
        >
          {{ $t("Auth.confirmation") }}
          <span
            class="spinner-border spinner-border-sm"
            v-if="loading"
            role="status"
            aria-hidden="true"
          ></span>
        </button>
      </form>
    </Dialog>

    <!-- deleteAcount Dialog -->
    <Dialog
      v-model:visible="deleteAcount"
      :dismissableMask="true"
      modal
      class="custum_dialog_width"
      :draggable="false"
    >
      <div class="text-center">
        <h1 class="main-title mb-4 fw-700 normal main-cl">
          {{ $t("Global.delete_account") }}
        </h1>
        <h3 class="main-title bold lg color-red mb-3">
          {{ $t("Global.delete_account_info") }}
        </h3>
        <p class="main-desc mb-4 color-red fw-400">
          {{ $t("Global.delete_account_info_text") }}
        </p>
        <div class="section-btns mt-5">
          <button
            type="button"
            class="custom-btn red-bg w-100 mb-3"
            @click="deletedAcount"
          >
            {{ $t("Auth.confirmation") }}
          </button>
          <button
            type="button"
            class="custom-btn cancel w-100"
            @click="deleteAcount = false"
          >
            {{ $t("Home.retreat") }}
          </button>
        </div>
      </div>
    </Dialog>

  </div>
</template>

<script setup>
definePageMeta({
  name: "MyAcount.settings",
  middleware: "auth",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "Home.my_account", to: "/my-account" },
  { labelKey: "MyAcount.settings" },
]);

import VOtpInput from "vue3-otp-input";

const { response } = responseApi();

const { successToast, errorToast } = toastMsg();

const axios = useApi();

const store = useAuthStore();

const { deleteAccountHandler } = store;

const selectedCountry = ref(null);

const countryDropdownRef = ref(null);

const deleteAcount = ref(false);

const changephoneDialog = ref(false);

const phone = ref("");

const activateDialog = ref(false);

const bindModal = ref("");

const otpInput = ref(null);

const loading = ref(false);

const countDown = ref(60);

const countStatus = ref(false);

let maincountDown;

const changePhoneForm = ref(null);

const deviceStore = useDeviceStore();

const { user } = storeToRefs(store);
const { verificationChangePhone, verificationChangeNewPhone } = store;

// ************************ Methods ************************

const handleActivateDialogChange = (newVal) => {
  if (newVal) {
    setTimeout(() => {
      if (otpInput.value && otpInput.value.focusInput) {
        otpInput.value.focusInput(0);
      }
    }, 0);

    clearInterval(maincountDown);
    countStatus.value = true;
    countDown.value = 60;
  } else {
    clearInterval(maincountDown);
    countDown.value = 60;
    countStatus.value = false;
  }

  countDownTimer();
};

const config = {
  headers: { Authorization: `Bearer ${useCookie("token").value}` },
};

// countDownTimer
onMounted(() => {
  deviceStore.fetchDeviceDetails();
});

const countDownTimer = () => {
  countDown.value = 60;
  if (countDown.value > 0) {
    maincountDown = setInterval(() => {
      countDown.value -= 1;
      if (countDown.value === 0) {
        clearInterval(maincountDown); // إيقاف العد التنازلي عند الوصول إلى الصفر
        countStatus.value = false; // إيقاف حالة العد التنازلي
      }
    }, 1000);
  }
};

//  resendCode Function
const stepOTP = ref(1);

const resendCode = async () => {
  const endPoint =
    stepOTP.value == 1
      ? "resend-code-to-current-phone"
      : "change-phone-resend-code";
  const fd = new FormData();
  await axios
    .post(endPoint, fd, config)
    .then((res) => {
      if (response(res) == "success") {
        successToast(res.data.msg);
        countStatus.value = true;
        countDownTimer();
      } else {
        errorToast(res.data.msg);
      }
    })
    .catch((err) => {
      // Removed console.log("Error updating phone:", err);
    });
};

const changeMobileNumber = async () => {
  await axios.post("send-code-to-current-phone", {}, config).then((res) => {
    if (response(res) == "success") {
      activateDialog.value = true;
      successToast(res.data.msg);
    } else {
      errorToast(res.data.msg);
    }
  });
};
const changePhone = async () => {
  const fd = new FormData();
  fd.append("phone", phone.value);
  fd.append("country_code", selectedCountry.value.key);
  axios.post("change-phone-send-code", fd, config).then((res) => {
    if (res.data.key == "success") {
      successToast(res.data.msg);
      changephoneDialog.value = false;
      activateDialog.value = true;
      stepOTP.value = 2;
    } else {
      errorToast(res.data.msg);
    }
  });
  // res.status == "success" ? successToast(res.msg) : errorToast(res.msg);
};
const verificationCode = async () => {
  loading.value = true;
  const fd = new FormData();

  fd.append("code", bindModal.value);
  if (stepOTP.value == 2) {
    fd.append("phone", phone.value);
    fd.append("country_code", selectedCountry.value.key);
  }
  if (stepOTP.value == 1) {
    const res = await verificationChangePhone(fd);
    if (res.status == "success") {
      successToast(res.msg);
      activateDialog.value = false;
      changephoneDialog.value = true;
      bindModal.value = "";
    } else {
      errorToast(res.msg);
    }
    loading.value = false;
  } else if (stepOTP.value == 2) {
    const res = await verificationChangeNewPhone(fd);
    if (res.status == "success") {
      successToast(res.msg);
      activateDialog.value = false;
      bindModal.value = "";
    } else {
      errorToast(res.msg);
    }
    loading.value = false;
  }
};
// watch

watch(activateDialog, (newVal) => {
  handleActivateDialogChange(newVal);
});

const deletedAcount = async () => {
  // Get Returned method From Store
  const fd = new FormData();
  fd.append("device_id", deviceStore.device_id);
  const res = await deleteAccountHandler(fd);
  if (res.status == "success") {
    deleteAcount.value = false;
    localStorage.clear();
    sessionStorage.clear();
    useCookie("token").value = null;
    const { initializeGuest } = useGuestUser();
    initializeGuest().catch((error) => {
      console.error("Failed to initialize guest id after delete account:", error);
    });
    successToast(res.msg);
    navigateTo('/');
  } else {
    errorToast(res.msg);
  }
};
</script>
