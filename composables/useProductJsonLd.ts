/**
 * Build Schema.org Product JSON-LD for product detail pages.
 */
import { useI18n } from "vue-i18n";
import { stripJsonLdHtml } from "~/composables/useJsonLd";

type JsonLdProductSource =
  | {
      id?: string | number | null;
      name?: string | null;
      description?: string | null;
      meta_description?: string | null;
      sku?: string | null;
      image?: string | null;
      images?: Array<{ image?: string | null } | string | null> | null;
      currency?: string | null;
      min_price?: string | number | null;
      price_before_discount_with_vat?: string | number | null;
      quantity?: string | number | null;
      category_name?: string | null;
      sub_category_name?: string | null;
      gloss_degree?: string | null;
      spreading_rate?: string | number | null;
      brands?: Array<{ name?: string | null } | null> | null;
      brand?: { name?: string | null } | string | null;
      features?: Array<{ name?: string | null } | string | null> | null;
      sizes?: Array<{
        price?: string | number | null;
        currency?: string | null;
        is_min_price?: boolean | null;
        size?: string | null;
        unit?: string | null;
      } | null> | null;
    }
  | null
  | undefined;

const parsePrice = (value: unknown) => {
  if (value == null || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) {
    return Number(value.toFixed(2));
  }

  const match = String(value).match(/[\d,]+\.?\d*/);
  if (!match) return null;

  const parsed = Number.parseFloat(match[0].replace(/,/g, ""));
  return Number.isFinite(parsed) ? Number(parsed.toFixed(2)) : null;
};

const toCurrencyCode = (currency: unknown) => {
  const value = String(currency || "")
    .trim()
    .toLowerCase();
  if (!value) return "SAR";

  if (
    value === "sar" ||
    value.includes("riyal") ||
    value.includes("ريال") ||
    value.includes("saudi")
  ) {
    return "SAR";
  }

  if (/^[a-z]{3}$/i.test(value)) {
    return value.toUpperCase();
  }

  return "SAR";
};

const collectImages = (product: JsonLdProductSource) => {
  const urls: string[] = [];
  const push = (url: unknown) => {
    const value = String(url || "").trim();
    if (value && !urls.includes(value)) {
      urls.push(value);
    }
  };

  push(product?.image);

  for (const item of product?.images || []) {
    if (typeof item === "string") {
      push(item);
    } else {
      push(item?.image);
    }
  }

  return urls;
};

const resolveBrandName = (product: JsonLdProductSource) => {
  if (typeof product?.brand === "string" && product.brand.trim()) {
    return product.brand.trim();
  }

  if (
    product?.brand &&
    typeof product.brand === "object" &&
    product.brand.name
  ) {
    return String(product.brand.name).trim();
  }

  const firstBrand = product?.brands?.find((brand) => brand?.name)?.name;
  return firstBrand ? String(firstBrand).trim() : "";
};

const resolvePrice = (
  product: JsonLdProductSource,
  selectedSize?: {
    price?: string | number | null;
    currency?: string | null;
  } | null,
) => {
  const selectedPrice = parsePrice(selectedSize?.price);
  if (selectedPrice != null) {
    return {
      price: selectedPrice,
      currency: toCurrencyCode(selectedSize?.currency || product?.currency),
    };
  }

  const minSize =
    product?.sizes?.find((size) => size?.is_min_price) || product?.sizes?.[0];
  const minSizePrice = parsePrice(minSize?.price);
  if (minSizePrice != null) {
    return {
      price: minSizePrice,
      currency: toCurrencyCode(minSize?.currency || product?.currency),
    };
  }

  return {
    price: parsePrice(product?.min_price),
    currency: toCurrencyCode(product?.currency),
  };
};

const buildAdditionalProperties = (product: JsonLdProductSource) => {
  const properties: Array<{
    "@type": "PropertyValue";
    name: string;
    value: string;
  }> = [];

  for (const feature of product?.features || []) {
    const name =
      typeof feature === "string"
        ? feature.trim()
        : String(feature?.name || "").trim();
    if (!name) continue;

    properties.push({
      "@type": "PropertyValue",
      name: "Feature",
      value: name,
    });
  }

  if (product?.gloss_degree) {
    properties.push({
      "@type": "PropertyValue",
      name: "Gloss degree",
      value: String(product.gloss_degree),
    });
  }

  if (
    product?.spreading_rate != null &&
    String(product.spreading_rate).trim() !== ""
  ) {
    properties.push({
      "@type": "PropertyValue",
      name: "Spreading rate",
      value: String(product.spreading_rate),
    });
  }

  return properties;
};

export const buildProductJsonLd = (
  product: JsonLdProductSource,
  options: {
    productUrl: string;
    storeName: string;
    selectedSize?: {
      price?: string | number | null;
      currency?: string | null;
    } | null;
  },
) => {
  if (!product?.id || !product?.name || !options.productUrl) {
    return null;
  }

  const description =
    stripJsonLdHtml(product.meta_description) ||
    stripJsonLdHtml(product.description) ||
    undefined;
  const images = collectImages(product);
  const brandName = resolveBrandName(product);
  const { price, currency } = resolvePrice(product, options.selectedSize);
  const quantity = Number(product.quantity);
  const availability =
    Number.isFinite(quantity) && quantity > 0
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";
  const additionalProperty = buildAdditionalProperties(product);
  const category =
    product.category_name || product.sub_category_name
      ? [product.category_name, product.sub_category_name]
          .filter(Boolean)
          .join(" / ")
      : undefined;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${options.productUrl}#product`,
    name: String(product.name).trim(),
    url: options.productUrl,
    sku: String(product.sku || product.id),
  };

  if (description) schema.description = description;
  if (images.length) schema.image = images;
  if (category) schema.category = category;

  if (brandName) {
    schema.brand = {
      "@type": "Brand",
      name: brandName,
    };
  }

  if (price != null) {
    schema.offers = {
      "@type": "Offer",
      url: options.productUrl,
      priceCurrency: currency,
      price: String(price),
      availability,
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: options.storeName,
      },
    };
  }

  if (additionalProperty.length) {
    schema.additionalProperty = additionalProperty;
  }

  return schema;
};

export const useProductJsonLd = (
  product: any,
  options?: {
    selectedSize?: any;
    storeName?: any;
  },
) => {
  const requestURL = useRequestURL();
  const { locale, t } = useI18n({ useScope: "global" });
  const { getProductPath } = useProductUrl();

  useInjectJsonLd(
    "product",
    computed(() => {
      const current = unref(product);
      if (!current?.id) return null;

      const path = withLocalePath(getProductPath(current), locale.value);
      const productUrl = new URL(path, requestURL.origin).href;
      const storeName =
        unref(options?.storeName) ||
        t("ArabianCommercialPaintsCompany") ||
        "Arabian Commercial Paints Company";

      return buildProductJsonLd(current, {
        productUrl,
        storeName,
        selectedSize: unref(options?.selectedSize),
      });
    }),
  );
};
