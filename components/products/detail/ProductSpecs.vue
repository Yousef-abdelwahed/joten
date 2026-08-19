<template>
  <div class="accordion-item mb-5">
    <h2 class="accordion-header py-6">
      <button
        class="accordion-button accordian-section main-title"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#flush-collapseOne1"
        aria-expanded="true"
        aria-controls="flush-collapseOne1"
      >
        <span>{{ $t("Products.product_specifications") }}</span>
      </button>
    </h2>

    <div
      id="flush-collapseOne1"
      class="accordion-collapse collapse show"
      data-bs-parent="#accordionFlushExample"
    >
      <div class="accordion-body bg-accordion px-0">
        <section class="spec-details-card" v-if="!loading">
          <div
            v-if="product?.specifications"
            v-html="sanitizeHtml(product.specifications)"
          ></div>
          <div v-else class="spec-placeholder">
            <h3>العلامة التجارية - جوتن</h3>
            <p>
              منتج عالي الجودة من منتجات جوتن، مصمم لتوفير تغطية ممتازة ولمسة
              نهائية تدوم طويلاً.
            </p>
          </div>
        </section>

        <Skeleton
          v-if="loading"
          width="100%"
          height="10px"
          class="mb-3"
        ></Skeleton>
      </div>
    </div>

    <div class="product-specs-section" v-if="!loading && hasSpreadingRate">
      <div class="spec-overview">
        <aside class="spec-side-card">
          <div class="spec-can-icon">
            <i class="fas fa-fill-drip"></i>
          </div>
          <span class="spec-muted">{{ sizeTitle }}</span>
          <strong>{{ sizeLabel }}</strong>
          <span class="spec-divider"></span>
          <span class="spec-muted">{{ coverageTitle }}</span>
          <strong class="spec-blue">{{ coverageDisplay }}</strong>
          <span class="spec-pill" v-if="coatsLabel">{{ coatsLabel }}</span>
        </aside>

        <div class="spec-copy">
          <div class="spec-label">
            <span></span>
            {{ spreadingTitle }}
          </div>
          <h3>{{ spreadingHeadline }}</h3>
          <p v-if="spreadingNote">{{ spreadingNote }}</p>
        </div>
      </div>
    </div>

    <section class="documents-section" v-if="documents.length">
      <div class="documents-heading">
        <h3>المستندات</h3>
        <p>يمكنك تحميل جميع الملفات الفنية الخاصة بالمنتج.</p>
      </div>

      <div class="document-grid">
        <NuxtLink
          v-for="(file, index) in documents"
          :key="index"
          :to="file.file"
          rel="noopener noreferrer"
          target="_blank"
          class="document-card"
        >
          <div class="document-file-icon">
            <img src="@/assets/images/pdf.svg" :alt="$t('Products.product_details_pdf')" loading="lazy" />
          </div>
          <div class="document-info">
            <h4>{{ file.title }}</h4>
            <div class="document-meta">
              <span>PDF</span>
              <small v-if="file.size">{{ file.size }}</small>
            </div>
            <strong>
              تحميل الملف
              <i class="fas fa-download"></i>
            </strong>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup>
const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  product: {
    type: Object,
    default: () => ({}),
  },
  spreadingRate: {
    type: Object,
    default: null,
  },
  volumeText: {
    type: String,
    default: "",
  },
  coverageText: {
    type: String,
    default: "",
  },
  spreadTitle: {
    type: String,
    default: "",
  },
  documents: {
    type: Array,
    default: () => [],
  },
});

const { sanitizeHtml } = useSanitizeHtml();

const rate = computed(
  () => props.spreadingRate || props.product?.spreading_rate || null,
);

const hasSpreadingRate = computed(() => {
  const data = rate.value;
  if (!data || typeof data !== "object") return false;
  return Boolean(
    data.headline ||
      data.title ||
      data.coverage_display ||
      data.product_size_label ||
      data.rate,
  );
});

const sizeTitle = computed(
  () => rate.value?.product_size_title || "حجم المنتج",
);
const sizeLabel = computed(
  () =>
    rate.value?.product_size_label ||
    rate.value?.volume_display ||
    rate.value?.product_weight ||
    props.volumeText ||
    "",
);
const coverageTitle = computed(
  () => rate.value?.coverage_title || "التغطية",
);
const coverageDisplay = computed(() => {
  if (rate.value?.coverage_display) return rate.value.coverage_display;
  if (rate.value?.coverage && rate.value?.coverage_unit) {
    return `${rate.value.coverage} ${rate.value.coverage_unit}`;
  }
  return props.coverageText || "";
});
const coatsLabel = computed(() => rate.value?.coats_label || "");
const spreadingTitle = computed(
  () => rate.value?.title || "معدل الانتشار",
);
const spreadingHeadline = computed(
  () => rate.value?.headline || props.spreadTitle || "",
);
const spreadingNote = computed(() => rate.value?.note || "");
</script>

<style lang="scss" scoped>
.spec-details-card {
  // min-height: 485px;
  padding: 26px 32px 55px 32px;
  border: 1px solid #d8ddeb;
  border-radius: 8px;
  background: #fff;
  color: #5f6b7a;
  font-size: 14px;
  line-height: 1.9;
  text-align: start;
}

.spec-details-card :deep(h1),
.spec-details-card :deep(h2),
.spec-details-card :deep(h3),
.spec-details-card :deep(h4),
.spec-details-card :deep(strong) {
  color: #172033;
  font-weight: 900;
}

.spec-details-card :deep(p) {
  margin-bottom: 18px;
}

.spec-details-card :deep(ul),
.spec-details-card :deep(ol) {
  padding-inline-start: 22px;
}

.spec-placeholder {
  max-width: 620px;
  margin-inline-start: auto;
}

.product-specs-section {
  margin-top: 120px;
}

.spec-overview {
  min-height: 240px;
  border: 1px solid #d8ddeb;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 22px rgba(15, 17, 36, 0.06);
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  overflow: hidden;
}

.spec-side-card {
  padding: 32px 26px;
  border-inline-end: 1px solid #d8e6f6;
  background: #eef7ff;
  color: #101828;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.spec-can-icon {
  width: 52px;
  height: 52px;
  margin-bottom: 14px;
  border: 1px solid #b8d7ff;
  border-radius: 12px;
  background: #fff;
  color: #0b7fe8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.spec-muted {
  color: #a9b4c4;
  font-size: 13px;
  font-weight: 600;
}

.spec-side-card strong {
  margin-top: 7px;
  color: #111827;
  font-size: 15px;
  font-weight: 800;
}

.spec-divider {
  width: 100%;
  height: 1px;
  margin: 18px 0;
  background: #d7e2ef;
}

.spec-blue {
  color: #0084ff !important;
  font-size: 18px !important;
}

.spec-pill {
  margin-top: 10px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #dcecff;
  color: #006ed4;
  font-size: 12px;
  font-weight: 800;
}

.spec-copy {
  padding: 42px 48px;
  text-align: start;
  display: flex;
  flex-direction: column;
  // align-items: center;
  justify-content: flex-start;
}

.spec-label {
  margin-bottom: 12px;
  color: #0072d8;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.spec-label span {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  background: #1286e8;
  display: inline-block;
}

.spec-copy h3 {
  max-width: 760px;
  margin: 0 0 18px;
  color: #151b2d;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.8;
}

.spec-copy p {
  color: #a4adba;
  font-size: 14px;
  line-height: 1.9;
}

.documents-section {
  margin-top: 56px;
}

.documents-heading {
  margin-bottom: 28px;
  text-align: start;
}

.documents-heading h3 {
  margin-bottom: 10px;
  color: #111827;
  font-size: 28px;
  font-weight: 900;
}

.documents-heading p {
  margin: 0;
  color: #a4adba;
  font-size: 14px;
}

.document-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.document-card {
  min-height: 96px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: inherit;
  text-decoration: none;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
  display: grid;
  grid-template-columns: 78px minmax(0, 1fr);
  overflow: hidden;
}

.document-file-icon {
  border-inline-start: 1px solid #e2e8f0;
  background: #fbfbfd;
  display: flex;
  align-items: center;
  justify-content: center;
}

.document-file-icon img {
  width: 42px;
  height: 52px;
  object-fit: contain;
}

.document-info {
  padding: 16px 20px;
  text-align: start;
}

.document-info h4 {
  margin: 0 0 8px;
  color: #172033;
  font-size: 15px;
  font-weight: 900;
}

.document-meta {
  margin-bottom: 8px;
  color: #a4adba;
  display: flex;
  justify-content: flex-start;
  gap: 8px;
  font-size: 11px;
}

.document-meta span {
  padding: 2px 8px;
  border-radius: 4px;
  background: #fff0f0;
  color: #f04444;
  font-weight: 800;
}

.document-info strong {
  color: #1685ff;
  font-size: 13px;
  font-weight: 800;
}

@media (max-width: 991px) {
  .spec-details-card {
    min-height: auto;
    padding: 26px 22px;
  }

  .product-specs-section {
    margin-top: 48px;
  }

  .spec-overview,
  .document-grid {
    grid-template-columns: 1fr;
  }

  .spec-side-card {
    border-inline-end: 0;
    border-bottom: 1px solid #d8e6f6;
  }

  .spec-copy {
    padding: 30px 22px;
  }
}

@media (max-width: 575px) {
  .spec-copy h3 {
    font-size: 16px;
  }

  .documents-heading {
    text-align: center;
  }
}
</style>
