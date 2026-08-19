<template>
  <div class="container documented-work-page">
    <GlobalBreadcrumb :items="breadcrumbItems" />

    <div v-if="loading" class="documented-work-shell">
      <div class="documented-card">
        <div class="documented-card__title">
          <Skeleton height="18px" width="180px" />
        </div>
        <div v-for="i in 8" :key="i" class="documented-row">
          <div class="documented-cell">
            <Skeleton height="16px" width="140px" />
          </div>
          <div class="documented-cell">
            <Skeleton height="16px" width="160px" />
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="verificationData">
      <div class="documented-work-shell">
        <section class="documented-card">
          <h1 class="documented-card__title">
            {{ documentedPlatformTitle }}
          </h1>

          <div
            v-for="item in platformRows"
            :key="item.label"
            class="documented-row"
          >
            <div class="documented-cell documented-cell--value">
              {{ item.value }}
            </div>
            <div class="documented-cell documented-cell--label">
              {{ item.label }}
            </div>
          </div>
        </section>

        <section class="documented-card">
          <h2 class="documented-card__title">
            {{ activityTitle }}
          </h2>

          <div
            v-for="activity in verifiedActivities"
            :key="activity"
            class="documented-list-row"
          >
            {{ activity }}
          </div>
        </section>

        <section
          v-for="section in detailSections"
          :key="section.title"
          class="documented-card"
        >
          <h2 class="documented-card__title">
            {{ section.title }}
          </h2>

          <div
            v-for="item in section.rows"
            :key="item.label"
            class="documented-row"
          >
            <div class="documented-cell documented-cell--value">
              {{ item.value }}
            </div>
            <div class="documented-cell documented-cell--label">
              {{ item.label }}
            </div>
          </div>
        </section>

        <div class="documented-social">
          <h2 class="documented-social__title">
            {{ socialTitle }}
          </h2>
          <GlobalSocials :iconClass="true" class="documented-social__icons" />
        </div>
      </div>
    </template>

    <div v-else class="documented-work-shell">
      <div class="documented-card documented-card--empty">
        <GlobalNoData :noData_text="$t('documentedWork.no_data_message')" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

definePageMeta({
  name: "documentedWork.page_title",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "documentedWork.page_title" },
]);

const axios = useApi();
const { response } = responseApi();
const { errorToast } = toastMsg();
const { t, locale } = useI18n({ useScope: "global" });

const loading = ref(true);
const verificationData = ref(null);

const emptyValue = "-";

const getValue = (key) => verificationData.value?.[key] || emptyValue;

const documentedPlatformTitle = computed(() =>
  locale.value === "ar" ? "منصة اعمالنا الموثقة" : "Our Verified Business Platform",
);

const socialTitle = computed(() =>
  locale.value === "ar"
    ? "يمكنك التواصل معنا عبر السوشيال ميديا"
    : "You can contact us through social media",
);

const activityTitle = computed(() =>
  locale.value === "ar"
    ? "الانشطة التجارية الموثقة"
    : "Verified Commercial Activities",
);

const platformRows = computed(() => [
  {
    label: t("documentedWork.verification_number"),
    value: getValue("verification_number"),
  },
  {
    label: t("documentedWork.verification_date"),
    value: getValue("verification_date"),
  },
  {
    label: t("documentedWork.verification_type"),
    value: getValue("verification_type"),
  },
  {
    label: t("documentedWork.commercial_register"),
    value: getValue("verification_commercial_register"),
  },
  {
    label: t("documentedWork.commercial_number"),
    value: getValue("verification_commercial_number"),
  },
  {
    label: t("documentedWork.verification_status"),
    value: getValue("verification_status"),
  },
  {
    label: t("documentedWork.unified_national_number"),
    value: getValue("unified_national_number"),
  },
  {
    label: t("documentedWork.verification_end_date"),
    value: getValue("verification_end_date"),
  },
]);

const verifiedActivities = computed(() => {
  const activities = verificationData.value?.verified_activities;

  if (Array.isArray(activities)) {
    return activities.length ? activities : [emptyValue];
  }

  if (typeof activities === "string") {
    const splitActivities = activities
      .split(/\r?\n|،|,/)
      .map((activity) => activity.trim())
      .filter(Boolean);

    return splitActivities.length ? splitActivities : [activities];
  }

  return [emptyValue];
});

const detailSections = computed(() => [
  {
    title: t("documentedWork.bank_section_title"),
    rows: [
      {
        label: t("documentedWork.bank_name"),
        value: getValue("bank_name"),
      },
      {
        label: t("documentedWork.account_number"),
        value: getValue("account_number"),
      },
      {
        label: t("documentedWork.iban_number"),
        value: getValue("iban_number"),
      },
    ],
  },
  {
    title: t("documentedWork.store_section_title"),
    rows: [
      {
        label: t("documentedWork.store_name_ar"),
        value: getValue("store_name_ar"),
      },
      {
        label: t("documentedWork.store_name_en"),
        value: getValue("store_name_en"),
      },
    ],
  },
  {
    title: t("documentedWork.contact_section_title"),
    rows: [
      {
        label: t("documentedWork.contact_number"),
        value: getValue("contact_number"),
      },
      {
        label: t("documentedWork.technical_support_number"),
        value: getValue("technical_support_number"),
      },
      {
        label: t("documentedWork.business_email"),
        value: getValue("business_email"),
      },
    ],
  },
]);

const fetchVerificationData = async () => {
  loading.value = true;

  try {
    const res = await axios.get("verified-business-platform");

    if (response(res) === "success") {
      verificationData.value = res.data.data;
    } else {
      errorToast(res.data.msg || t("documentedWork.fetch_error"));
    }
  } catch (error) {
    console.error("Error fetching verification data:", error);
    errorToast(t("documentedWork.fetch_error"));
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchVerificationData();
});
</script>

<style lang="scss" scoped>
.documented-work-page {
  padding-top: 32px;
  padding-bottom: 64px;
}

.documented-work-shell {
  width: min(100%, 848px);
  margin-inline: auto;
}

.documented-card {
  margin-bottom: 24px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  background: #fcfcfc;

  &--empty {
    padding: 32px 16px;
  }
}

.documented-card__title {
  min-height: 56px;
  margin: 0;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  background: #e8eaf8;
  color: #222D5A;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  text-align: start;
}

.documented-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 56px;
}

.documented-cell,
.documented-list-row {
  min-width: 0;
  min-height: 56px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  border-top: 1px solid #f0f0f0;
  color: #1e2348;
  font-size: 14px;
  font-weight: 400;
  line-height: 24px;
  text-align: start;
  word-break: break-word;
}

.documented-cell {
  justify-content: flex-start;

  &--value {
    grid-column: 1;
    color: #2736a5;
  }

  &--label {
    grid-column: 2;
    border-inline-start: 1px solid #f0f0f0;
  }
}

.documented-list-row {
  justify-content: flex-start;
  background: #fff;
}

.documented-social {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.documented-social__title {
  margin-bottom: 24px;
  color: #222D5A;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  text-align: center;
}

.documented-social__icons {
  margin-top: 0 !important;
  margin-bottom: 0 !important;

  :deep(a) {
    width: 34px;
    height: 34px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent !important;
  }

  :deep(img) {
    width: 34px;
    height: 34px;
    object-fit: contain;
  }
}

@media (max-width: 768px) {
  .documented-work-page {
    padding-top: 24px;
    padding-bottom: 48px;
  }

  .documented-card {
    margin-bottom: 18px;
  }

  .documented-card__title,
  .documented-cell,
  .documented-list-row {
    min-height: 52px;
    padding-inline: 12px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .documented-row {
    grid-template-columns: 1fr;
  }

  .documented-cell--label {
    grid-column: auto;
    min-height: auto;
    padding-bottom: 4px;
    border-inline-start: 0;
    color: #1e2348;
    font-weight: 600;
    order: -1;
  }

  .documented-cell--value {
    grid-column: auto;
    padding-top: 4px;
  }
}
</style>
