import { getPathLocale } from "~/composables/useLocalePath";

/**
 * bootstrap.rtl.css has left/right already flipped.
 * Using it on English (dir=ltr) mirrors the page on production.
 * Files live in public/vendor/bootstrap so they ship with .output/public.
 */
export default defineNuxtPlugin(() => {
  const route = useRoute();

  useHead(() => {
    // The URL is the canonical locale. Using a stale language cookie here can
    // briefly load the opposite directional stylesheet during hydration.
    const locale = getPathLocale(route.path) || "ar";
    const file =
      locale === "en" ? "bootstrap.min.css" : "bootstrap.rtl.min.css";

    return {
      link: [
        {
          key: "bootstrap-css",
          id: "bootstrap-css",
          rel: "stylesheet",
          href: `/vendor/bootstrap/${file}`,
          tagPriority: -10,
        },
      ],
    };
  });
});
