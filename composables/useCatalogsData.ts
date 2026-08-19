export type ApiCatalogItem = {
  id: number | string;
  name?: string;
  description?: string;
  image?: string;
  file?: string;
  price?: number | string;
  category_id?: number | string;
  category_name?: string;
  sub_category_id?: number | string;
  sub_category_name?: string;
};

export type CatalogListItem = {
  id: number | string;
  category: string;
  categoryLabel: string;
  subCategory: string;
  subCategoryLabel: string;
  gradient: string;
  image?: string;
  file?: string;
  headerTitle: string;
  title: string;
  description: string;
  isFavorite: boolean;
  createdAt: string;
};

const fallbackGradient = "linear-gradient(135deg, #172033 0%, #4d5f8a 100%)";
const normalizeFilterKey = (value?: number | string, fallback = "all") =>
  value === undefined || value === null || value === "" ? fallback : String(value);

const mapCatalog = (catalog: ApiCatalogItem, index: number): CatalogListItem => {
  const categoryKey = normalizeFilterKey(catalog.category_id, catalog.category_name || "all");
  const subCategoryKey = normalizeFilterKey(
    catalog.sub_category_id,
    catalog.sub_category_name || "all",
  );
  const title = catalog.name || "";
  const categoryLabel = catalog.category_name || "";
  const subCategoryLabel = catalog.sub_category_name || "";

  return {
    id: catalog.id,
    category: categoryKey,
    categoryLabel,
    subCategory: subCategoryKey,
    subCategoryLabel,
    gradient: fallbackGradient,
    image: catalog.image,
    file: catalog.file,
    headerTitle: categoryLabel || title,
    title,
    description: catalog.description || subCategoryLabel || categoryLabel,
    isFavorite: false,
    createdAt: String(Number.MAX_SAFE_INTEGER - index),
  };
};

export const useCatalogsData = () => {
  const axios = useApi();
  const lang = useCookie<string>("lang", { default: () => "ar" });
  const items = ref<CatalogListItem[]>([]);
  const loading = ref(false);
  const pagination = ref<Record<string, any> | null>(null);

  const config = computed(() => ({
    headers: {
      ...(useCookie("token").value
        ? { Authorization: `Bearer ${useCookie("token").value}` }
        : {}),
      lang: lang.value || "ar",
    },
  }));

  const fetchCatalogs = async () => {
    loading.value = true;

    try {
      const response = await axios.get("catalogs?page=1", config.value);

      if (response.data?.key !== "success") {
        items.value = [];
        pagination.value = null;
        return;
      }

      const catalogs = response.data?.data?.catalogs;
      const apiItems = Array.isArray(catalogs?.data) ? catalogs.data : [];

      items.value = apiItems.map(mapCatalog);
      pagination.value = catalogs?.pagination || null;
    } catch (error) {
      console.error("[catalogs] failed to load catalogs", error);
      items.value = [];
      pagination.value = null;
    } finally {
      loading.value = false;
    }
  };

  const toggleFavorite = (id: number | string) => {
    const item = items.value.find((catalog) => catalog.id === id);

    if (item) {
      item.isFavorite = !item.isFavorite;
    }
  };

  return {
    items,
    loading,
    pagination,
    fetchCatalogs,
    toggleFavorite,
  };
};
