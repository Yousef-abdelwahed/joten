export function useProductPromoWidgets({
  installmentData,
  currentInstallmentType,
  Dialog_installment,
  product,
  loading,
  totalPrice,
  basePrice,
  locale,
  route,
  axios,
  config,
  isLoggedIn,
}) {
// Get current installment plans based on selected type
const currentInstallmentPlans = computed(() => {
  if (!installmentData.value) return [];

  if (currentInstallmentType.value === "tabby") {
    return installmentData.value.tabby?.plans || [];
  } else if (currentInstallmentType.value === "tamara") {
    return installmentData.value.tamara?.plans || [];
  }

  return [];
});

// Function to fetch installment data
const fetchInstallmentData = async () => {
  try {
    const url = `installments-data/${route.params.id}`;
    const response = isLoggedIn.value
      ? await axios.get(url, config.value)
      : await axios.get(url);
    if (response.data.key === "success") {
      installmentData.value = response.data.data;
    }
  } catch (error) {
    console.error("Error fetching installment data:", error);
  }
};

// Initialize Tabby Official Promo Snippet
const initTabbyPromo = () => {
  if (!product.value?.min_price) return;

  // Load script once
  if (
    !document.querySelector(
      'script[src="https://checkout.tabby.ai/tabby-promo.js"]',
    )
  ) {
    const script = document.createElement("script");
    script.src = "https://checkout.tabby.ai/tabby-promo.js";
    script.onload = () => renderTabbyPromo();
    document.head.appendChild(script);
  } else {
    renderTabbyPromo();
  }
};

// Key used to force re-mount of the official Tabby Promo element when price changes
const tabbyPromoKey = ref(0);
const showTabbyPromoWidget = ref(false);

const widgetHasVisibleContent = (el) => {
  if (!el || typeof window === "undefined") return false;

  const children = Array.from(el.children || []);
  if (!children.length) return false;

  return children.some((child) => {
    const childStyle = window.getComputedStyle(child);
    if (
      childStyle.display === "none" ||
      childStyle.visibility === "hidden" ||
      childStyle.opacity === "0"
    ) {
      return false;
    }

    const text = (child.textContent || "").trim();
    return child.offsetHeight > 10 || text.length > 0;
  });
};

const syncPromoVisibility = async () => {
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve, 450));

  showTabbyPromoWidget.value = widgetHasVisibleContent(
    document.getElementById("TabbyPromo"),
  );
  showTamaraPromoWidget.value = widgetHasVisibleContent(
    document.getElementById("TamaraPromoPDP"),
  );
};

const renderTabbyPromo = () => {
  nextTick(async () => {
    const el = document.getElementById("TabbyPromo");
    if (!el) {
      showTabbyPromoWidget.value = false;
      return;
    }
    if (typeof window === "undefined" || !window.TabbyPromo) {
      showTabbyPromoWidget.value = false;
      return;
    }

    const price = totalPrice.value || basePrice.value || 0;

    if (!TabbyPromo) {
      console.warn(
        "Tabby Promo script loaded, but TabbyPromo is not available as a constructor.",
      );
      showTabbyPromoWidget.value = false;
      return;
    }

    try {
      new TabbyPromo({
        selector: "#TabbyPromo",
        currency: "SAR",
        price: price.toFixed(2),
        lang: locale.value === "ar" ? "ar" : "en",
        source: "product",
        publicKey: "pk_97b0ae8d-2841-46f1-86b6-4535c38c451d",
        merchantCode: "Joten1",
      });
      await syncPromoVisibility();
    } catch (error) {
      console.error("Tabby Promo init error:", error);
      showTabbyPromoWidget.value = false;
    }
  });
};

const TAMARA_PUBLIC_KEY = "4fcef6a9-54ce-4033-87d3-bc1c8989f82d";

// Key used to force re-mount of the Tamara promo element when price/locale changes
const tamaraPromoKey = ref(0);
const showTamaraPromoWidget = ref(false);
let lastPromoSignature = "";
let pendingPromoRefresh = null;

const refreshProductPromoWidgets = async ({ force = false } = {}) => {
  if (loading.value || !product.value?.min_price) return;

  const amount = Number(totalPrice.value || basePrice.value || 0);
  if (!amount || amount <= 0) return;

  const signature = [
    product.value?.id || route.params.id || "",
    amount.toFixed(2),
    locale.value === "ar" ? "ar" : "en",
  ].join(":");

  if (!force && signature === lastPromoSignature) return;
  if (pendingPromoRefresh) return pendingPromoRefresh;

  pendingPromoRefresh = (async () => {
    showTabbyPromoWidget.value = false;
    showTamaraPromoWidget.value = false;
    tabbyPromoKey.value += 1;
    tamaraPromoKey.value += 1;
    await nextTick();
    initTabbyPromo();
    await initTamaraPromoPDP();
    await syncPromoVisibility();
    lastPromoSignature = signature;
  })().finally(() => {
    pendingPromoRefresh = null;
  });

  return pendingPromoRefresh;
};

const loadTamaraScriptPDP = () => {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }
    if (window.TamaraWidgetV2) {
      resolve();
      return;
    }
    if (
      document.querySelector(
        'script[src="https://cdn.tamara.co/widget-v2/tamara-widget.js"]',
      )
    ) {
      const interval = setInterval(() => {
        if (window.TamaraWidgetV2) {
          clearInterval(interval);
          resolve();
        }
      }, 50);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.tamara.co/widget-v2/tamara-widget.js";
    script.onload = () => {
      if (window.TamaraWidgetV2) {
        resolve();
        return;
      }
      const interval = setInterval(() => {
        if (window.TamaraWidgetV2) {
          clearInterval(interval);
          resolve();
        }
      }, 50);
    };
    document.head.appendChild(script);
  });
};

const initTamaraPromoPDP = async () => {
  if (typeof window === "undefined") {
    showTamaraPromoWidget.value = false;
    return;
  }
  if (loading.value) {
    showTamaraPromoWidget.value = false;
    return;
  }

  const amount = Number(totalPrice.value || basePrice.value || 0);
  if (!amount || amount <= 0) {
    showTamaraPromoWidget.value = false;
    return;
  }

  const amountValue = amount.toFixed(2);
  const currency = "SAR";

  window.tamaraWidgetConfig = {
    publicKey: TAMARA_PUBLIC_KEY,
    lang: locale.value === "ar" ? "ar" : "en",
    country: "SA",
    amount: amountValue,
    currency,
  };

  await loadTamaraScriptPDP();
  await nextTick();
  const el = document.getElementById("TamaraPromoPDP");
  if (!el) {
    showTamaraPromoWidget.value = false;
    return;
  }

  const existingWidget = el.querySelector("tamara-widget");
  if (existingWidget) {
    existingWidget.setAttribute("amount", amountValue);
    existingWidget.setAttribute("currency", currency);
    existingWidget.setAttribute("inline-type", "2");
    existingWidget.setAttribute("type", "tamara-summary");
    window.TamaraWidgetV2?.refresh?.();
    return;
  }

  el.innerHTML = "";
  try {
    const widget = document.createElement("tamara-widget");
    widget.setAttribute("type", "tamara-summary");
    widget.setAttribute("inline-type", "2");
    widget.setAttribute("amount", amountValue);
    widget.setAttribute("currency", currency);
    el.appendChild(widget);
    window.TamaraWidgetV2?.refresh?.();
  } catch (e) {
    console.error("Tamara PDP init error:", e);
    showTamaraPromoWidget.value = false;
  }
};


// Function to open installment dialog
const openInstallmentDialog = (type) => {
  currentInstallmentType.value = type;
  Dialog_installment.value = true;
};


  const refreshInstallmentsForPrice = async (newPrice, oldPrice) => {
    if (!newPrice || newPrice === oldPrice) return;

    try {
      const url = `installments-data/${route.params.id}?price=${newPrice}`;
      const response = isLoggedIn.value
        ? await axios.get(url, config.value)
        : await axios.get(url);

      if (response.data.key === "success") {
        installmentData.value = response.data.data;
      }
    } catch (error) {
      console.error("Error updating installments:", error);
    }

    await refreshProductPromoWidgets();
  };

  watch(totalPrice, async (newPrice, oldPrice) => {
    await refreshInstallmentsForPrice(newPrice, oldPrice);
  });

  watch(locale, async () => {
    await refreshProductPromoWidgets();
  });

  return {
    currentInstallmentPlans,
    fetchInstallmentData,
    initTabbyPromo,
    tabbyPromoKey,
    tamaraPromoKey,
    showTabbyPromoWidget,
    showTamaraPromoWidget,
    renderTabbyPromo,
    TAMARA_PUBLIC_KEY,
    refreshProductPromoWidgets,
    loadTamaraScriptPDP,
    initTamaraPromoPDP,
    openInstallmentDialog,
  };
}
