import { defineNuxtPlugin } from "#app";
import VueGoogleMaps from "@fawmi/vue-google-maps";

/**
 * Single Google Maps loader for the app.
 * Do not also inject maps.googleapis.com from layouts/pages — that causes
 * "API included multiple times" and custom-element redefinition warnings.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const localeCookie = useCookie("i18n_redirected");
  const language =
    (import.meta.client &&
      (localStorage.getItem("locale") || localeCookie.value)) ||
    "ar";

  nuxtApp.vueApp.use(VueGoogleMaps, {
    load: {
      key: "AIzaSyBXEYvPHfMVyyJ_FZfcFJuQKNpu0iw0IeM",
      libraries: "places",
      language,
      loading: "async",
    },
  });
});
