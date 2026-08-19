<template>
  <main class="services-page" dir="rtl">
    <section class="consultation-section">
      <div class="container consultation-container">
        <div class="consultation-heading">
          <h1>{{ pageHeader }}</h1>
          <p>{{ pageDescription }}</p>
        </div>

        <div class="consultation-grid">
          <article
            class="consultation-card"
            v-for="service in consultationServices"
            :key="service.id"
          >
            <div class="consultation-image-wrap">
              <img
                :src="service.image"
                :alt="service.name"
                class="consultation-image"
                loading="lazy"
              />
            </div>

            <div class="consultation-content">
              <h2>{{ service.name }}</h2>
              <p
                v-if="shouldShowServicePrice && formatServicePrice(service.price)"
                class="consultation-price"
              >
                {{ formatServicePrice(service.price) }}
              </p>
              <p
                v-else-if="!shouldShowServicePrice"
                class="consultation-price consultation-price--quote"
              >
                <i class="fa-regular fa-file-lines" aria-hidden="true"></i>
                <span>{{ $t("Products.quotation_price_short") }}</span>
              </p>
              <p v-if="service.description" class="consultation-description">
                {{ service.description }}
              </p>
              <p v-if="service.cities.length" class="consultation-cities">
                <span class="consultation-cities-label">
                  {{ $t("Products.available_cities") }} :
                </span>
                {{ formatServiceCities(service.cities) }}
              </p>
              <hr v-if="service.features.length" class="consultation-divider" />
              <ul v-if="service.features.length" class="consultation-features">
                <li
                  v-for="(item, index) in service.features"
                  :key="`${service.id}-feature-${index}`"
                >
                  {{ item }}
                </li>
              </ul>
            </div>

            <div class="consultation-actions">
              <NuxtLink
                :to="getBookingPath(service.id)"
                class="consultation-btn consultation-btn-primary"
                @click.prevent.stop="handleBookingClick(service)"
              >
                {{ $t("Products.book_now") }}
              </NuxtLink>
            </div>
          </article>
        </div>

        <div v-if="servicesLoading" class="consultation-loading">
          {{ $t("Products.loading") }}
          <i class="fa-solid fa-spinner fa-spin"></i>
        </div>
      </div>
    </section>

    <ProductReviews
      v-if="ratesSection.data.length || servicesLoading"
      class="services-reviews"
      :label="ratesSection.label"
      :header="ratesSection.header"
      :description="ratesSection.description"
      :reviews="ratesSection.data"
      :loading="servicesLoading"
      :all-reviews-loaded="true"
      :show-comments="false"
    />
  </main>
</template>

<script setup>
import ProductReviews from "@/components/products/detail/ProductReviews.vue";
import virtualImage from "@/assets/images/service-banner.webp";
import { useI18n } from "vue-i18n";
const { locale, t: $t } = useI18n();

useSeoMeta({
  title: $t("Products.services_title"),
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Home.request_service" },
]);

const axios = useApi();
const authStore = useAuthStore();
const { token, user } = storeToRefs(authStore);
const { openAuthDialog } = useAuthDialog();
const tokenCookie = useCookie("token");
const userTypeCookie = useCookie("user_type");
const bookingBasePath = computed(() =>
  withLocalePath("/services/book-service", locale.value),
);
const getBookingPath = (serviceId) => {
  const base = bookingBasePath.value;
  const id = Number(serviceId);
  if (!Number.isFinite(id) || id <= 0) return base;
  return `${base}?service_id=${id}`;
};
const isBookingAuthenticated = computed(() =>
  Boolean(token.value || tokenCookie.value),
);
const isPerson = computed(
  () => (userTypeCookie.value || user.value?.user_type) === "person",
);
/** Visitors (not signed in) and person accounts see the service price. */
const shouldShowServicePrice = computed(
  () => !isBookingAuthenticated.value || isPerson.value,
);
const fallbackHeader = "";
const fallbackDescription = "";

const servicesLoading = ref(false);
const pageHeader = ref(fallbackHeader);
const pageDescription = ref(fallbackDescription);
const consultationServices = ref([]);
const ratesSection = ref({
  label: "",
  header: "",
  description: "",
  data: [],
});

const normalizeService = (service = {}) => ({
  id: service.id,
  image: service.image || virtualImage,
  name: service.name || "",
  price: service.price ?? "",
  description:
    typeof service.description === "string" ? service.description.trim() : "",
  features: Array.isArray(service.features)
    ? service.features.filter(Boolean)
    : [],
  cities: Array.isArray(service.cities)
    ? service.cities.filter((city) => city?.name)
    : [],
});

const formatServicePrice = (price) => {
  if (price === null || price === undefined || price === "") return "";

  return `${$t("Products.price_from")} ${price} ${$t("Products.currency")}`;
};

const formatServiceCities = (cities = []) => {
  const separator = locale.value === "ar" ? "، " : ", ";

  return cities.map((city) => city.name).join(separator);
};

const handleBookingClick = async (service) => {
  const path = getBookingPath(service?.id);
  if (isBookingAuthenticated.value) {
    await navigateTo(path);
    return;
  }

  openAuthDialog("login", { redirectPath: path });
};

const applyServicesPayload = (payload = {}) => {
  pageHeader.value = payload.header || fallbackHeader;
  pageDescription.value = payload.description || fallbackDescription;
  consultationServices.value = Array.isArray(payload.data)
    ? payload.data.map(normalizeService)
    : [];

  ratesSection.value = {
    label: payload.rates?.label || "",
    header: payload.rates?.header || "",
    description: payload.rates?.description || "",
    data: Array.isArray(payload.rates?.data) ? payload.rates.data : [],
  };
};

const { data: servicesResponse, pending } = await useAsyncData(
  "consultation-services",
  async () => {
    try {
      const response = await axios.get("services", {
        headers: { lang: locale.value },
      });

      return response.data?.data || {};
    } catch (error) {
      console.error("Failed to fetch services:", error);
      return {};
    }
  },
  {
    watch: [locale],
  },
);

watch(
  servicesResponse,
  (payload) => {
    if (!payload) return;

    applyServicesPayload(payload);
  },
  { immediate: true },
);

watch(pending, (value) => {
  servicesLoading.value = value;
});
</script>

<style lang="scss" scoped>
.services-page {
  background: #fff;
  color: #111827;
}

.consultation-section {
  padding: 32px 0 48px;
}

.consultation-container {
  max-width: 1190px;
}

.consultation-heading {
  max-width: 780px;
  margin: 0 auto 56px;
  text-align: center;

  h1 {
    margin: 0 0 18px;
    color: #111827;
    font-size: clamp(30px, 4vw, 46px);
    font-weight: 800;
    line-height: 1.25;
  }

  p {
    margin: 0 auto;
    color: #8a94a6;
    font-size: 15px;
    line-height: 2;
  }
}

.consultation-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 44px;
  align-items: stretch;
}

.consultation-loading {
  margin-top: 28px;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
}

.consultation-card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  text-align: start;
  background: #fff;
  overflow: hidden;
}

.consultation-image-wrap {
  width: 100%;
  overflow: hidden;
  background: #f2f6fb;
  aspect-ratio: 336 / 448;
}

.consultation-image {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.consultation-content {
  flex: 1;
  padding: 28px 24px 24px;
  background: #f5f5f5;
  text-align: start;

  h2 {
    margin: 0 0 12px;
    color: #1a1a1a;
    font-size: clamp(24px, 2.2vw, 30px);
    font-weight: 500;
    line-height: 1.3;
  }
}

.consultation-price {
  margin: 0 0 16px;
  color: #1a1a1a;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
}

.consultation-price--quote {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #dbe4f0;
  border-radius: 999px;
  background: #f8fafc;
  color: #26345e;
  font-size: 13px;
  line-height: 1.5;
}

.consultation-price--quote i {
  color: #2f3f78;
  font-size: 14px;
}

.consultation-description {
  margin: 0 0 16px;
  color: #333;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.75;
}

.consultation-cities {
  margin: 0 0 16px;
  color: #444;
  font-size: 14px;
  line-height: 1.7;
}

.consultation-cities-label {
  font-weight: 600;
  color: #1a1a1a;
}

.consultation-divider {
  margin: 20px 0;
  border: 0;
  border-top: 1px solid #d8d8d8;
}

.consultation-features {
  margin: 0;
  padding-inline-start: 20px;
  color: #333;
  font-size: 15px;
  line-height: 1.8;
  list-style: disc;
  list-style-position: outside;

  li + li {
    margin-top: 10px;
  }
}

.consultation-actions {
  display: grid;
  gap: 12px;
  margin-top: auto;
  padding: 0 24px 24px;
  background: #f5f5f5;
}

.consultation-btn {
  width: 100%;
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  transition: 0.2s ease;
}

.consultation-btn-outline {
  border: 1px solid #dce3ef;
  color: #304057;
  background: #fff;

  &:hover {
    border-color: #222d5a;
    color: #222d5a;
  }
}

.consultation-btn-primary {
  border: 1px solid #222d5a;
  color: #fff;
  background: #222d5a;

  &:hover {
    border-color: #091bba;
    background: #091bba;
  }
}

.services-reviews {
  padding-top: 60px;
  padding-bottom: 100px;
  background: #fff;
}

:deep(.services-reviews .reviews-showcase) {
  padding-top: 0;
}

:deep(.services-reviews .reviews-more),
:deep(.services-reviews .customer-comments) {
  display: none;
}

@media (max-width: 1199px) {
  .consultation-grid {
    gap: 28px;
  }
}

@media (max-width: 991px) {
  .consultation-section {
    padding: 32px 0 48px;
  }

  .consultation-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .consultation-section {
    padding: 24px 0 32px;
  }

  .consultation-heading {
    margin-bottom: 34px;

    p {
      font-size: 14px;
    }
  }

  .consultation-grid {
    grid-template-columns: 1fr;
    gap: 34px;
  }

  .consultation-image-wrap {
    aspect-ratio: 16 / 12;
  }

  .consultation-content {
    padding: 24px 20px 20px;
  }

  .consultation-actions {
    padding: 0 20px 20px;
  }

  .services-reviews {
    padding-top: 56px;
    padding-bottom: 72px;
  }
}
</style>
