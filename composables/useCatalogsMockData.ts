export type CatalogCategory = "interior" | "exterior" | "colors";

export type CatalogItem = {
  id: number;
  category: CatalogCategory;
  gradient: string;
  headerTitle: string;
  title: string;
  description: string;
  isFavorite: boolean;
  createdAt: string;
};

const catalogItems: CatalogItem[] = [
  {
    id: 1,
    category: "interior",
    gradient: "linear-gradient(135deg, #b8860b 0%, #e6c65a 100%)",
    headerTitle: "الباقة الداخلية",
    title: "كتالوج موضة ألوان 2026/2025",
    description:
      "مجموعة ألوان مستوحاة من الطبيعة والأرض، تجمع بين الدفء والأناقة. اكتشف أحدث صيحات الألوان لعام 2025/2026.",
    isFavorite: false,
    createdAt: "2024-06-01",
  },
  {
    id: 2,
    category: "exterior",
    gradient: "linear-gradient(135deg, #7a5c1e 0%, #c49a3c 100%)",
    headerTitle: "الواجهات الخارجية",
    title: "كتالوج الدهانات الخارجية",
    description:
      "دهانات مقاومة للعوامل الجوية توفر حماية طويلة الأمد للواجهات الخارجية.",
    isFavorite: true,
    createdAt: "2024-05-20",
  },
  {
    id: 3,
    category: "colors",
    gradient: "linear-gradient(135deg, #4f6f52 0%, #8aab6e 100%)",
    headerTitle: "كتالوج الألوان الطبيعية",
    title: "مجموعة ألوان الطبيعة",
    description:
      "تشكيلة ألوان مستوحاة من الطبيعة تضيف لمسة من الهدوء والجمال لمساحاتك.",
    isFavorite: false,
    createdAt: "2024-05-10",
  },
  {
    id: 4,
    category: "interior",
    gradient: "linear-gradient(135deg, #2f4858 0%, #5b8ba8 100%)",
    headerTitle: "مجموعة المودرن",
    title: "كتالوج المودرن والمعاصر",
    description:
      "ألوان عصرية تناسب التصاميم الحديثة وتمنح منزلك مظهراً أنيقاً ومعاصراً.",
    isFavorite: false,
    createdAt: "2024-04-28",
  },
  {
    id: 5,
    category: "colors",
    gradient: "linear-gradient(135deg, #6b2d3a 0%, #a64d5e 100%)",
    headerTitle: "الألوان الكلاسيكية",
    title: "تشكيلة الألوان الكلاسيكية",
    description:
      "مجموعة من الألوان الكلاسيكية الخالدة التي تناسب جميع أنماط الديكور.",
    isFavorite: false,
    createdAt: "2024-04-15",
  },
  {
    id: 6,
    category: "interior",
    gradient: "linear-gradient(135deg, #3d3d3d 0%, #707070 100%)",
    headerTitle: "كتالوج 2024",
    title: "كتالوج الشركة الرئيسي 2024",
    description:
      "الكتالوج الشامل لجميع منتجات وخدمات شركة الأصباغ العربية لعام 2024.",
    isFavorite: true,
    createdAt: "2024-04-01",
  },
  {
    id: 7,
    category: "exterior",
    gradient: "linear-gradient(135deg, #1f4e79 0%, #4a86b5 100%)",
    headerTitle: "حماية الواجهات",
    title: "كتالوج دهانات الحماية الخارجية",
    description:
      "حلول دهانات متخصصة للحماية من الرطوبة والأشعة فوق البنفسجية والتشققات.",
    isFavorite: false,
    createdAt: "2024-03-22",
  },
  {
    id: 8,
    category: "colors",
    gradient: "linear-gradient(135deg, #5c4d7d 0%, #8e7bb8 100%)",
    headerTitle: "درجات الباستيل",
    title: "كتالوج ألوان الباستيل",
    description:
      "درجات لونية ناعمة ومريحة للعين مثالية للغرف والمساحات الهادئة.",
    isFavorite: false,
    createdAt: "2024-03-10",
  },
  {
    id: 9,
    category: "interior",
    gradient: "linear-gradient(135deg, #8b4513 0%, #cd853f 100%)",
    headerTitle: "لمسات دافئة",
    title: "كتالوج الألوان الدافئة",
    description:
      "ألوان دافئة تضيف إحساساً بالراحة والدفء لغرف المعيشة وغرف النوم.",
    isFavorite: false,
    createdAt: "2024-02-18",
  },
  {
    id: 10,
    category: "interior",
    gradient: "linear-gradient(135deg, #00695c 0%, #26a69a 100%)",
    headerTitle: "مجموعة الصيف",
    title: "كتالوج ألوان الصيف 2024",
    description:
      "تشكيلة منعشة من الألوان الزاهية المثالية للمساحات المفتوحة والحدائق.",
    isFavorite: false,
    createdAt: "2024-02-01",
  },
  {
    id: 11,
    category: "exterior",
    gradient: "linear-gradient(135deg, #455a64 0%, #78909c 100%)",
    headerTitle: "الواجهات الحجرية",
    title: "كتالوج تأثيرات الحجر",
    description:
      "دهانات بتأثيرات حجرية واقعية للواجهات والأسوار والمباني التجارية.",
    isFavorite: false,
    createdAt: "2024-01-20",
  },
  {
    id: 12,
    category: "colors",
    gradient: "linear-gradient(135deg, #ad1457 0%, #ec407a 100%)",
    headerTitle: "ألوان جريئة",
    title: "كتالوج الألوان الجريئة",
    description:
      "ألوان جريئة ومميزة لمن يبحث عن لمسة فريدة وجاذبة في التصميم الداخلي.",
    isFavorite: false,
    createdAt: "2024-01-05",
  },
];

export type CatalogPage = {
  id: number;
  thumbnailColor: string;
  leftAccent: string;
  leftBackground: string;
  colorCode?: string;
  colorName?: string;
  rightTitle: string;
  rightSubtitle: string;
  swatches: string[];
  rightDescription: string;
};

export type CatalogDetail = CatalogItem & {
  breadcrumbTitle: string;
  longDescription: string;
  totalPages: number;
  pages: CatalogPage[];
};

const defaultSwatches = ["#d8c3a5", "#c4a574", "#a67c52", "#8b5a2b", "#5c3d2e"];

const buildCatalogPages = (
  totalPages: number,
  theme: { thumbnailColor: string; leftAccent: string; leftBackground: string },
): CatalogPage[] =>
  Array.from({ length: totalPages }, (_, index) => {
    const pageNumber = index + 1;

    return {
      id: pageNumber,
      thumbnailColor: theme.thumbnailColor,
      leftAccent: theme.leftAccent,
      leftBackground: theme.leftBackground,
      colorCode: pageNumber === 1 ? "0786" : undefined,
      colorName: pageNumber === 1 ? "Warm Earth" : undefined,
      rightTitle: pageNumber === 1 ? "موضة الألوان" : `صفحة ${pageNumber}`,
      rightSubtitle:
        pageNumber === 1 ? "مجموعة ألوان العام" : "كتالوج الألوان",
      swatches: defaultSwatches,
      rightDescription:
        pageNumber === 1
          ? "مجموعة ألوان مستوحاة من الطبيعة والأرض، تجمع بين الدفء والأناقة لتناسب المساحات الداخلية والخارجية."
          : "استكشف المزيد من درجات الألوان والتوليفات المقترحة في هذا الكتالوج.",
    };
  });

const catalogDetails: Record<number, Omit<CatalogDetail, keyof CatalogItem>> = {
  1: {
    breadcrumbTitle: "كتالوج موضة 2025",
    longDescription:
      "مجموعة ألوان مستوحاة من الطبيعة والأرض، تجمع بين الدفء والأناقة. اكتشف أحدث صيحات الألوان لعام 2025/2026.",
    totalPages: 20,
    pages: buildCatalogPages(20, {
      thumbnailColor: "#d8c3a5",
      leftAccent: "#8b5a2b",
      leftBackground: "#f3eadf",
    }),
  },
};

const getCatalogDetail = (item: CatalogItem): CatalogDetail => {
  const detail = catalogDetails[item.id];

  if (detail) {
    return { ...item, ...detail };
  }

  return {
    ...item,
    breadcrumbTitle: item.title,
    longDescription: item.description,
    totalPages: 5,
    pages: buildCatalogPages(5, {
      thumbnailColor: "#d0d5dd",
      leftAccent: "#667085",
      leftBackground: "#f2f4f7",
    }),
  };
};

export const useCatalogsMockData = () => {
  const items = ref<CatalogItem[]>(
    catalogItems.map((item) => ({ ...item })),
  );

  const toggleFavorite = (id: number) => {
    const target = items.value.find((item) => item.id === id);
    if (target) {
      target.isFavorite = !target.isFavorite;
    }
  };

  const getCatalogById = (id: number | string) => {
    const catalogId = Number(id);
    const item = items.value.find((entry) => entry.id === catalogId);
    return item ? getCatalogDetail(item) : null;
  };

  return {
    items,
    toggleFavorite,
    getCatalogById,
  };
};
