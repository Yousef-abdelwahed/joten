<template>
  <div class="drop-lang">
    <button
      type="button"
      class="hint-lang lang-switch-btn"
      :aria-label="switchLabel"
      @click="switchLang(nextLang)"
    >
      <div class="notification">
        <img :src="langImg" alt="language-img" width="28" height="28" />
      </div>
      <span class="lang-switch-text">{{ switchLabel }}</span>
    </button>
  </div>
</template>

<script setup>
import { useCookie } from "#app";
import { useI18n } from "vue-i18n";

const langImg = "/images/language-skill.svg";
const route = useRoute();
const router = useRouter();
const { locale } = useI18n({ useScope: "global" });
const nextLang = computed(() => (locale.value === "ar" ? "en" : "ar"));
const switchLabel = computed(() =>
  nextLang.value === "ar" ? "العربية" : "English",
);

const switchLang = async (newLang) => {
  const lang = useCookie("lang", {
    sameSite: "lax",
    path: "/",
  });

  if (
    newLang === lang.value &&
    newLang === locale.value &&
    getPathLocale(route.path) === newLang
  )
    return;

  const targetPath = withLocalePath(
    stripLocaleFromPath(route.fullPath),
    newLang,
  );

  // Persist first so every component created by the new route reads the same
  // locale. app.vue synchronizes vue-i18n from the canonical URL afterwards.
  lang.value = newLang;
  if (import.meta.client) {
    localStorage.setItem("locale", newLang);
  }

  if (route.fullPath !== targetPath) {
    await router.push(targetPath);
  }
};

onBeforeMount(() => {
  const savedLang =
    localStorage.getItem("locale") || useCookie("lang").value || "ar";
  locale.value = getPathLocale(route.path) || savedLang;
});
</script>

<style scoped lang="scss">
.drop-lang {
  display: inline-flex;
}

.lang-switch-btn {
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 8px;
  // color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  background: var(--main-bg);
}

// .lang-switch-btn:hover,
// .lang-switch-btn:focus {
//   background: #1424ad;
// }

.lang-switch-text {
  white-space: nowrap;
  display: none;
}
</style>
