<template>
  <div class="catalog-details-page">
    <div class="container catalog-details-page__header">
      <GlobalBreadcrumb :items="catalogBreadcrumbItems" />

      <div class="catalog-details-page__hero">
        <div class="catalog-details-page__intro">
          <h1 class="catalog-details-page__title">
            {{ catalog?.title || $t("Catalogs.details_title") }}
          </h1>
          <p class="catalog-details-page__desc">
            {{ catalog?.longDescription }}
          </p>

          <div class="catalog-details-page__actions">
            <button
              type="button"
              class="catalog-details-page__action"
              :class="{ 'is-active': catalog?.isFavorite }"
              @click="toggleFavoriteAction"
            >
              <i
                :class="catalog?.isFavorite ? 'fas fa-heart' : 'far fa-heart'"
              ></i>
              <span>{{ $t("Catalogs.favorites") }}</span>
            </button>
            <button
              type="button"
              class="catalog-details-page__action"
              @click="shareCatalog"
            >
              <i class="fas fa-share-alt"></i>
              <span>{{ $t("Catalogs.share") }}</span>
            </button>
            <button
              type="button"
              class="catalog-details-page__action"
              @click="downloadCatalog"
              :disabled="!catalog?.file"
            >
              <i class="fas fa-download"></i>
              <span>{{ $t("Catalogs.download_pdf") }}</span>
            </button>
          </div>
        </div>
        <NuxtLink :to="colorsPath" class="catalog-details-page__colors-link">
          <span>{{ $t("Catalogs.go_to_colors_page") }}</span>
          <i class="fas fa-angle-left"></i>
        </NuxtLink>
      </div>
    </div>

    <div v-if="catalog?.file" class="container catalog-details-page__pdf">
      <iframe
        :src="catalog.file"
        :title="catalog.title || $t('Catalogs.details_title')"
        class="catalog-details-page__pdf-frame"
      />
      <a
        :href="catalog.file"
        class="catalog-details-page__pdf-open"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ $t("Catalogs.open_pdf") }}
      </a>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
definePageMeta({
  titleKey: "Catalogs.details_title",
  disableLayoutTitle: true,
});

const route = useRoute();
const router = useRouter();
const { locale, t } = useI18n({ useScope: "global" });
const { successToast } = toastMsg();
const runtimeConfig = useRuntimeConfig();
const catalogApiBase =
  runtimeConfig.public.apiBase ||
  process.env.NUXT_PUBLIC_API_BASE ||
  "https://dashboard.arabianpaints.sa/api/";

const isFavorite = ref(false);

const catalogBreadcrumbItems = computed(() => {
  return [
    {
      label: t("Home.home"),
      to: withLocalePath("/", locale.value),
    },
    {
      label: t("Home.color_catalogs"),
      to: withLocalePath("/colors/catalogs", locale.value),
    },
    {
      label: catalog.value?.title || t("Catalogs.details_title"),
    },
  ];
});
const stripMetaHtml = (value) =>
  String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalizeCatalog = (payload) => {
  if (payload?.key !== "success" || !payload.data) {
    return null;
  }

  const data = payload.data;

  return {
    id: route.params.id,
    title: data.header || "",
    breadcrumbTitle: data.header || "",
    longDescription: data.description || "",
    file: data.file || "",
    isFavorite: isFavorite.value,
  };
};

const { data: catalogResponse } = await useAsyncData(
  () => `catalog-details-${route.params.id}-${locale.value}`,
  () =>
    $fetch(`catalog/${route.params.id}`, {
      baseURL: catalogApiBase,
      responseType: "json",
      headers: {
        lang: locale.value,
      },
    }),
  {
    watch: [() => route.params.id, locale],
  },
);

const catalog = computed(() => normalizeCatalog(catalogResponse.value));

const catalogMetaTitle = computed(() => {
  const header = catalog.value?.title;
  if (header != null && String(header).trim() !== "") {
    return String(header).trim();
  }

  return t("Catalogs.details_title");
});

const catalogMetaDescription = computed(() => {
  const description = stripMetaHtml(catalog.value?.longDescription);
  return description || undefined;
});

useSeoMeta({
  title: catalogMetaTitle,
  description: catalogMetaDescription,
  ogTitle: catalogMetaTitle,
  ogDescription: catalogMetaDescription,
  twitterTitle: catalogMetaTitle,
  twitterDescription: catalogMetaDescription,
});

const colorsPath = computed(() => withLocalePath("/colors", locale.value));

const toggleFavoriteAction = () => {
  if (!catalog.value) return;
  isFavorite.value = !isFavorite.value;
};

const shareCatalog = async () => {
  const shareData = {
    title: catalog.value?.title,
    text: catalog.value?.longDescription,
    url: window.location.href,
  };

  if (navigator.share) {
    await navigator.share(shareData);
    return;
  }

  await navigator.clipboard.writeText(window.location.href);
  successToast(t("Catalogs.link_copied"));
};

const downloadCatalog = () => {
  if (!catalog.value?.file || !process.client) return;
  window.open(catalog.value.file, "_blank", "noopener,noreferrer");
};

if (!catalog.value) {
  await navigateTo(withLocalePath("/colors/catalogs", locale.value), {
    replace: true,
  });
}
</script>

<style lang="scss" scoped>
.catalog-details-page {
  background: #fff;
}

.catalog-details-page__header {
  max-width: 1320px;
  padding-top: 28px;
  padding-bottom: 24px;
}

.catalog-details-page__breadcrumb {
  margin-bottom: 18px;
}

.catalog-details-page__hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;

  @media (max-width: 992px) {
    flex-direction: column;
  }
}

.catalog-details-page__colors-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid rgba(6, 23, 148, 0.18);
  border-radius: 10px;
  background: #fff;
  color: var(--main, #222D5A);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    background: rgba(6, 23, 148, 0.04);
  }
}

.catalog-details-page__intro {
  flex: 1;
  max-width: 760px;
}

.catalog-details-page__title {
  margin: 0 0 12px;
  color: #172033;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 800;
  line-height: 1.25;
}

.catalog-details-page__desc {
  margin: 0 0 20px;
  color: #667085;
  font-size: 15px;
  line-height: 1.8;
}

.catalog-details-page__actions {
  display: flex;
  align-items: center;
  gap: 28px;
  flex-wrap: wrap;
}

.catalog-details-page__action {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #667085;
  font-size: 13px;
  cursor: pointer;

  i {
    font-size: 18px;
  }

  &.is-active {
    color: #e53935;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
}

.catalog-details-page__pdf {
  max-width: 1320px;
  padding-bottom: 48px;
}

.catalog-details-page__pdf-frame {
  display: block;
  width: 100%;
  min-height: clamp(520px, 72vh, 920px);
  border: 1px solid #e4e7ec;
  border-radius: 8px;
  background: #f9fafb;
}

.catalog-details-page__pdf-open {
  display: inline-flex;
  align-items: center;
  margin-top: 16px;
  color: var(--main, #222d5a);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}
</style>
