<template>
  <div class="container">
    <GlobalBreadcrumb :items="breadcrumbItems" />
    <div class="layout-form custom-width edit-profile">
      <div class="header-form">
        <button @click="$router.back()" class="form-icon">
          <font-awesome-icon :icon="['fas', 'arrow-right']" class="icon" />
        </button>
        <h3 class="main-title md fw-700 mb-0">
          {{ $t("Global.send_complaint") }}
        </h3>
      </div>

      <form @submit.prevent="submitData" ref="complaintsForm">
        <div class="row px-4">
          <div class="">
            <div class="form-group">
              <label class="label"> {{ $t('complaintsTitle') }} </label>
              <div class="main_input">
                <img src="@/assets/images/messageIcon.svg" alt="" class="sm-icon" />
                <input
                  type="text"
                  class="custum-input-icon validInputs"
                  valid="title"
                  name="title"
                  v-model="title"
                  :placeholder="t('complaintsTitle')"
                />
              </div>
            </div>
            <div class="form-group">
              <label class="label">
                {{ $t("Global.message") }}
              </label>
              <textarea
                class="main_input main_area mb-4 validInputs"
                valid="complaint"
                name="complaint"
                v-model="complaint"
                :placeholder="$t('Global.please_enter_message')"
              ></textarea>
            </div>

            <button class="custom-btn w-100 mr-auto mt-4">
              {{ $t("Global.send") }}
              <span class="spinner-border-sm" v-if="loading">
                <i class="fa-solid fa-spinner fa-spin fz-16"></i>
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>

    <Dialog v-model:visible="successDialog" modal :dismissableMask="true" class="custum_dialog_width without-close" :draggable="false">
      <div class="text-center">
        <img src="@/assets/images/check-mark.gif" loading="lazy" alt="check-img" class="check-img" />
        <h3 class="main-title bold lg bold gold-cl mb-4">
          {{ $t("send_complaint") }}
        </h3>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
definePageMeta({
  name: "Global.send_complaint",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: "MyAcount.complaints", to: "/complaints" },
  { labelKey: "Global.send_complaint" },
]);

import { useI18n } from "vue-i18n";

const { t } = useI18n({ useScope: "global" });

const complaintsForm = ref(null);

// success response
const { response } = responseApi();

// Toast
const { successToast, errorToast } = toastMsg();

// Axios
const axios = useApi();

// pinia store
const store = useAuthStore();

// token
const { token } = storeToRefs(store);

// config

const successDialog = ref(false);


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
const title = ref(null);
const complaint = ref(null);

const loading = ref(false);
const errors = ref([]);

const selectedCountry = ref(null);
const countries = ref([]);

// methods

// validation Function
const validate = () => {
  let allInputs = document.querySelectorAll(".validInputs");
  for (let i = 0; i < allInputs.length; i++) {
    if (allInputs[i].value === "") {
      errors.value.push(t(`validation.${allInputs[i].getAttribute("valid")}`));
    }
  }
};

const submitData = async () => {
  loading.value = true;
  const fd = new FormData(complaintsForm.value);
  fd.append("title", title.value);
  fd.append("complaint", complaint.value);
  validate();
  if (errors.value.length) {
    errorToast(errors.value[0]);
    loading.value = false;
    errors.value = [];
  } else {
    axios.post("new-complaint", fd, config.value).then((res) => {
      if (response(res) == "success") {
        successToast(res.data.msg);
        complaintsForm.value.reset();
        complaint.value = null;
        title.value = null;
        successDialog.value = true;
        setTimeout(() => {
          successDialog.value = false;
        }, 2000);
      } else {
        errorToast(res.data.msg);
      }

      loading.value = false;
    });
  }
};

</script>
<style scoped lang="scss">
.faq {
  padding: 30px;
  flex-direction: column;
  align-items: center;
  border-radius: 24px;
  border: 0.5px solid rgba(0, 0, 0, 0.16);
  background: #fff;
}
.faq h3 {
  color: rgba(0, 0, 0, 0.6);
  text-align: center;
  
  font-size: 18px;
  font-style: normal;
  font-weight: 700;
  line-height: normal;
  font-size: 1.5rem;
}
.btn-back {
  padding: 6px 8px;
  border-radius: 50px;
  background: rgba(135, 206, 235, 0.08);
  color: rgba(135, 206, 235, 1);
  font-size: 1.2rem;
  transition: all 0.3s ease-in-out;
}
.border-bottom-section {
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.16);
}
.main_input {
  border-radius: 8px;
  border: 0.5px solid rgba(6, 23, 148, 0.24);
  background-color:#fcfcfc !important;
  padding: 10px;
}
input{
    background-color:transparent !important;
}

</style>
