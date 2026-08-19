export default defineNuxtRouteMiddleware((to) => {
  const token = useCookie("token");

  if (token.value) {
    return;
  }

  const locale = getPathLocale(to.path) || useCookie("lang").value || "ar";
  const homePath = withLocalePath("/", locale);

  if (import.meta.client) {
    const { openAuthDialog } = useAuthDialog();
    openAuthDialog("login", { redirectPath: to.fullPath });
  }

  return navigateTo(homePath);
});
