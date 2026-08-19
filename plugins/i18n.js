import { createI18n } from "vue-i18n";
import ar from "~/locales/ar.json";
import en from "~/locales/en.json";

export default defineNuxtPlugin({
  name: "i18n",
  enforce: "pre",
  setup({ vueApp }) {
  const requestPath = import.meta.server
    ? useRequestURL().pathname
    : window.location.pathname;
  const pathLocale = getPathLocale(requestPath);
  const langCookie = useCookie("lang");
  const activeLocale = pathLocale || langCookie.value || "ar";

  // Keep cookie aligned with URL so SSR API headers stay consistent.
  if (langCookie.value !== activeLocale) {
    langCookie.value = activeLocale;
  }

  const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: activeLocale,
    messages: {
      en,
      ar,
    },
  });

  vueApp.use(i18n);
  },
});

