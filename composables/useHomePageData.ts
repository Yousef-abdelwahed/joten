import { withLocalePath } from "./useLocalePath";
import { getProductPathById } from "./useProductUrl";

type HomeTile = {
  id: number;
  img?: string;
  name?: string;
  link?: string | null;
  sort_order?: number;
};

type HomeSection<T> = {
  header?: string;
  description?: string;
  data?: T[];
};

type HomeCategoryItem = {
  id: number | string;
  name?: string;
  image?: string;
  img?: string;
};

type HomeBannerItem = {
  id?: number;
  title?: string;
  background_color?: string;
  text_color?: string;
  image?: string;
  link?: string | null;
  sort_order?: number;
};

type TrendyColorItem = {
  id: number;
  name?: string;
  hexa_num?: string;
  number?: string;
  is_favorited?: boolean;
};

type TrendyColorGroup = {
  id: number;
  name?: string;
  colors?: TrendyColorItem[];
};

type HomeOffer = {
  id: number;
  image?: string;
  name?: string;
  description?: string;
  link?: string | null;
  background_color?: string;
  text_color?: string;
  remaining?: {
    weeks?: number;
    days?: number;
    hours?: number;
    minutes?: number;
    seconds?: number;
  };
};

type SuitablePlace = {
  id: number;
  image?: string;
  name?: string;
  description?: string;
  link?: string | null;
};

type PartnerItem = {
  id: number;
  image?: string;
  title?: string;
  link?: string | null;
};

type BranchItem = {
  id: number;
  name?: string;
  city_id?: number;
  phone?: string;
  lat?: string;
  lng?: string;
  map_desc?: string;
  google_maps_url?: string;
};

type AddressCity = {
  id: number;
  name?: string;
  count?: number;
  branches?: BranchItem[];
};

type HomeAdvertisement = {
  header?: string;
  description?: string;
  features?: string[];
};

type HomeRate = {
  id: number;
  avatar?: string;
  initial?: string;
  name?: string;
  user_name?: string;
  user_type?: string;
  rate?: number;
  comment?: string;
  created_at?: string;
};

export type HomeGridItem = {
  title: string;
  image: string;
  route: string;
};

export type MappedBranch = {
  id: string;
  cityId: number;
  city: string;
  name: string;
  address: string;
  phone: string;
  position: { lat: number; lng: number };
  googleMapsUrl?: string;
};

const TILE_FALLBACK_ROUTES: Record<number, string> = {
  1: "/products/jotun-experts",
  2: "/best-selling-color",
  3: "/services",
  4: "/best-selling-color",
  5: "/contact-us",
};

export const resolveHomeLink = (
  link: string | null | undefined,
  locale: string,
  fallback = "/",
) => {
  if (!link) {
    return withLocalePath(fallback, locale);
  }

  const productMatch = link.match(/product-details\/(\d+)/i);
  if (productMatch) {
    // Slug unknown from legacy API links; details page will 301 to the canonical slug.
    return withLocalePath(getProductPathById(productMatch[1]), locale);
  }

  if (/^https?:\/\//i.test(link)) {
    return link;
  }

  return withLocalePath(link.startsWith("/") ? link : `/${link}`, locale);
};

const mapLegacyGridItems = (data: Record<string, any>, locale: string) => {
  const blocks = [
    ["special_products_img", 1],
    ["the_most_bought_colors_img", 2],
    ["painting_service_img", 3],
    ["colors_of_year_img", 4],
    ["ask_jotun_experts", 5],
  ] as const;

  return blocks
    .map(([key, sortOrder]) => {
      const block = data[key];
      if (!block?.img) return null;

      return {
        title: block.name || "",
        image: block.img,
        route: resolveHomeLink(
          block.link || block.route,
          locale,
          TILE_FALLBACK_ROUTES[sortOrder],
        ),
      };
    })
    .filter(Boolean) as HomeGridItem[];
};

export const mapHomeTiles = (tiles: HomeTile[] | undefined, locale: string) =>
  [...(tiles || [])]
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((tile) => ({
      title: tile.name || "",
      image: tile.img || "",
      route: resolveHomeLink(
        tile.link,
        locale,
        TILE_FALLBACK_ROUTES[tile.sort_order || tile.id] || "/",
      ),
    }))
    .filter((tile) => tile.image);

const stripHtmlTags = (value?: string) =>
  (value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const mapHomeCategories = (categories: HomeCategoryItem[] = []) =>
  categories.map((category) => ({
    id: category.id,
    name: category.name || "",
    image: category.image || category.img || "",
  }));

const isHomePayload = (value: unknown): value is Record<string, any> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const payload = value as Record<string, unknown>;

  return Boolean(
    payload.sliders ||
      payload.home_tiles ||
      payload.categories ||
      payload.special_products ||
      payload.products ||
      payload.fqs,
  );
};

export const extractHomePayload = (res: any) => {
  const body = res?.data;

  if (!body) {
    return null;
  }

  if (body.key === "success" && body.data) {
    return body.data;
  }

  if (isHomePayload(body)) {
    return body;
  }

  if (isHomePayload(body.data)) {
    return body.data;
  }

  return null;
};

const mapLegacyHomeBanners = (data: Record<string, any>) => {
  if (data.home_banner_1?.length) {
    return mapHomeBanners(data.home_banner_1);
  }

  if (!data.payment_gateway_title && !data.payment_gateway_img) {
    return [];
  }

  return [
    {
      id: 1,
      title: stripHtmlTags(data.payment_gateway_title),
      image: data.payment_gateway_img || "",
      background_color: "#221c4d",
      text_color: "#ffffff",
      link: null,
      sort_order: 1,
    },
  ];
};
export const mapHomeBanners = (banners: HomeBannerItem[] | undefined) =>
  [...(banners || [])].sort(
    (a, b) => (a.sort_order || 0) - (b.sort_order || 0),
  );

export const mapTrendyColors = (section?: HomeSection<TrendyColorGroup>) => {
  const groups = section?.data || [];

  return {
    header: section?.header || "",
    description: section?.description || "",
    tabs: groups.map((group) => ({
      key: String(group.id),
      label: group.name || "",
    })),
    palettes: Object.fromEntries(
      groups.map((group) => [
        String(group.id),
        (group.colors || []).map((color) => ({
          id: color.id,
          name: color.name || color.number || "",
          value: normalizeHexColor(color.hexa_num),
          lightText: isLightHex(color.hexa_num),
          isFavorite: Boolean(color.is_favorited),
        })),
      ]),
    ),
  };
};

export const mapAddressBranches = (
  address?: HomeSection<never> & { cities?: AddressCity[]; count?: number },
) => {
  const cities = address?.cities || [];

  const branches: MappedBranch[] = cities.flatMap((city) =>
    (city.branches || []).map((branch) => ({
      id: String(branch.id),
      cityId: city.id,
      city: city.name || "",
      name: branch.name || "",
      address: branch.map_desc || "",
      phone: branch.phone || "",
      position: {
        lat: Number.parseFloat(branch.lat || "0") || 0,
        lng: Number.parseFloat(branch.lng || "0") || 0,
      },
      googleMapsUrl: branch.google_maps_url || undefined,
    })),
  );

  return {
    header: address?.header || "",
    description: address?.description || "",
    count: address?.count || branches.length,
    cities: cities.map((city) => ({
      id: String(city.id),
      label: city.name || "",
      count: city.count || city.branches?.length || 0,
    })),
    branches,
  };
};

const normalizeHexColor = (value?: string) => {
  const rawHex = value?.toString().trim();

  if (rawHex && /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)) {
    return rawHex.startsWith("#") ? rawHex : `#${rawHex}`;
  }

  return "#AFA99C";
};

const isLightHex = (value?: string) => {
  const hex = normalizeHexColor(value).replace("#", "");
  const expanded =
    hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  const r = Number.parseInt(expanded.slice(0, 2), 16);
  const g = Number.parseInt(expanded.slice(2, 4), 16);
  const b = Number.parseInt(expanded.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance >= 0.62;
};

export type HomeViewModel = {
  banner: string;
  bannerMobile: string;
  gridItems: HomeGridItem[];
  categoriesSection: {
    header: string;
    description: string;
    data: Array<{ id: number | string; name: string; image: string }>;
  };
  homeBanner1: HomeBannerItem[];
  trendyColors: ReturnType<typeof mapTrendyColors>;
  specialProducts: HomeSection<any>;
  dustProducts: HomeSection<any>;
  offers: HomeSection<HomeOffer>;
  homeBanner2: HomeBannerItem[];
  suitablePlaces: HomeSection<SuitablePlace>;
  homeBanner3: HomeBannerItem[];
  partnersSection: HomeSection<PartnerItem>;
  addressSection: ReturnType<typeof mapAddressBranches>;
  faqSection: HomeSection<{ id: number; question: string; answer: string }>;
  smsAdvertisement: HomeAdvertisement;
  ratesSection: {
    label?: string;
    header?: string;
    description?: string;
    data: HomeRate[];
  };
};

export const emptyHomeViewModel = (): HomeViewModel => ({
  banner: "",
  bannerMobile: "",
  gridItems: [],
  categoriesSection: {
    header: "",
    description: "",
    data: [],
  },
  homeBanner1: [],
  trendyColors: mapTrendyColors(),
  specialProducts: {
    header: "",
    description: "",
    data: [],
  },
  dustProducts: {
    header: "",
    description: "",
    data: [],
  },
  offers: {
    header: "",
    description: "",
    data: [],
  },
  homeBanner2: [],
  suitablePlaces: {
    header: "",
    description: "",
    data: [],
  },
  homeBanner3: [],
  partnersSection: {
    header: "",
    description: "",
    data: [],
  },
  addressSection: mapAddressBranches(),
  faqSection: {
    header: "",
    description: "",
    data: [],
  },
  smsAdvertisement: {
    header: "",
    description: "",
    features: [],
  },
  ratesSection: {
    label: "",
    header: "",
    description: "",
    data: [],
  },
});

const buildHomeViewModel = async (
  axios: ReturnType<typeof useApi>,
  locale: string,
  headers: Record<string, string>,
): Promise<HomeViewModel> => {
  const empty = emptyHomeViewModel();

  try {
    const res = await axios.get("home", { headers });
    const data = extractHomePayload(res);

    if (!data) {
      console.warn("[home] unexpected API response shape", res?.data);
      return empty;
    }

    const homeCategories = mapHomeCategories(
      Array.isArray(data.categories)
        ? data.categories
        : data.categories?.data || [],
    );

    const categoriesSection = {
      header: data.categories?.header || data.categories_header || "",
      description: data.categories?.description || "",
      data: homeCategories,
    };

    if (!categoriesSection.data.length) {
      try {
        const categoriesResponse = await axios.get("all-categories?page=1", {
          headers,
        });
        const categoriesPayload = categoriesResponse.data?.data;
        const categoryItems = Array.isArray(categoriesPayload?.data)
          ? categoriesPayload.data
          : Array.isArray(categoriesPayload)
            ? categoriesPayload
            : [];

        categoriesSection.data = mapHomeCategories(categoryItems);
      } catch (error) {
        console.warn("[home] failed to load categories fallback", error);
      }
    }

    const partners =
      data.parteners || data.partners || data.partner || data.partener || null;

    return {
      banner: data.sliders?.web?.image || "",
      bannerMobile: data.sliders?.mobile?.image || "",
      gridItems: data.home_tiles?.length
        ? mapHomeTiles(data.home_tiles, locale)
        : mapLegacyGridItems(data, locale),
      categoriesSection,
      homeBanner1: mapLegacyHomeBanners(data),
      trendyColors: mapTrendyColors(data.trendy_colors),
      specialProducts: {
        header: data.special_products?.header || "",
        description: data.special_products?.description || "",
        data: data.special_products?.data || data.products || [],
      },
      dustProducts: {
        header: data.dust_products?.header || "",
        description: data.dust_products?.description || "",
        data: data.dust_products?.data || [],
      },
      offers: {
        header: data.offers?.header || "",
        description: data.offers?.description || "",
        data: data.offers?.data || [],
      },
      homeBanner2: mapHomeBanners(data.home_banner_2),
      suitablePlaces: {
        header: data.suitable_places?.header || "",
        description: data.suitable_places?.description || "",
        data: data.suitable_places?.data || [],
      },
      homeBanner3: mapHomeBanners(data.home_banner_3),
      partnersSection: {
        header: partners?.header || "",
        description: partners?.description || "",
        data: Array.isArray(partners) ? partners : partners?.data || [],
      },
      addressSection: mapAddressBranches(data.address),
      faqSection: {
        header: data.fqs?.header || "",
        description: data.fqs?.description || "",
        data: Array.isArray(data.fqs) ? data.fqs : data.fqs?.data || [],
      },
      smsAdvertisement: {
        header:
          data.advertisement?.header ||
          (typeof data.advertisement === "string" ? data.advertisement : ""),
        description: data.advertisement?.description || "",
        features: data.advertisement?.features || [],
      },
      ratesSection: {
        label: data.rates?.label || "",
        header: data.rates?.header || "",
        description: data.rates?.description || "",
        data: Array.isArray(data.rates) ? data.rates : data.rates?.data || [],
      },
    };
  } catch (error) {
    console.error("[home] failed to load home data", error);
    return empty;
  }
};

/**
 * Home page data via useAsyncData so SSR HTML + client hydration share one payload.
 * Locale is part of the cache key so AR/EN do not collide.
 */
export const useHomePageData = async () => {
  const axios = useApi();
  const activeLocale = useRequestLocale();
  const apiHeaders = useApiLangHeaders();

  const {
    data,
    pending,
    refresh,
    error,
  } = await useAsyncData(
    () => `home-page-${activeLocale.value}`,
    () =>
      buildHomeViewModel(axios, activeLocale.value, { ...apiHeaders.value }),
    {
      default: () => emptyHomeViewModel(),
    },
  );

  const loading = computed(() => pending.value);
  const banner = computed(() => data.value?.banner || "");
  const bannerMobile = computed(() => data.value?.bannerMobile || "");
  const gridItems = computed(() => data.value?.gridItems || []);
  const categoriesSection = computed(
    () => data.value?.categoriesSection || emptyHomeViewModel().categoriesSection,
  );
  const homeBanner1 = computed(() => data.value?.homeBanner1 || []);
  const trendyColors = computed(
    () => data.value?.trendyColors || mapTrendyColors(),
  );
  const specialProducts = computed(
    () =>
      data.value?.specialProducts || {
        header: "",
        description: "",
        data: [],
      },
  );
  const dustProducts = computed(
    () =>
      data.value?.dustProducts || {
        header: "",
        description: "",
        data: [],
      },
  );
  const offers = computed(
    () =>
      data.value?.offers || {
        header: "",
        description: "",
        data: [],
      },
  );
  const homeBanner2 = computed(() => data.value?.homeBanner2 || []);
  const suitablePlaces = computed(
    () =>
      data.value?.suitablePlaces || {
        header: "",
        description: "",
        data: [],
      },
  );
  const homeBanner3 = computed(() => data.value?.homeBanner3 || []);
  const partnersSection = computed(
    () =>
      data.value?.partnersSection || {
        header: "",
        description: "",
        data: [],
      },
  );
  const addressSection = computed(
    () => data.value?.addressSection || mapAddressBranches(),
  );
  const faqSection = computed(
    () =>
      data.value?.faqSection || {
        header: "",
        description: "",
        data: [],
      },
  );
  const smsAdvertisement = computed(
    () =>
      data.value?.smsAdvertisement || {
        header: "",
        description: "",
        features: [],
      },
  );
  const ratesSection = computed(
    () =>
      data.value?.ratesSection || {
        label: "",
        header: "",
        description: "",
        data: [],
      },
  );

  return {
    loading,
    banner,
    bannerMobile,
    gridItems,
    categoriesSection,
    homeBanner1,
    trendyColors,
    specialProducts,
    dustProducts,
    offers,
    homeBanner2,
    suitablePlaces,
    homeBanner3,
    partnersSection,
    addressSection,
    faqSection,
    ratesSection,
    smsAdvertisement,
    refresh,
    error,
  };
};
