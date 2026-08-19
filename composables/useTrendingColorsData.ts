export type TrendingColorFamily =
  | "all"
  | "white"
  | "green"
  | "blue"
  | "purple"
  | "red"
  | "gold"
  | "brown"
  | "black";

export type TrendingColorItem = {
  id: number | string;
  code: string;
  nameAr: string;
  nameEn: string;
  hex: string;
  hexa_num?: string | null;
  family: TrendingColorFamily;
  image?: string;
  isFavorite?: boolean;
};

type FetchTrendingColorsOptions = {
  endpoint?: string;
};

const mockTrendingColors: TrendingColorItem[] = [
  { id: 1, code: "1001", nameAr: "أبيض بيض", nameEn: "Egg White", hex: "#F2EEE4", family: "white" },
  { id: 2, code: "1376", nameAr: "ميس", nameEn: "Mist", hex: "#D8CDB8", family: "white" },
  { id: 3, code: "1928", nameAr: "سيلفر ساتن", nameEn: "Silver Satin", hex: "#C4B59A", family: "gold" },
  { id: 4, code: "1622", nameAr: "رفلكس", nameEn: "Reflex", hex: "#A89A7A", family: "brown" },
  { id: 5, code: "2044", nameAr: "ساج", nameEn: "Sage", hex: "#9AB3A7", family: "green" },
  { id: 6, code: "3055", nameAr: "سكاي", nameEn: "Soft Sky", hex: "#C7D7DF", family: "blue" },
  { id: 7, code: "4110", nameAr: "لافندر", nameEn: "Lavender", hex: "#C8BFD4", family: "purple" },
  { id: 8, code: "5021", nameAr: "تيراكوتا", nameEn: "Terracotta", hex: "#B56E5E", family: "red" },
  { id: 9, code: "6033", nameAr: "كراميل", nameEn: "Caramel", hex: "#8B6A4A", family: "brown" },
  { id: 10, code: "7012", nameAr: "فحم", nameEn: "Charcoal", hex: "#3A3A3A", family: "black" },
  { id: 11, code: "1188", nameAr: "كريم", nameEn: "Cream", hex: "#EDE4D3", family: "white" },
  { id: 12, code: "1455", nameAr: "رمل", nameEn: "Sand", hex: "#C9B99E", family: "gold" },
  { id: 13, code: "1766", nameAr: "زيتون", nameEn: "Olive", hex: "#77805C", family: "green" },
  { id: 14, code: "2888", nameAr: "بحر", nameEn: "Sea Mist", hex: "#8FA9B8", family: "blue" },
  { id: 15, code: "3666", nameAr: "بنفسجي", nameEn: "Violet", hex: "#9A86A8", family: "purple" },
  { id: 16, code: "4777", nameAr: "وردي", nameEn: "Rose Dawn", hex: "#CDBDB2", family: "red" },
  { id: 17, code: "5222", nameAr: "ذهبي", nameEn: "Golden", hex: "#C8A45D", family: "gold" },
  { id: 18, code: "6111", nameAr: "بني", nameEn: "Earth", hex: "#7A6249", family: "brown" },
  { id: 19, code: "7333", nameAr: "أسود", nameEn: "Black", hex: "#2B2B2B", family: "black" },
  { id: 20, code: "1999", nameAr: "ثلج", nameEn: "Snow", hex: "#F5F3EE", family: "white" },
  { id: 21, code: "2111", nameAr: "نعناع", nameEn: "Mint", hex: "#B8CFC0", family: "green" },
  { id: 22, code: "3222", nameAr: "أزرق", nameEn: "Blue", hex: "#6E8FA6", family: "blue" },
  { id: 23, code: "4333", nameAr: "أوركيد", nameEn: "Orchid", hex: "#B39BB8", family: "purple" },
  { id: 24, code: "5444", nameAr: "مرجاني", nameEn: "Coral", hex: "#D58A7A", family: "red" },
  { id: 25, code: "6555", nameAr: "عسل", nameEn: "Honey", hex: "#D4A45A", family: "gold" },
  { id: 26, code: "7666", nameAr: "خشب", nameEn: "Wood", hex: "#8F6B4E", family: "brown" },
  { id: 27, code: "7999", nameAr: "ليل", nameEn: "Night", hex: "#1F1F1F", family: "black" },
  { id: 28, code: "1333", nameAr: "لؤلؤ", nameEn: "Pearl", hex: "#ECE7DC", family: "white" },
  { id: 29, code: "2444", nameAr: "غابة", nameEn: "Forest", hex: "#5E735F", family: "green" },
  { id: 30, code: "3555", nameAr: "سماء", nameEn: "Sky", hex: "#A9C2D1", family: "blue" },
  { id: 31, code: "4666", nameAr: "موف", nameEn: "Mauve", hex: "#A995A8", family: "purple" },
  { id: 32, code: "5777", nameAr: "طوب", nameEn: "Brick", hex: "#A45E4E", family: "red" },
  { id: 33, code: "6888", nameAr: "قمح", nameEn: "Wheat", hex: "#D2B57E", family: "gold" },
  { id: 34, code: "6999", nameAr: "كocoa", nameEn: "Cocoa", hex: "#6A4C38", family: "brown" },
];

const normalizeHex = (value?: string | null) => {
  const rawHex = value?.toString().trim();

  if (rawHex && /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)) {
    return rawHex.startsWith("#") ? rawHex : `#${rawHex}`;
  }

  return "";
};

const resolveColorImage = (color: Record<string, any>) => {
  const direct = color?.image;
  if (typeof direct === "string" && direct.trim() && direct !== "null") {
    return direct.trim();
  }
  if (direct && typeof direct === "object") {
    const nested = direct.image || direct.url || direct.src;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
  }

  if (!Array.isArray(color?.images)) return "";

  for (const entry of color.images) {
    if (typeof entry === "string" && entry.trim() && entry !== "null") {
      return entry.trim();
    }
    if (entry && typeof entry === "object") {
      const nested = entry.image || entry.url || entry.src;
      if (typeof nested === "string" && nested.trim()) return nested.trim();
    }
  }

  return "";
};

const rgbFromHex = (hex: string) => {
  const value = hex.replace("#", "");

  if (value.length === 3) {
    return {
      r: parseInt(value[0] + value[0], 16),
      g: parseInt(value[1] + value[1], 16),
      b: parseInt(value[2] + value[2], 16),
    };
  }

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
};

export const detectColorFamily = (hex: string): TrendingColorFamily => {
  const normalized = normalizeHex(hex);
  if (!normalized) return "all";

  const { r, g, b } = rgbFromHex(normalized);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (max < 55) return "black";
  if (delta < 18 && max > 200) return "white";
  if (delta < 22 && max < 200) return "brown";

  if (r >= g && r >= b) {
    if (g > 130 && b < 110) return "gold";
    return "red";
  }

  if (g >= r && g >= b) return "green";

  if (b >= r && b >= g) {
    if (r > 120) return "purple";
    return "blue";
  }

  return "brown";
};

const mapApiColor = (color: Record<string, any>): TrendingColorItem => {
  const nameAr = color.name_ar || color.name || color.title || "";
  const nameEn = color.name_en || color.english_name || color.name || nameAr;
  const image = resolveColorImage(color);
  const hexa_num =
    normalizeHex(color.hexa_num) ||
    normalizeHex(color.hex) ||
    normalizeHex(color.color) ||
    null;
  // Prefer real hex; otherwise keep empty so UI can fall back to image only.
  const hex = hexa_num || "";

  return {
    id: color.id,
    code: String(color.number || color.code || color.id || ""),
    nameAr,
    nameEn,
    hex: hex || "#F3F4F6",
    hexa_num,
    family: hexa_num ? detectColorFamily(hexa_num) : "all",
    image: image || undefined,
    isFavorite: Boolean(color.is_favorited || color.is_favorite),
  };
};

export const useTrendingColorsData = () => {
  const axios = useApi();
  const lang = useCookie<string>("lang", { default: () => "ar" });
  const header = ref("");
  const description = ref<string | null>(null);
  const banner = ref("");
  const colors = ref<TrendingColorItem[]>([]);
  const loading = ref(false);
  const usingMock = ref(false);

  const config = computed(() => ({
    headers: {
      ...(useCookie("token").value
        ? { Authorization: `Bearer ${useCookie("token").value}` }
        : {}),
      lang: lang.value || "ar",
    },
  }));

  const resolveApiColors = (data: Record<string, any>) => {
    if (Array.isArray(data?.colors)) {
      return data.colors.map(mapApiColor);
    }

    const list = data?.colors?.data || [];
    if (!Array.isArray(list) || !list.length) {
      return [];
    }

    // Paginated flat color list: { colors: { data: [...], pagination } }
    if (!list[0]?.gradients) {
      return list.map(mapApiColor);
    }

    // Grouped colors with gradients
    return list.flatMap((group: Record<string, any>) =>
      (group.gradients || []).map((gradient: Record<string, any>) =>
        mapApiColor({
          ...gradient,
          name_ar: gradient.name,
          name_en: gradient.english_name || gradient.name,
        }),
      ),
    );
  };

  const fetchTrendingColors = async (
    options: FetchTrendingColorsOptions = {},
  ) => {
    loading.value = true;

    try {
      const endpoint = options.endpoint || "colors?page=1";
      const response = await axios.get(endpoint, config.value);

      if (response.data?.key !== "success") {
        return;
      }

      const responseData = response.data.data || {};
      const apiColors = resolveApiColors(responseData);

      banner.value = responseData.colors_banner || responseData.banner || "";
      header.value =
        responseData.colors_header || responseData.header || "";
      description.value =
        responseData.jotun_colors_center_description ||
        responseData.colors_description ||
        responseData.description ||
        null;

      if (typeof description.value !== "string") {
        description.value = null;
      }

      if (apiColors.length) {
        colors.value = apiColors;
        usingMock.value = false;
      }
    } catch (error) {
      console.error("[trending-colors] failed to load colors", error);
    } finally {
      loading.value = false;
    }
  };

  return {
    header,
    description,
    banner,
    colors,
    loading,
    usingMock,
    fetchTrendingColors,
    mockTrendingColors,
  };
};
