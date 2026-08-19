const SUPPORTED_LOCALES = ["ar", "en"];

export const getPathLocale = (path = "") => {
  const firstSegment = path.split("/").filter(Boolean)[0];
  return SUPPORTED_LOCALES.includes(firstSegment) ? firstSegment : null;
};

export const stripLocaleFromPath = (path = "") => {
  const locale = getPathLocale(path);
  if (!locale) return path || "/";

  const stripped = path.replace(new RegExp(`^/${locale}(?=/|$)`), "") || "/";
  return stripped;
};

export const normalizeRoutePath = (path = "") => {
  if (!path || path === "/") return "/";
  if (path === "/ar" || path === "/ar/") return "/ar";
  if (path === "/en" || path === "/en/") return "/en";
  return path.replace(/\/+$/, "") || "/";
};

export const withLocalePath = (path = "/", locale = "ar") => {
  if (!path.startsWith("/")) path = `/${path}`;
  if (getPathLocale(path)) return path;

  return path === "/" ? `/${locale}` : `/${locale}${path}`;
};
