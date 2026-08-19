<template>
  <section class="sms-subscription">
    <div class="container content-container">
      <h2 v-if="header">{{ header }}</h2>
      <p v-if="description">{{ description }}</p>

      <form class="sms-form" @submit.prevent="subscribe">
        <button type="submit" :disabled="submitting">
          <i v-if="submitting" class="fa-solid fa-spinner fa-spin"></i>
          <span>{{ $t("Home.sms_subscribe") }}</span>
        </button>
        <input
          v-model.trim="phone"
          type="tel"
          inputmode="numeric"
          placeholder="5XXXXXXXX"
          :disabled="submitting"
        />
        <span class="prefix">SA +966</span>
      </form>

      <div class="privacy">
        <i class="fas fa-lock"></i>
        <span>{{ $t("Home.sms_privacy") }}</span>
      </div>

      <div v-if="displayFeatures.length" class="features">
        <span v-for="feature in displayFeatures" :key="feature">
          <i class="fas fa-check"></i>
          {{ feature }}
        </span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  header: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  features: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const displayFeatures = computed(() =>
  props.features?.length ? props.features : [],
);

const axios = useApi();
const { locale } = useI18n({ useScope: "global" });
const { successToast, errorToast } = toastMsg();
const phone = ref("");
const submitting = ref(false);

const config = computed(() => ({
  headers: {
    lang: locale.value,
  },
}));

const normalizePhone = (value) => value.replace(/[^\d]/g, "");

const subscribe = async () => {
  const normalizedPhone = normalizePhone(phone.value);

  if (!normalizedPhone) {
    errorToast(locale.value === "en" ? "Please enter your phone number" : "برجاء إدخال رقم الجوال");
    return;
  }

  const fd = new FormData();
  fd.append("country_code", "+966");
  fd.append("phone", normalizedPhone);
  fd.append("iso", "SA");

  submitting.value = true;
  try {
    const res = await axios.post("subscribe", fd, config.value);
    successToast(res.data?.msg || (locale.value === "en" ? "Subscribed successfully" : "تم الاشتراك بنجاح"));
    phone.value = "";
  } catch (error) {
    errorToast(
      error?.response?.data?.msg ||
        error?.message ||
        (locale.value === "en" ? "Subscription failed" : "تعذر الاشتراك"),
    );
  } finally {
    submitting.value = false;
  }
};
</script>

<style lang="scss" scoped>
.sms-subscription {
  position: relative;
  overflow: hidden;
  padding: 48px 0;
  background: var(--footer-color-sub);
  color: #fff;

  &::before,
  &::after {
    content: "";
    position: absolute;
    width: 260px;
    height: 260px;
    border-radius: 50%;
    background: radial-gradient(
      50% 50% at 50% 50%,
      #3b82f6 0%,
      rgba(59, 130, 246, 0) 100%
    );
    opacity: 0.15;
    filter: blur(16px);
  }

  &::before {
    top: -110px;
    inset-inline-end: -80px;
  }

  &::after {
    right: auto;
    bottom: -90px;
    inset-inline-start: -90px;
  }
}

.content-container {
  position: relative;
  z-index: 1;
  text-align: center;
}

h2 {
  margin-bottom: 10px;
  font-size: 32px;
  font-weight: 900;
}

p {
  margin-bottom: 20px;
  color: #cfd6ea;
}

.sms-form {
  direction: ltr;
  width: min(646px, 100%);
  min-height: 52px;
  display: grid;
  grid-template-columns: minmax(90px, 106px) minmax(0, 1fr) minmax(94px, 136px);
  margin: 0 auto 14px;
  overflow: hidden;
  border: 1px solid rgba(80, 96, 128, 0.75);
  border-radius: 14px;
  background: #0e1728;

  button,
  input,
  .prefix {
    border: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "main_font", sans-serif;
  }

  button {
    background: #1e73ff;
    color: #fff;
    font-weight: 800;
    font-size: 18px;
    gap: 8px;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.7;
    }
  }

  input {
    height: 100%;
    min-width: 0;
    padding: 0 16px;
    color: #fff;
    outline: 0;
    background: #0e1728;
    text-align: right;

    &::placeholder {
      color: rgba(221, 229, 242, 0.4);
    }
  }

  .prefix {
    gap: 8px;
    color: #cfd6ea;
    background: #17243a;
    border-left: 1px solid rgba(80, 96, 128, 0.75);
    font-size: 13px;
    white-space: nowrap;
  }
}

.privacy,
.features,
.features span {
  display: flex;
  align-items: center;
  justify-content: center;
}

.privacy {
  gap: 8px;
  margin-bottom: 26px;
  color: #cfd6ea;
  font-size: 12px;
}

.features {
  gap: 28px;
  flex-wrap: wrap;

  span {
    gap: 8px;
    font-size: 13px;
  }

  i {
    width: 16px;
    height: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 16px;
    border-radius: 50%;
    background: #006b49;
    color: #fff;
    font-size: 9px;
    line-height: 1;
  }
}

@media (max-width: 550px) {
  h2 {
    font-size: 24px;
  }

  .sms-form {
    width: calc(100% - 16px);
    grid-template-columns: minmax(82px, 0.8fr) minmax(0, 1fr) minmax(76px, 0.7fr);
    min-height: 52px;

    .prefix {
      min-height: 52px;
      font-size: 12px;
    }

    button {
      font-size: 15px;
    }

    input {
      padding: 0 10px;
      font-size: 13px;
    }
  }
}
</style>
