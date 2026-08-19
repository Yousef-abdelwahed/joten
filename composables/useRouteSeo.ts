const seoDescriptions = {
  ar: {
    default:
      "شركة الأصباغ العربية تقدم حلول دهانات احترافية بجودة عالية وثبات ألوان يدوم، مع منتجات وخدمات تناسب المنازل والمشاريع في المملكة.",
    home: "تسوق دهانات وألوان وخدمات شركة الأصباغ العربية، واكتشف المنتجات المميزة، الأقسام، الألوان الأكثر مبيعا، وخدمات الدهان الاحترافية.",
    products:
      "استعرض منتجات الدهانات والطلاءات من شركة الأصباغ العربية مع تفاصيل الأسعار، المواصفات، المميزات، وخيارات الطلب.",
    productDetails:
      "تعرف على تفاصيل المنتج، المواصفات، المستندات الفنية، التقييمات، وخيارات الشراء من شركة الأصباغ العربية.",
    colors:
      "اكتشف كتالوج ألوان شركة الأصباغ العربية واختر درجات الدهانات المناسبة لمنزلك أو مشروعك.",
    trendingColors:
      "استكشف ألواننا الرائجة واختر درجات الدهانات المناسبة لمنزلك أو مشروعك.",
    colorDetails:
      "استعرض تفاصيل درجة اللون، الصورة، الرقم، والمنتجات المرتبطة بها من شركة الأصباغ العربية.",
    categories:
      "تصفح أقسام الدهانات والطلاءات حسب الاستخدام، السطح، ونوع المشروع.",
    askingService:
      "اطلب خدمة الدهان أو الاستشارة من شركة الأصباغ العربية وحدد المنطقة والموعد وبيانات التواصل بسهولة.",
    contact:
      "تواصل مع شركة الأصباغ العربية للاستفسارات، الطلبات، الدعم، ومشاركة تجربتك معنا.",
    about:
      "تعرف على شركة الأصباغ العربية، خبراتها، خدماتها، وحلول الدهانات التي تقدمها للسوق السعودي.",
    articles:
      "اقرأ مقالات ونصائح شركة الأصباغ العربية حول الدهانات، الألوان، التشطيبات، وتحسين المساحات.",
    faq: "إجابات على الأسئلة الشائعة حول منتجات وخدمات شركة الأصباغ العربية وطرق الطلب والدفع.",
    terms:
      "اطلع على الشروط والأحكام الخاصة باستخدام متجر وخدمات شركة الأصباغ العربية.",
    cart: "راجع سلة مشترياتك وأكمل طلب منتجات الدهانات من شركة الأصباغ العربية.",
    account:
      "إدارة الحساب، الطلبات، العناوين، المحفظة، الإشعارات، والمفضلة في متجر شركة الأصباغ العربية.",
  },
  en: {
    default:
      "Arabian Paints Company offers professional paint solutions, durable colors, products, and services for homes and projects across Saudi Arabia.",
    home: "Shop Arabian Paints products, colors, and services, and discover featured products, categories, best-selling colors, and professional painting services.",
    products:
      "Browse Arabian Paints products with prices, specifications, features, and ordering options.",
    productDetails:
      "View product details, specifications, technical documents, reviews, and purchase options from Arabian Paints.",
    colors:
      "Explore Arabian Paints color catalog and choose paint shades for your home or project.",
    trendingColors:
      "Explore Arabian Paints trending colors and choose paint shades for your home or project.",
    colorDetails:
      "View color details, images, numbers, and related products from Arabian Paints.",
    categories:
      "Browse paint and coating categories by use, surface, and project type.",
    askingService:
      "Request a painting service or consultation from Arabian Paints and choose your area, appointment, and contact details.",
    contact:
      "Contact Arabian Paints for inquiries, requests, support, and feedback.",
    about:
      "Learn about Arabian Paints Company, its expertise, services, and paint solutions for the Saudi market.",
    articles:
      "Read Arabian Paints articles and tips about paints, colors, finishes, and improving spaces.",
    faq: "Find answers to common questions about Arabian Paints products, services, ordering, and payment.",
    terms:
      "Read the terms and conditions for using Arabian Paints store and services.",
    cart: "Review your cart and complete your Arabian Paints product order.",
    account:
      "Manage your account, orders, addresses, wallet, notifications, and favorites at Arabian Paints.",
  },
};

const getRouteSeoKey = (path = "") => {
  path = stripLocaleFromPath(path);

  if (path === "/") return "home";
  if (path.startsWith("/products/") && path !== "/products/index")
    return "productDetails";
  if (
    path === "/products" ||
    path === "/products/index" ||
    path === "/jotun-experts" ||
    path.startsWith("/category/") ||
    path.startsWith("/subcategory/")
  ) {
    return "products";
  }
  if (path.startsWith("/colors/catalogs/") && path !== "/colors/catalogs")
    return "colors";
  if (path.startsWith("/colors/") && path !== "/colors/catalogs")
    return "colorDetails";
  if (
    path === "/colors" ||
    path === "/colors/catalogs" ||
    path === "/best-selling-color" ||
    path === "/BestSellingColor" ||
    path === "/colors/trending"
  ) {
    return path === "/best-selling-color" ||
      path === "/BestSellingColor" ||
      path === "/colors/trending"
      ? "trendingColors"
      : "colors";
  }
  if (path === "/categories") return "categories";
  if (path === "/Askingservice") return "askingService";
  if (path === "/contact-us" || path === "/contactUs" || path === "/contactUS") return "contact";
  if (path === "/about-site" || path === "/aboutSite") return "about";
  if (path.startsWith("/articles") || path.startsWith("/articales")) return "articles";
  if (path === "/faq") return "faq";
  if (path === "/terms") return "terms";
  if (path === "/cart") return "cart";
  if (
    path.startsWith("/profile") ||
    path.startsWith("/my") ||
    path.startsWith("/wallet") ||
    path.startsWith("/favourites") ||
    path.startsWith("/settings") ||
    path.startsWith("/notification")
  ) {
    return "account";
  }

  return "default";
};

export const useRouteSeo = () => {
  const route = useRoute();
  const langCookie = useCookie("lang");

  const currentLocale = computed(() =>
    langCookie.value === "en" ? "en" : "ar",
  );
  const description = computed(() => {
    const localeDescriptions =
      seoDescriptions[currentLocale.value] || seoDescriptions.ar;
    return (
      localeDescriptions[getRouteSeoKey(route.path)] ||
      localeDescriptions.default
    );
  });

  return {
    description,
  };
};
