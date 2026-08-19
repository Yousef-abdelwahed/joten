<template>
  <main class="contact-page">
    <div class="contact-page__inner">
      <GlobalBreadcrumb :items="breadcrumbItems" />

      <section class="contact-card">
      <header class="contact-head">
        <h1>{{ $t("Home.connect_us") }}</h1>
        <p>{{ $t("ContactUs.desc") }}</p>
      </header>

      <form ref="connectForm" class="contact-form" @submit.prevent="submitData">
        <div class="contact-field">
          <label for="contact-title">{{ $t("msgTitle") }}</label>
          <div class="field-control field-control--input">
            <input
              id="contact-title"
              type="text"
              class="validInputs"
              valid="title"
              name="title"
              v-model="title"
              :placeholder="$t('ContactUs.title_placeholder')"
            />
            <img
              src="@/assets/images/messageIcon.svg"
              alt=""
              class="field-icon field-icon--image"
            />
          </div>
        </div>

        <div class="contact-field">
          <label for="contact-message">{{ $t("ContactUs.message_label") }}</label>
          <textarea
            id="contact-message"
            class="message-control validInputs"
            valid="content"
            name="message"
            v-model="message"
            rows="6"
            :placeholder="$t('ContactUs.message_placeholder')"
          ></textarea>
        </div>

        <button type="submit" class="contact-submit" :disabled="loading">
          {{ $t("Global.send") }}
          <i v-if="loading" class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        </button>
      </form>

      <GlobalSocials />
    </section>
    </div>
  </main>
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  name: "Home.connect_us",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.connect_us" },
]);

const store = useAuthStore();
const { token, user } = storeToRefs(store);

const connectForm = ref(null);
const title = ref("");
const message = ref("");
const loading = ref(false);
const errors = ref([]);

const { t } = useI18n({ useScope: "global" });
const { response } = responseApi();
const { successToast, errorToast } = toastMsg();
const axios = useApi();

const validate = () => {
  errors.value = [];

  document.querySelectorAll(".validInputs").forEach((input) => {
    if (!input.value?.trim()) {
      errors.value.push(t(`validation.${input.getAttribute("valid")}`));
    }
  });
};

const submitData = async () => {
  loading.value = true;
  validate();

  if (errors.value.length) {
    errorToast(errors.value[0]);
    loading.value = false;
    errors.value = [];
    return;
  }

  const fd = new FormData(connectForm.value);

  fd.set("country_code", user.value?.country_code || "+966");
  fd.set("name", user.value?.name || "");
  fd.set("phone", user.value?.phone || "");

  try {
    const res = await axios.post("contact", fd, {
      headers: {
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
      },
    });

    if (response(res) === "success") {
      successToast(res.data.msg);
      connectForm.value?.reset();
      title.value = "";
      message.value = "";
    } else {
      errorToast(res.data.msg);
    }
  } catch (error) {
    console.error("[contact] submit failed", error);
    errorToast(t("validation.required"));
  } finally {
    loading.value = false;
  }
};

const requestURL = useRequestURL();
const route = useRoute();

useBreadcrumbJsonLd(breadcrumbItems);

useInjectJsonLd(
  "contact",
  computed(() =>
    buildWebPageJsonLd({
      name: t("Home.connect_us"),
      url: toAbsoluteUrl(route.path, requestURL.origin),
      description: t("ContactUs.desc"),
      type: "ContactPage",
    }),
  ),
);

</script>

<style scoped lang="scss">
.contact-page {
  min-height: calc(100vh - 220px);
  padding: 56px 16px 80px;
  background: #ececec;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.contact-page__inner {
  width: min(100%, 760px);
}

.contact-card {
  width: 100%;
  padding: 42px 48px 36px;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 40px rgba(15, 17, 36, 0.06);
}

.contact-head {
  margin-bottom: 36px;
  text-align: center;

  h1 {
    margin: 0 0 14px;
    color: #172033;
    font-size: clamp(24px, 3vw, 32px);
    font-weight: 800;
    line-height: 1.3;
  }

  p {
    margin: 0 auto;
    max-width: 620px;
    color: #667085;
    font-size: 15px;
    line-height: 1.85;
  }
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.contact-field {
  label {
    display: block;
    margin-bottom: 12px;
    color: #344054;
    font-size: 14px;
    font-weight: 700;
    text-align: start;
  }
}

.field-control {
  position: relative;
  width: 100%;
  min-height: 55px;
  display: flex;
  align-items: center;
  border: 1px solid #e1e6ef;
  border-radius: 10px;
  background: #fff;

  input {
    width: 100%;
    height: 53px;
    padding: 0 18px;
    padding-inline-end: 48px;
    border: 0;
    outline: 0;
    background: transparent;
    color: #172033;
    font-size: 14px;
    text-align: start;
  }

  input::placeholder {
    color: #98a2b3;
  }
}

.field-icon {
  position: absolute;
  inset-inline-end: 16px;
  color: #98a2b3;
  font-size: 16px;
  pointer-events: none;
}

.field-icon--image {
  width: 18px;
  height: 18px;
  object-fit: contain;
}

.message-control {
  width: 100%;
  min-height: 180px;
  padding: 16px 18px;
  border: 1px solid #e1e6ef;
  border-radius: 10px;
  outline: 0;
  resize: vertical;
  background: #fff;
  color: #172033;
  font-size: 14px;
  line-height: 1.7;
  text-align: start;

  &::placeholder {
    color: #98a2b3;
  }

  &:focus {
    border-color: rgba(6, 23, 148, 0.35);
  }
}

.field-control:focus-within {
  border-color: rgba(6, 23, 148, 0.35);
}

.contact-submit {
  width: 100%;
  min-height: 56px;
  margin-top: 8px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(90deg, #0500b8 0%, #003dff 100%);
  color: #fff;
  font-size: 15px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:disabled {
    opacity: 0.75;
    cursor: not-allowed;
  }
}

:deep(.contact-icon) {
  justify-content: center;
  margin-top: 32px;
  gap: 14px !important;
}

:deep(.contact-icon a) {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border: 1px solid #dfe5f2;
  border-radius: 50%;
  background: #fff !important;
}

:deep(.contact-icon img) {
  width: 22px;
  height: 22px;
  object-fit: contain;
}

@media (max-width: 768px) {
  .contact-page {
    padding: 40px 14px 64px;
  }

  .contact-card {
    padding: 28px 20px 24px;
    border-radius: 14px;
  }

  .contact-head {
    margin-bottom: 28px;

    h1 {
      font-size: 22px;
    }

    p {
      font-size: 14px;
    }
  }
}
</style>

