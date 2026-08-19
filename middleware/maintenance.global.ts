export default defineNuxtRouteMiddleware(async (to: any) => {
  if (import.meta.server) {
    return;
  }

  if (
    to.path === "/maintenance" ||
    to.path === "/ar/maintenance" ||
    to.path === "/en/maintenance"
  ) {
    return;
  }

  const globalStore = useGlobalStore();

  try {
    const advertisement = await Promise.race([
      globalStore.fetchAdvertisement(),
      new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
    ]);

    if (advertisement?.maintenance_mode_status == true) {
      const locale = getPathLocale(to.path) || useCookie("lang").value || "ar";
      return await navigateTo(withLocalePath("/maintenance", locale));
    }
  } catch (error) {
    console.error("Error checking maintenance status:", error);
  }
});
