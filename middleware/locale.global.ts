export default defineNuxtRouteMiddleware((to) => {
  const lang = useCookie<string>("lang", {
    default: () => "ar",
    sameSite: "lax",
  });

  const normalizedPath = normalizeRoutePath(to.path);
  if (normalizedPath !== to.path) {
    return navigateTo(
      {
        path: normalizedPath,
        query: to.query,
        hash: to.hash,
      },
      { redirectCode: 301 },
    );
  }

  const pathLocale = getPathLocale(normalizedPath);

  if (pathLocale) {
    lang.value = pathLocale;

    if (import.meta.client) {
      localStorage.setItem("locale", pathLocale);
    }

    return;
  }

  const targetLocale = lang.value === "en" ? "en" : "ar";
  return navigateTo(withLocalePath(normalizedPath, targetLocale), {
    redirectCode: 302,
  });
});
