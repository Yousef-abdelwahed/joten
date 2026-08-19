export type ColorTrendRoom = {
  id: number | string;
  image?: string;
  alt?: string;
};

export type ColorTrendItem = {
  id: string;
  nameKey?: string;
  name?: string;
  /** Hex color (#RRGGBB) or image URL (/path or https://...) */
  color: string;
  previewColor: string;
  code: string;
  productPath?: string;
  productEndpointId?: string;
  rooms: ColorTrendRoom[];
};

const isImageColor = (value: string) =>
  value.startsWith("/") ||
  value.startsWith("http://") ||
  value.startsWith("https://") ||
  value.startsWith("data:");

export const resolveColorStyle = (color?: string) => {
  if (!color) {
    return { backgroundColor: "#AFA99C" };
  }

  if (isImageColor(color)) {
    return {
      backgroundImage: `url(${color})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }

  const hex = color.startsWith("#") ? color : `#${color}`;

  return { backgroundColor: hex };
};

const parseHexColor = (color?: string) => {
  if (!color || isImageColor(color)) {
    return null;
  }

  const hex = color.startsWith("#") ? color.slice(1) : color;

  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) {
    return null;
  }

  if (hex.length === 3) {
    return {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
    };
  }

  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
};

/** Returns true when the swatch needs dark text for readable contrast. */
export const isLightBackground = (color?: string) => {
  const rgb = parseHexColor(color);

  if (!rgb) {
    return false;
  }

  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;

  return luminance >= 0.62;
};

export const getContrastTokens = (color?: string, previewColor?: string) => {
  const sampleColor =
    color && isImageColor(color) ? previewColor || color : color;
  const isLight = isLightBackground(sampleColor);

  return {
    isLight,
    text: isLight ? "#172033" : "#ffffff",
    textMuted: isLight ? "rgba(23, 32, 51, 0.72)" : "rgba(255, 255, 255, 0.88)",
    iconBg: isLight ? "rgba(23, 32, 51, 0.08)" : "rgba(255, 255, 255, 0.16)",
    iconBgHover: isLight
      ? "rgba(23, 32, 51, 0.14)"
      : "rgba(255, 255, 255, 0.28)",
    textShadow: isLight ? "none" : "0 1px 2px rgba(0, 0, 0, 0.18)",
    overlay: isLight
      ? "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))"
      : "linear-gradient(180deg, rgba(0,0,0,0.04), rgba(0,0,0,0.1))",
  };
};

const mockColorTrends: ColorTrendItem[] = [
  {
    id: "sage",
    nameKey: "ColorTrends.trends.sage",
    color: "#9AB3A7",
    previewColor: "#9AB3A7",
    code: "235426",
    productPath: "/products",
    rooms: [
      {
        id: 1,
        image:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=720&q=80",
        alt: "hallway",
      },
      {
        id: 2,
        image:
          "https://images.unsplash.com/photo-1556912173-46c336c7fd55?auto=format&fit=crop&w=720&q=80",
        alt: "kitchen",
      },
      {
        id: 3,
        image:
          "https://images.unsplash.com/photo-1618221195710-dd6b41fa6046?auto=format&fit=crop&w=720&q=80",
        alt: "living-room",
      },
      {
        id: 4,
        image:
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=720&q=80",
        alt: "nursery",
      },
      {
        id: 5,
        image:
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=720&q=80",
        alt: "bedroom",
      },
    ],
  },
  {
    id: "sands",
    nameKey: "ColorTrends.trends.sands",
    color: "/images/offer.png",
    previewColor: "#C9B99E",
    code: "198742",
    productPath: "/products",
    rooms: [
      {
        id: 1,
        image:
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=720&q=80",
        alt: "warm-living-room",
      },
      {
        id: 2,
        image:
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=720&q=80",
        alt: "warm-bedroom",
      },
      {
        id: 3,
        image:
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=720&q=80",
        alt: "warm-kitchen",
      },
      {
        id: 4,
        image:
          "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=720&q=80",
        alt: "warm-dining",
      },
    ],
  },
  {
    id: "night-blue",
    nameKey: "ColorTrends.trends.night_blue",
    color: "#3F5876",
    previewColor: "#3F5876",
    code: "774120",
    productPath: "/products",
    rooms: [
      {
        id: 1,
        image:
          "https://images.unsplash.com/photo-1616137467429-859a7a18808d?auto=format&fit=crop&w=720&q=80",
        alt: "blue-bedroom",
      },
      {
        id: 2,
        image:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=720&q=80",
        alt: "blue-hallway",
      },
      {
        id: 3,
        image:
          "https://images.unsplash.com/photo-1618221195710-dd6b41fa6046?auto=format&fit=crop&w=720&q=80",
        alt: "blue-living-room",
      },
      {
        id: 4,
        image:
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=720&q=80",
        alt: "blue-office",
      },
    ],
  },
];

const normalizeHexColor = (value?: string) => {
  const rawHex = value?.toString().trim();

  if (rawHex && /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)) {
    return rawHex.startsWith("#") ? rawHex : `#${rawHex}`;
  }

  return "#AFA99C";
};

const getImageFromValue = (value: any) => {
  if (!value) return "";
  if (typeof value === "string") return value;

  return value.image || value.url || value.path || "";
};

const getColorItemsFromApiGroup = (group: Record<string, any>) => {
  if (Array.isArray(group.colors)) return group.colors;
  if (Array.isArray(group.gradients)) return group.gradients;
  if (Array.isArray(group.data)) return group.data;

  return [];
};

const getRoomsFromApiGroup = (
  group: Record<string, any>,
) => {
  const roomSources =
    group.rooms ||
    group.images ||
    group.gallery ||
    group.sliders ||
    group.banners ||
    [];

  if (!Array.isArray(roomSources) || !roomSources.length) {
    return [];
  }

  const rooms = roomSources
    .map((room: any, index: number) => ({
      id: room.id || index + 1,
      image: getImageFromValue(room),
      alt: room.alt || room.name || group.name || "",
    }))
    .filter((room) => room.image);

  return rooms;
};

const resolveApiGroups = (payload: Record<string, any>) => {
  const data = payload?.data || payload || {};
  const section = data.trendy_colors || data.trending_colors || data;

  if (Array.isArray(section)) return section;
  if (Array.isArray(section.data)) return section.data;
  if (Array.isArray(section.colors?.data)) return section.colors.data;
  if (Array.isArray(section.colors)) return section.colors;

  return [];
};

const mapApiTrend = (
  group: Record<string, any>,
  index: number,
): ColorTrendItem | null => {
  const fallbackTrend = mockColorTrends[index % mockColorTrends.length];
  const colors = getColorItemsFromApiGroup(group);
  const primaryColor = colors[0] || group;
  const rawColor =
    primaryColor.hexa_num ||
    primaryColor.hex ||
    primaryColor.color ||
    group.hexa_num ||
    group.hex ||
    group.color;
  const colorHex = normalizeHexColor(rawColor);
  const image = getImageFromValue(primaryColor.image || group.image);
  const color = image || colorHex;
  const name =
    group.name ||
    group.title ||
    primaryColor.name ||
    primaryColor.name_ar ||
    primaryColor.title ||
    fallbackTrend.name;

  if (!group.id && !name && !rawColor) {
    return null;
  }

  return {
    id: String(group.id || primaryColor.id || index + 1),
    name,
    color,
    previewColor: colorHex,
    code: String(primaryColor.number || primaryColor.code || primaryColor.id || ""),
    productPath: "/color-products",
    productEndpointId: String(primaryColor.id || group.id || ""),
    rooms: getRoomsFromApiGroup(group),
  };
};

export const useColorTrendsData = () => {
  const axios = useApi();
  const lang = useCookie<string>("lang", { default: () => "ar" });
  const trends = ref<ColorTrendItem[]>([...mockColorTrends]);
  const activeTrendId = ref(mockColorTrends[0]?.id || "");
  const loading = ref(false);

  const activeTrend = computed(
    () =>
      trends.value.find((trend) => trend.id === activeTrendId.value) ||
      trends.value[0],
  );

  const setActiveTrend = (id: string) => {
    activeTrendId.value = id;
  };

  const config = computed(() => ({
    headers: {
      ...(useCookie("token").value
        ? { Authorization: `Bearer ${useCookie("token").value}` }
        : {}),
      lang: lang.value || "ar",
    },
  }));

  const fetchColorTrends = async (endpoint = "trendy-colors") => {
    loading.value = true;

    try {
      const response = await axios.get(endpoint, config.value);

      if (response.data?.key !== "success") {
        trends.value = [];
        activeTrendId.value = "";
        return;
      }

      const mappedTrends = resolveApiGroups(response.data)
        .map(mapApiTrend)
        .filter(Boolean) as ColorTrendItem[];

      trends.value = mappedTrends;
      activeTrendId.value = mappedTrends[0]?.id || "";
    } catch (error) {
      trends.value = [];
      activeTrendId.value = "";
      console.error("[color-trends] failed to load trends", error);
    } finally {
      loading.value = false;
    }
  };

  return {
    trends,
    activeTrendId,
    activeTrend,
    loading,
    setActiveTrend,
    fetchColorTrends,
    resolveColorStyle,
    getContrastTokens,
  };
};
