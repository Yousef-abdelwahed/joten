import { useCookie } from "#app";
import { useGuestUser } from "~/composables/useGuestUser";
import {
  appendGuestIdToFormData,
  withGuestIdQuery,
} from "~/composables/useRequestIdentity";
import { resolveRequestLang } from "~/composables/useRequestLocale";
import { fetchApiData } from "~/composables/useApiFetch";
import { useI18n } from "vue-i18n";

const normalizePart = (value) => {
  if (value === null || value === undefined || value === "") return "";
  return String(value).trim().toLowerCase();
};

/**
 * Build a stable cart-config key for success-state matching.
 * Prefer numeric/string IDs; fall back to display labels from cart lines.
 */
export const buildCartConfigKey = ({
  productId,
  colorId = "",
  sizeId = "",
  standardId = "",
  colorLabel = "",
  sizeLabel = "",
  standardLabel = "",
} = {}) => {
  const id = normalizePart(productId);
  if (!id) return "";

  const color = normalizePart(colorId) || normalizePart(colorLabel);
  const size = normalizePart(sizeId) || normalizePart(sizeLabel);
  const standard = normalizePart(standardId) || normalizePart(standardLabel);

  if (color || size) {
    return `${id}|c:${color}|s:${size}`;
  }

  if (standard) {
    return `${id}|st:${standard}`;
  }

  return `${id}|base`;
};

export const productHasConfigurableOptions = (product) => {
  if (!product) return false;

  // Multi products always need color/size before add-to-cart.
  if (product.type === "multi") return true;

  if (product.type === "simple") {
    return Boolean(product.standards?.length);
  }

  // Listing cards may omit type — caller should fetch details first.
  if (!product.type) return null;

  return false;
};

export const cartItemToConfigKey = (item) => {
  if (!item) return "";

  const productId = item.product_id || item.product?.id || item.id;
  return buildCartConfigKey({
    productId,
    colorId:
      item.product_color_id || item.color_id || item.product_color?.id || "",
    sizeId: item.product_size_id || item.size_id || item.product_size?.id || "",
    standardId:
      item.product_standard_id ||
      item.standard_id ||
      item.product_standard?.id ||
      "",
    colorLabel: item.color || item.color_name || "",
    sizeLabel: item.size || item.size_name || "",
    standardLabel: item.standard || item.standard_name || "",
  });
};

export const formatSizeLabel = (size) => {
  if (!size) return "";
  const parts = [size.unit, size.size, size.size_ltr].filter(Boolean);
  if (parts.length) return parts.join(" ").replace(/\s+/g, " ").trim();
  return size.name || size.title || "";
};

export function useProductQuickAdd() {
  const axios = useApi();
  const tokenCookie = useCookie("token");
  const { getGuestId } = useGuestUser();
  const { cartVal, syncCartCountFromApi, fetchCartPageOne, invalidateCartPageOneCache } =
    useCartCount();
  const { errorToast } = toastMsg();
  const { t } = useI18n({ useScope: "global" });

  const buildHeaders = () => {
    const headers = { lang: resolveRequestLang() };
    if (tokenCookie.value) {
      headers.Authorization = `Bearer ${tokenCookie.value}`;
    }
    return { headers };
  };

  const isExplicitApiError = (payload) =>
    ["error", "exception", "blocked", "unauthenticated"].includes(
      String(payload?.key || payload?.status || "").toLowerCase(),
    );

  const isSuccessfulApiResponse = (res) => {
    const payload = res?.data || {};
    const responseKey = String(
      payload.key || payload.status || "",
    ).toLowerCase();
    if (responseKey === "success" || payload.success === true) return true;
    return (
      res?.status >= 200 && res?.status < 300 && !isExplicitApiError(payload)
    );
  };

  const fetchProductDetails = async (productId) => {
    if (!productId) return null;

    const { data, error } = await fetchApiData(
      `product-details/${productId}`,
      buildHeaders(),
    );

    if (error || data?.key !== "success") {
      return null;
    }

    return data?.data || null;
  };

  const fetchCartConfigKeys = async () => {
    const { data, error } = await fetchCartPageOne();

    if (!data && !error) {
      return new Set();
    }

    if (error || data?.key !== "success") {
      return new Set();
    }

    const items = data?.data?.products?.data || [];
    const keys = new Set();

    for (const item of items) {
      const key = cartItemToConfigKey(item);
      if (key) keys.add(key);

      // Also keep a product-level key for no-option products.
      const productId = item.product_id || item.product?.id;
      if (productId && !item.color && !item.size && !item.standard) {
        keys.add(buildCartConfigKey({ productId }));
      }
    }

    const count =
      data?.data?.products?.pagination?.total_items ?? items.length ?? 0;
    cartVal.value = Number(count) || 0;

    return keys;
  };

  const addConfiguredProductToCart = async ({
    productId,
    type,
    quantity = 1,
    colorId,
    sizeId,
    standardId,
  }) => {
    if (!productId) {
      errorToast(t("validation.general_error"));
      return { ok: false };
    }

    const fd = new FormData();
    fd.append("product_id", productId);
    fd.append("quantity", String(quantity || 1));

    if (type === "multi") {
      if (!colorId || !sizeId) {
        errorToast(t("Products.select_color_and_size"));
        return { ok: false };
      }
      fd.append("product_color_id", colorId);
      fd.append("product_size_id", sizeId);
    } else if (type === "simple" && standardId) {
      fd.append("product_standard_id", standardId);
    }

    let url = "add-to-cart";
    if (!tokenCookie.value) {
      const guestId = await getGuestId();
      if (!guestId) {
        errorToast(t("validation.general_error"));
        return { ok: false };
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    try {
      const res = await axios.post(url, fd, buildHeaders());
      if (!isSuccessfulApiResponse(res)) {
        errorToast(res?.data?.msg || t("validation.general_error"));
        return { ok: false, message: res?.data?.msg };
      }

      cartVal.value = Number(cartVal.value || 0) + 1;
      invalidateCartPageOneCache();

      const configKey = buildCartConfigKey({
        productId,
        colorId: type === "multi" ? colorId : "",
        sizeId: type === "multi" ? sizeId : "",
        standardId: type === "simple" ? standardId : "",
      });

      return { ok: true, configKey, message: res?.data?.msg };
    } catch (error) {
      console.error("Quick add to cart failed:", error);
      errorToast(error?.response?.data?.msg || t("validation.general_error"));
      return { ok: false };
    }
  };

  const updateMinPrice = async (productId, params = {}) => {
    const query = new URLSearchParams();
    if (params.colorId) query.set("color_id", params.colorId);
    if (params.sizeId) query.set("size_id", params.sizeId);
    if (params.standardId) query.set("standard_id", params.standardId);

    const qs = query.toString();
    const url = `render-min-price/${productId}${qs ? `?${qs}` : ""}`;

    try {
      const res = await axios.get(url, buildHeaders());
      if (res?.data?.key === "success") {
        return res.data.data || {};
      }
    } catch (error) {
      console.error("Quick add price update failed:", error);
    }

    return null;
  };

  const searchProductColors = async (productId, query) => {
    if (!productId || !query?.trim()) return [];

    try {
      const res = await axios.get(
        `product-details/${productId}?color_search=${encodeURIComponent(query.trim())}`,
        buildHeaders(),
      );
      if (res?.data?.key === "success") {
        return res.data.data?.color_search?.data || [];
      }
    } catch (error) {
      console.error("Quick add color search failed:", error);
    }

    return [];
  };

  return {
    buildCartConfigKey,
    productHasConfigurableOptions,
    cartItemToConfigKey,
    formatSizeLabel,
    fetchProductDetails,
    fetchCartConfigKeys,
    addConfiguredProductToCart,
    updateMinPrice,
    searchProductColors,
    syncCartCountFromApi,
    cartVal,
  };
}
