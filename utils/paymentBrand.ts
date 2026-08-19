export type BrandPanelType =
  | "card"
  | "apple_pay"
  | "stc_pay"
  | "bank_transfer"
  | "tabby"
  | "tamara"
  | "unknown";

type PaymentBrandLike = {
  id?: number | string;
  name?: string;
  title?: string;
  code?: string;
  payment_type?: string;
  image?: string;
};

/** payment-brands ids from /payment-brands. */
export const TAMARA_BRAND_IDS = new Set([23]);
export const TABBY_BRAND_IDS = new Set([21]);
export const APPLE_PAY_BRAND_IDS = new Set([20]);
export const STC_PAY_BRAND_IDS = new Set([19]);
export const VISA_BRAND_IDS = new Set([14]);
export const MADA_BRAND_IDS = new Set([13]);
export const CARD_BRAND_IDS = new Set([...VISA_BRAND_IDS, ...MADA_BRAND_IDS]);

export const TABBY_PAY_TYPE = 5;
export const TAMARA_PAY_TYPE = 6;
export const ONLINE_PAY_TYPE = 4;
export const WALLET_PAY_TYPE = 2;

const brandSearchText = (brand?: PaymentBrandLike | null) =>
  [brand?.name, brand?.title, brand?.code, brand?.payment_type]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const hasBrandId = (
  ids: Set<number>,
  brand?: PaymentBrandLike | null,
) => Boolean(brand && ids.has(Number(brand.id)));

export const isTabbyBrand = (brand?: PaymentBrandLike | null) => {
  if (!brand) return false;
  if (hasBrandId(TABBY_BRAND_IDS, brand)) return true;
  return /tabby|taby|تابي/.test(brandSearchText(brand));
};

export const isTamaraBrand = (brand?: PaymentBrandLike | null) => {
  if (!brand) return false;
  if (hasBrandId(TAMARA_BRAND_IDS, brand)) return true;
  return /tamara|تمارا/.test(brandSearchText(brand));
};

export const isApplePayBrand = (brand?: PaymentBrandLike | null) => {
  if (!brand) return false;
  if (hasBrandId(APPLE_PAY_BRAND_IDS, brand)) return true;
  return /apple/.test(brandSearchText(brand));
};

export const isStcPayBrand = (brand?: PaymentBrandLike | null) => {
  if (!brand) return false;
  if (hasBrandId(STC_PAY_BRAND_IDS, brand)) return true;
  return /stc/.test(brandSearchText(brand));
};

export const isVisaBrand = (brand?: PaymentBrandLike | null) => {
  if (!brand) return false;
  if (hasBrandId(VISA_BRAND_IDS, brand)) return true;
  return /visa|فيزا/.test(brandSearchText(brand));
};

export const isMadaBrand = (brand?: PaymentBrandLike | null) => {
  if (!brand) return false;
  if (hasBrandId(MADA_BRAND_IDS, brand)) return true;
  return /mada|مدى/.test(brandSearchText(brand));
};

export const isCardBrand = (brand?: PaymentBrandLike | null) =>
  isVisaBrand(brand) || isMadaBrand(brand);

export const isInstallmentBrand = (brand?: PaymentBrandLike | null) =>
  isTabbyBrand(brand) || isTamaraBrand(brand);

/** Backend pay_type: wallet=2, online=4, tabby=5, tamara=6. */
export const resolveBrandPayType = (
  brand?: PaymentBrandLike | null,
  fallback: number | string | null = ONLINE_PAY_TYPE,
) => {
  if (isTabbyBrand(brand)) return TABBY_PAY_TYPE;
  if (isTamaraBrand(brand)) return TAMARA_PAY_TYPE;
  const numeric = Number(fallback);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : ONLINE_PAY_TYPE;
};

export const resolveBrandPanelType = (
  brand?: PaymentBrandLike | null,
): BrandPanelType => {
  if (!brand) return "unknown";
  if (isTabbyBrand(brand)) return "tabby";
  if (isTamaraBrand(brand)) return "tamara";
  if (isApplePayBrand(brand)) return "apple_pay";
  if (isStcPayBrand(brand)) return "stc_pay";
  if (isCardBrand(brand)) return "card";

  const paymentType = String(
    brand.payment_type || brand.code || "",
  ).toLowerCase();
  if (paymentType.includes("apple")) return "apple_pay";
  if (paymentType.includes("stc")) return "stc_pay";
  if (paymentType.includes("bank") || paymentType.includes("transfer")) {
    return "bank_transfer";
  }
  if (
    paymentType.includes("card") ||
    paymentType.includes("mada") ||
    paymentType.includes("visa")
  ) {
    return "card";
  }

  const name = String(brand.name || brand.title || "").toLowerCase();
  if (/bank|transfer|تحويل|بنك/.test(name)) return "bank_transfer";
  if (/master|card/.test(name)) return "card";

  return "card";
};

export const resolveBrandLabelKey = (brand?: PaymentBrandLike | null) => {
  if (isTabbyBrand(brand)) return "Products.tabby";
  if (isTamaraBrand(brand)) return "Products.tamara";
  if (isApplePayBrand(brand)) return "Products.apple_pay";
  if (isStcPayBrand(brand)) return "Products.stc_pay";
  if (isVisaBrand(brand) || isMadaBrand(brand)) return "Products.payment_card";
  return null;
};

export const findBrandById = (
  brands: PaymentBrandLike[] = [],
  brandId?: number | string | null,
) =>
  brands.find((brand) => String(brand.id) === String(brandId)) || null;
