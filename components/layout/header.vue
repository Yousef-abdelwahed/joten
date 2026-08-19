<template>
  <div class="defaultLayout">
    <header
      class="header"
      :class="headerClass"
      :style="{
        backgroundColor: advertisement?.banner_color,
        color: advertisement?.banner_text_color ?? '#000',
      }"
    >
      <div class="container">
        <div class="inner-header">
          <p v-if="headerAnnouncement" class="hint-header" ref="hint">
            {{ headerAnnouncement }}
          </p>

          <!-- <Skeleton class="rounded-2" width="100%" height=".4rem" v-if="loading" /> -->
        </div>
      </div>
      <div class="nav-header">
        <div class="container">
          <div class="inner">
            <div class="d-flex align-items-center">
              <nuxtLink
                to="/"
                class="logo"
                aria-label="Arabian Paints"
                title="Arabian Paints"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Arabian Paints" />
                <span v-else-if="!loading" class="sr-only">Arabian Paints</span>
                <Skeleton
                  v-if="loading && !siteLogo"
                  class="rounded-2 skeleton-logo mr-7"
                />
              </nuxtLink>

              <ul class="nav-links nav-links--desktop">
                <li>
                  <NuxtLink to="/" class="link">
                    {{ $t("Home.home") }}
                  </NuxtLink>
                </li>

                <!-- <li class="nav-item" @mouseenter="showDropdown = true">
                                    <div class="link">
                                        {{ $t("Home.sections") }}
                                    </div>
                                    <div class="dropdown-content" :class="{ 'show': showDropdown }" @mouseleave="showDropdown = false">
                                        <div class="category-element pointer" v-for="(item, index) in navCategory" :key="index" @click.prevent="goToGategory(item.id)">
                                            <img :src="item.image??'@/assets/images/defaultCategory.png'" @error="handleImageError($event)" alt="user-image" class="header-img">
                                            <span class="category-name">{{ item.name }}</span>
                                        </div>

                                        <nuxt-link to="/categories" class="custom-btn w-100">{{ $t("Home.show_all") }}</nuxt-link>
                                    </div>
                                </li> -->

                <li
                  class="nav-item products-nav"
                  @mouseenter="openNavDropdown('products')"
                  @mouseleave="scheduleCloseNavDropdowns"
                >
                  <button
                    type="button"
                    class="link products-nav-trigger"
                    :class="{ active: showDropdown }"
                    @click.stop="toggleNavDropdown('products')"
                    @keydown.esc.stop="closeNavDropdowns"
                  >
                    <span>{{ $t("Products.products") }}</span>
                    <i class="fas fa-chevron-down"></i>
                  </button>

                  <div
                    class="products-menu colors-menu"
                    :class="{ show: showDropdown }"
                    @mouseenter="openNavDropdown('products')"
                    @mouseleave="scheduleCloseNavDropdowns"
                  >
                    <div v-if="productsMenuLoading" class="products-menu-state">
                      <span
                        class="spinner-border spinner-border-sm"
                        role="status"
                      />
                    </div>

                    <template v-else>
                      <div class="products-menu-list">
                        <NuxtLink
                          v-for="item in productMenuItems"
                          :key="item.id"
                          :to="item.route"
                          class="products-menu-item"
                          @click="closeNavDropdowns"
                        >
                          {{ item.label }}
                        </NuxtLink>
                      </div>

                      <NuxtLink
                        v-if="productMenuItems.length"
                        to="/categories"
                        class="products-menu-all"
                        @click="closeNavDropdowns"
                      >
                        <span>{{ $t("Home.show_all") }}</span>
                        <i class="fas fa-angle-left" aria-hidden="true" />
                      </NuxtLink>
                    </template>
                  </div>
                </li>

                <li
                  class="nav-item products-nav"
                  @mouseenter="openNavDropdown('colors')"
                  @mouseleave="scheduleCloseNavDropdowns"
                >
                  <button
                    type="button"
                    class="link products-nav-trigger"
                    :class="{ active: showColorsDropdown }"
                    @click.stop="toggleNavDropdown('colors')"
                    @keydown.esc.stop="closeNavDropdowns"
                  >
                    <span>{{ $t("Home.colors") }}</span>
                    <i class="fas fa-chevron-down"></i>
                  </button>

                  <div
                    class="products-menu colors-menu"
                    :class="{ show: showColorsDropdown }"
                    @mouseenter="openNavDropdown('colors')"
                    @mouseleave="scheduleCloseNavDropdowns"
                  >
                    <div class="products-menu-list">
                      <NuxtLink
                        v-for="item in colorMenuItems"
                        :key="item.route"
                        :to="item.route"
                        class="products-menu-item"
                        @click="closeColorsMenus"
                      >
                        {{ item.label }}
                      </NuxtLink>
                    </div>
                  </div>
                </li>

                <li>
                  <NuxtLink to="/services" class="link">
                    {{ $t("Home.request_service") }}
                  </NuxtLink>
                </li>

                <li>
                  <NuxtLink to="/contact-us" class="link">
                    {{ $t("Home.connect_us") }}
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div class="left">
              <!-- start to search -->

              <button class="dropdown dropdown-profile mr-6" v-if="isLoggedIn">
                <div
                  class="profile-hint"
                  id="dropdownMenuButton1"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <img
                    :src="user?.image || profileFallbackIcon"
                    :alt="user?.name || $t('Home.my_account')"
                    class="user-image"
                    @error="handleProfileImageError"
                  />
                  <p class="user-name">{{ user?.name }}</p>
                </div>
                <ul class="dropdown-menu" aria-labelledby="dropdownMenuButton1">
                  <nuxt-link class="dropdown-item" to="/my-account">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/profile.svg"
                          :alt="$t('Home.my_account')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{ $t("Home.my_account") }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <nuxt-link class="dropdown-item" to="/my-address">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/carbon_location.svg"
                          :alt="$t('MyAcount.my_addresses')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{
                        $t("MyAcount.my_addresses")
                      }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <nuxt-link class="dropdown-item" to="/wallet">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/solar_wallet-linear.svg"
                          :alt="$t('Home.portfolio')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{ $t("Home.portfolio") }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <nuxt-link class="dropdown-item" to="/my-orders">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/office.svg"
                          :alt="$t('Home.myrequests')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{ $t("Home.myrequests") }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <nuxt-link class="dropdown-item" to="/favourites">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/heart-outline.svg"
                          :alt="$t('Home.my_favorites')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{ $t("Home.my_favorites") }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <nuxt-link class="dropdown-item" to="/about-site">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/octicon_question.svg"
                          :alt="$t('Home.about_site')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{ $t("Home.about_site") }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <nuxt-link class="dropdown-item" to="/contact-us">
                    <div class="d-flex align-items-center">
                      <div class="hint-img">
                        <img
                          src="@/assets/images/Dropdown/vector.svg"
                          :alt="$t('Home.connect_us')"
                          class="img"
                        />
                      </div>
                      <span class="text">{{ $t("Home.connect_us") }}</span>
                    </div>
                    <img
                      src="@/assets/images/Dropdown/arrow-up.svg"
                      alt="arrow"
                      class="arrow-image"
                    />
                  </nuxt-link>
                  <div
                    type="button"
                    @click="logoutDialog = true"
                    class="custom-btn logout-btn red-bg"
                  >
                    <img
                      src="@/assets/images/Dropdown/log-out.svg"
                      :alt="$t('Home.logout')"
                      class="mr-2 img"
                    />
                    {{ $t("Home.logout") }}
                  </div>
                </ul>
              </button>

              <button
                type="button"
                class="btn-login mr-6"
                v-if="!isLoggedIn"
                :aria-label="$t('Auth.login')"
                :title="$t('Auth.login')"
                @click="showLoginDialog"
              >
                <i class="fas fa-sign-in-alt sign-icon" aria-hidden="true"></i>
                <span class="login-text">{{ $t("Auth.login") }}</span>
              </button>

              <HomeSearch />

              <NuxtLink
                to="/cart"
                class="notification"
                :aria-label="$t('Home.cart')"
                :title="$t('Home.cart')"
              >
                <div class="notif-icon">
                  <img
                    src="@/assets/images/shopping-cart.svg"
                    :alt="$t('Home.cart')"
                    class="cart-img"
                  />
                  <div
                    class="nof-cont"
                    v-if="CartCount"
                    :data-number="CartCount"
                  ></div>
                </div>
              </NuxtLink>

              <GlobalLang class="header-mobile-hidden" />

              <div class="ml-6 parent-btn">
                <button
                  class="nav-btn"
                  type="button"
                  :aria-label="navBtnActive ? closeMenuLabel : menuLabel"
                  :title="navBtnActive ? closeMenuLabel : menuLabel"
                  :aria-expanded="navBtnActive ? 'true' : 'false'"
                  @click="handleClick"
                  :class="{ active: navBtnActive }"
                >
                  <span aria-hidden="true"></span
                  ><span aria-hidden="true"></span
                  ><span aria-hidden="true"></span>
                </button>
              </div>

              <div
                v-if="navOverlayShow"
                class="nav-overlay show"
                @click="handleOverlayClick"
              >
                <button
                  type="button"
                  class="nav-overlay__close"
                  :aria-label="$t('Home.retreat')"
                  @click.stop="handleOverlayClick"
                >
                  <i class="fas fa-times" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <aside v-if="navLinksActive" class="mobile-nav-drawer active">
      <div class="mobile-nav-drawer__toolbar">
        <button
          type="button"
          class="mobile-nav-drawer__tool"
          :aria-label="$t('Home.retreat')"
          @click="handleClick"
        >
          <i class="fas fa-bars" aria-hidden="true"></i>
        </button>

        <button
          v-if="!isLoggedIn"
          type="button"
          class="mobile-nav-drawer__tool"
          :aria-label="$t('Auth.login')"
          @click="openMobileLogin"
        >
          <i class="far fa-user-circle" aria-hidden="true"></i>
        </button>
        <NuxtLink
          v-else
          to="/my-account"
          class="mobile-nav-drawer__tool"
          @click="closeMobileNav"
        >
          <i class="far fa-user-circle" aria-hidden="true"></i>
        </NuxtLink>

        <div class="mobile-nav-drawer__tool mobile-nav-drawer__tool--lang">
          <GlobalLang />
        </div>
      </div>

      <nav class="mobile-nav-drawer__menu" aria-label="Mobile navigation">
        <div
          v-for="item in mobileMenuItems"
          :key="item.key"
          class="mobile-nav-drawer__group"
        >
          <button
            v-if="item.children?.length"
            type="button"
            class="mobile-nav-drawer__item"
            :class="{ active: isMobileItemActive(item) }"
            :aria-expanded="Boolean(mobileOpenSections[item.key])"
            @click="toggleMobileSection(item.key)"
          >
            <span class="mobile-nav-drawer__label">{{ item.label }}</span>
            <i
              class="fas fa-chevron-down mobile-nav-drawer__chevron"
              :class="{ open: mobileOpenSections[item.key] }"
              aria-hidden="true"
            ></i>
          </button>

          <NuxtLink
            v-else
            :to="item.to"
            class="mobile-nav-drawer__item mobile-nav-drawer__item--leaf"
            :class="{ active: isMobileItemActive(item) }"
            @click="closeMobileNav"
          >
            <span class="mobile-nav-drawer__label">{{ item.label }}</span>
          </NuxtLink>

          <div
            v-if="item.children?.length && mobileOpenSections[item.key]"
            class="mobile-nav-drawer__submenu"
          >
            <template v-if="item.key === 'products' && productsMenuLoading">
              <div class="mobile-nav-drawer__submenu-state">
                <span class="spinner-border spinner-border-sm" role="status" />
              </div>
            </template>

            <template v-else-if="item.children?.length">
              <button
                v-for="child in item.children"
                :key="`${item.key}-${child.id || child.route}`"
                type="button"
                class="mobile-nav-drawer__submenu-item"
                @click="handleMobileSubmenuClick(item, child)"
              >
                {{ child.label }}
              </button>

              <NuxtLink
                v-if="item.key === 'products'"
                to="/categories"
                class="mobile-nav-drawer__submenu-item mobile-nav-drawer__submenu-item--all"
                @click="closeMobileNav"
              >
                {{ $t("Home.show_all") }}
              </NuxtLink>
            </template>
          </div>
        </div>
      </nav>
    </aside>

    <div class="floating-contact-actions" aria-label="contact actions">
      <a
        :href="callHref"
        class="floating-contact-action floating-contact-action--call"
        aria-label="Call us"
      >
        <i class="fas fa-phone-alt" aria-hidden="true"></i>
      </a>

      <a
        :href="whatsappHref"
        class="floating-contact-action floating-contact-action--whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
      >
        <i class="fab fa-whatsapp" aria-hidden="true"></i>
      </a>
    </div>

    <!-- logout Dialog -->
    <Dialog
      v-model:visible="logoutDialog"
      modal
      :dismissableMask="true"
      class="custum_dialog_width"
      :draggable="false"
    >
      <div class="text-center">
        <h3 class="main-title mb-4 fw-700 normal main-cl text-center">
          {{ $t("Global.logout") }}
        </h3>
        <h1 class="main-title bold lg color-red mb-5 text-center">
          {{ $t("Global.sure_logout") }}
        </h1>
        <div class="section-btns mt-5">
          <button
            type="button"
            class="custom-btn red-bg w-100"
            style="margin-bottom: 10px !important"
            @click="logout"
          >
            {{ $t("Auth.confirmation") }}
          </button>
          <button
            type="button"
            class="custom-btn cancel w-100"
            @click="logoutDialog = false"
          >
            {{ $t("Home.retreat") }}
          </button>
        </div>
      </div>
    </Dialog>

    <ClientOnly>
      <HomeAuthDialog v-if="authDialogVisible" />
    </ClientOnly>
  </div>
</template>

<script setup>
import { watch, nextTick, onBeforeUnmount } from "vue";
import profileFallbackIcon from "@/assets/images/Dropdown/profile.svg";

const allServices = ref([]);
const productsMenuLoading = ref(false);
const service_details = ref(null);

// Toast
const { successToast, errorToast } = toastMsg();

const hint = ref(null);

const DESIRED_SPEED = 100;

const loading = ref(false);

const handleProfileImageError = (event) => {
  event.target.src = profileFallbackIcon;
};

// Axios
const axios = useApi();

// store
const store = useAuthStore();

const showDropdown = ref(false);
let navDropdownCloseTimer = null;

const { user, isLoggedIn, token, cartVal, logo } = storeToRefs(store);

const globalStore = useGlobalStore();
const { advertisement, siteLogo } = storeToRefs(globalStore);
const headerAnnouncement = computed(() => {
  const value = advertisement.value?.advertisement;

  if (typeof value === "string") {
    return value.trim();
  }

  if (value && typeof value === "object") {
    return String(value.header || value.description || "").trim();
  }

  return "";
});
const { authDialogVisible, openAuthDialog } = useAuthDialog();

const showLoginDialog = () => {
  openAuthDialog("login");
};

const fallbackContactNumber = "966920016512";
const contactNumberKeys = [
  "phone",
  "mobile",
  "whatsapp",
  "call",
  "contact_phone",
];

const normalizeContactNumber = (value) => {
  const digits = value?.toString().replace(/\D/g, "") || "";

  if (!digits) {
    return fallbackContactNumber;
  }

  if (digits.startsWith("00")) {
    return digits.slice(2);
  }

  if (digits.startsWith("0")) {
    return `966${digits.slice(1)}`;
  }

  if (digits.length === 9) {
    return `966${digits}`;
  }

  return digits;
};

const primaryPhoneNumber = computed(() => {
  const source = contactNumberKeys
    .map((key) => advertisement.value?.[key])
    .find(Boolean);

  return normalizeContactNumber(source);
});

const whatsappNumber = computed(() =>
  normalizeContactNumber(
    advertisement.value?.whatsapp || primaryPhoneNumber.value,
  ),
);

const whatsappHref = computed(() => `https://wa.me/${whatsappNumber.value}`);
const callHref = computed(() => `tel:+${primaryPhoneNumber.value}`);

const CartCount = ref(0);

const navLinksActive = ref(false);
const navBtnActive = ref(false);
const navOverlayShow = ref(false);

const { response } = responseApi();

const { logoutHandler } = store;
// notifications
const notifCount = ref(null);
const navCategory = ref(null);
const logoutDialog = ref(false);
const showColorsDropdown = ref(false);
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });

const { locale } = useI18n();
const menuLabel = computed(() => (locale.value === "en" ? "Menu" : "القائمة"));
const closeMenuLabel = computed(() =>
  locale.value === "en" ? "Close menu" : "إغلاق القائمة",
);
const router = useRouter();
const route = useRoute();

const colorMenuItems = computed(() => [
  {
    label: t("Home.colors"),
    route: withLocalePath("/colors", locale.value),
  },
  {
    label: t("Home.color_catalogs"),
    route: withLocalePath("/colors/catalogs", locale.value),
  },
  {
    label: t("Home.trending_colors"),
    route: withLocalePath("/best-selling-color", locale.value),
  },
]);

const productMenuItems = computed(() =>
  allServices.value.map((category) => ({
    id: category.id,
    label: category.name,
    route: withLocalePath(`/category/${category.id}`, locale.value),
  })),
);

const mobileOpenSections = reactive({
  colors: false,
  products: false,
});

const normalizedRoutePath = computed(() =>
  stripLocaleFromPath(route.path).toLowerCase(),
);

const mobileMenuItems = computed(() => [
  {
    key: "home",
    label: t("Home.home"),
    to: withLocalePath("/", locale.value),
  },
  {
    key: "products",
    label: t("Products.products"),
    ...(productMenuItems.value.length
      ? {
          children: productMenuItems.value.map((item) => ({
            id: item.id,
            label: item.label,
            route: item.route,
          })),
        }
      : {
          to: withLocalePath("/categories", locale.value),
        }),
  },
  {
    key: "colors",
    label: t("Home.colors"),
    children: colorMenuItems.value.map((item) => ({
      label: item.label,
      route: item.route,
    })),
  },
  {
    key: "services",
    label: t("Home.request_service"),
    to: withLocalePath("/services", locale.value),
  },
  {
    key: "contact",
    label: t("Home.connect_us"),
    to: withLocalePath("/contact-us", locale.value),
  },
]);

const isMobileItemActive = (item) => {
  const path = normalizedRoutePath.value;

  if (item.key === "home") {
    return path === "/" || path === "";
  }

  if (item.key === "colors") {
    return path.startsWith("/colors");
  }

  if (item.key === "products") {
    return (
      path.startsWith("/category") ||
      path.startsWith("/categories") ||
      path.startsWith("/products") ||
      path.startsWith("/subcategory")
    );
  }

  if (item.key === "services") {
    return path.startsWith("/services");
  }

  if (item.key === "contact") {
    return path.startsWith("/contact-us");
  }

  return false;
};

const toggleMobileSection = (key) => {
  mobileOpenSections[key] = !mobileOpenSections[key];
};

const closeMobileNav = () => {
  mobileOpenSections.colors = false;
  mobileOpenSections.products = false;
  handleOverlayClick();
};

const openMobileLogin = () => {
  closeMobileNav();
  showLoginDialog();
};

const handleMobileSubmenuClick = (item, child) => {
  if (item.key === "products" && child.id) {
    goToGategory(child.id);
    closeMobileNav();
    return;
  }

  if (child.route) {
    router.push(child.route);
    closeMobileNav();
  }
};
const defaultImage = "/images/defaultCategory.png"; // غيرها بمسار الصورة الافتراضية

const clearNavDropdownCloseTimer = () => {
  if (!navDropdownCloseTimer) return;

  clearTimeout(navDropdownCloseTimer);
  navDropdownCloseTimer = null;
};

const closeNavDropdowns = () => {
  clearNavDropdownCloseTimer();
  showDropdown.value = false;
  showColorsDropdown.value = false;
};

const openNavDropdown = (menu) => {
  clearNavDropdownCloseTimer();
  showDropdown.value = menu === "products";
  showColorsDropdown.value = menu === "colors";
};

const scheduleCloseNavDropdowns = () => {
  clearNavDropdownCloseTimer();
  navDropdownCloseTimer = setTimeout(closeNavDropdowns, 160);
};

const toggleNavDropdown = (menu) => {
  clearNavDropdownCloseTimer();

  const isOpen =
    menu === "products" ? showDropdown.value : showColorsDropdown.value;

  if (isOpen) {
    closeNavDropdowns();
    return;
  }

  openNavDropdown(menu);
};

onBeforeUnmount(clearNavDropdownCloseTimer);

function handleImageError(event) {
  event.target.src = defaultImage;
}

// Watch for service selection and navigate
watch(service_details, (newSelection) => {
  if (newSelection && newSelection.id) {
    router.push(withLocalePath(`/category/${newSelection.id}`, locale.value));
    // Reset selection after navigation
    nextTick(() => {
      service_details.value = null;
    });
  }
});
// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${token.value}`,
      lang: locale.value,
    },
  };
});

const fetchNavCategory = async () => {
  productsMenuLoading.value = true;

  try {
    const headers = { lang: locale.value };
    const firstResponse = await axios.get("all-categories?page=1", { headers });
    const payload = firstResponse.data?.data;
    const departments = [...(payload?.data || [])];
    const perPage = payload?.pagination?.per_page || departments.length || 1;
    const totalItems = payload?.pagination?.total_items || departments.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    if (totalPages > 1) {
      const remainingPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) =>
          axios.get(`all-categories?page=${index + 2}`, { headers }),
        ),
      );

      remainingPages.forEach((response) => {
        departments.push(...(response.data?.data?.data || []));
      });
    }

    allServices.value = departments;
    navCategory.value = departments;
  } catch (err) {
    console.error(err);

    try {
      const fallbackResponse = await axios.get("nav-categories", {
        headers: { lang: locale.value },
      });
      const fallbackData = fallbackResponse.data?.data || [];
      allServices.value = fallbackData;
      navCategory.value = fallbackData;
    } catch (fallbackError) {
      console.error(fallbackError);
    }
  } finally {
    productsMenuLoading.value = false;
  }
};

const { data: navigationCategories, pending: navigationCategoriesPending } =
  await useAsyncData(
    () => `navigation-categories-${locale.value}`,
    async () => {
      await fetchNavCategory();
      return allServices.value;
    },
    { default: () => [] },
  );

watch(
  navigationCategories,
  (departments) => {
    if (!Array.isArray(departments)) return;
    allServices.value = departments;
    navCategory.value = departments;
  },
  { immediate: true },
);

watch(navigationCategoriesPending, (pending) => {
  productsMenuLoading.value = pending;
});

const handleClick = () => {
  navLinksActive.value = !navLinksActive.value;
  navBtnActive.value = !navBtnActive.value;
  navOverlayShow.value = !navOverlayShow.value;
};

const handleOverlayClick = () => {
  navLinksActive.value = false;
  navBtnActive.value = false;
  navOverlayShow.value = false;
  mobileOpenSections.colors = false;
  mobileOpenSections.products = false;
  closeNavDropdowns();
};

const logout = async () => {
  // Get Returned Data From Store

  logoutDialog.value = false;
  const res = await logoutHandler();
  useCookie("token").value = null;
  res.status == "success" ? successToast(res.msg) : errorToast(res.msg);
  localStorage.clear();

  // Guest mode again — reuse existing guest_id cookie when possible.
  const { initializeGuest } = useGuestUser();
  try {
    await initializeGuest();
    await syncCartCountFromApi();
  } catch (error) {
    console.error("Failed to re-initialize guest cart after logout:", error);
  }
};

// notifCount
const closeColorsMenus = () => {
  closeNavDropdowns();
  navLinksActive.value = false;
  navBtnActive.value = false;
  navOverlayShow.value = false;
};

const goToGategory = (id) => {
  closeNavDropdowns();
  router.push(withLocalePath(`/category/${id}`, locale.value));
};

// get notifications Count

// const getNotificationsCount = async () => {
//     await axios.get('count-notifications', config.value).then(res => {
//         if (response(res) == "success") {
//             notifCount.value = res.data.data.count;
//         }
//     }).catch(err => {
//         console.error(err);
//     });
// };

// const homeService = async () => {
//   loading.value = true;
//   await axios
//     .get(`advertisement`, {
//       headers: {
//         lang: locale.value,
//         Authorization: token.value ? `Bearer ${token.value}` : null,
//       }
//     })
//     .then((res) => {
//       if (response(res) == "success") {

//         advertisement.value = res.data.data;

//         logo.value = res.data.data.logo;
//       }
//       loading.value = false;
//     })
//     .catch((err) => {
//       console.error(err);
//     });
// };

// Header badge tracks cartVal for both authenticated users and guests.
const syncCartBadge = (val = cartVal.value) => {
  CartCount.value = Number(val) || 0;
};

const { syncCartCountFromApi } = useCartCount();

watch(cartVal, (val) => {
  syncCartBadge(val);
});

watch(
  () => token.value,
  async (newToken) => {
    if (newToken) {
      await syncCartCountFromApi();
      syncCartBadge();
      return;
    }

    notifCount.value = 0;
    // Guest mode: keep / refresh guest cart count (do not force 0).
    await syncCartCountFromApi();
    syncCartBadge();
  },
  { immediate: true },
);

watch(notifCount, (newValue, oldValue) => {
  // If notifCount becomes empty or not 0, hide the element
  if (newValue == 0) {
    notifCount.value = null;
  }
});

watch(route, () => {
  closeNavDropdowns();

  if (window.matchMedia("(max-width: 1200px)").matches) {
    handleOverlayClick();
  }
});

// router.afterEach((to, from) => {
//   if (isLoggedIn.value) {
//     getNotificationsCount();
//   }
// });

const headerClass = computed(() => {
  return {
    "add-margin": shouldAddMarginBottom(),
  };
});

const shouldAddMarginBottom = () => {
  return route.path !== "/" && route.path !== "/colors";
};

const adjustAnimationDuration = () => {
  const el = hint.value;
  if (!el) return;

  const container = el.parentElement;
  if (!container) return;

  const textWidth = el.offsetWidth;
  const containerWidth = container.offsetWidth;

  const totalDistance = textWidth + containerWidth;

  const duration = totalDistance / DESIRED_SPEED;

  el.style.setProperty("--start-x", `${textWidth}px`);
  el.style.setProperty("--end-x", `-${containerWidth}px`);
  el.style.setProperty("--marquee-duration", `${duration}s`);
};

watch(advertisement, async () => {
  await nextTick();
  adjustAnimationDuration();
});

const loadAdvertisement = async () => {
  loading.value = true;

  try {
    await globalStore.fetchAdvertisement();
  } catch (error) {
    console.error("Failed to fetch advertisement:", error);
  } finally {
    loading.value = false;
    await nextTick();
    adjustAnimationDuration();
  }
};

onMounted(async () => {
  await nextTick();
  adjustAnimationDuration();
});
</script>

<style lang="scss">
.add-margin {
  /* margin-bottom: 56px; */
  @media (max-width: 550px) {
    /* margin-bottom: 25px; */
  }
}

.defaultLayout {
  position: sticky;
  top: 0;
  z-index: 1000;
}
</style>

<style lang="scss" scoped>
.header :deep(.nav-header .inner) {
  gap: 18px;
}

.header :deep(.nav-header .inner > .d-flex) {
  min-width: 0;
  flex: 1 1 auto;
}

.header :deep(.nav-header .logo) {
  flex: 0 0 auto;
}

.header :deep(.nav-header .logo img) {
  width: clamp(60px, 15vw, 180px);
  max-width: none;
  margin-inline-end: clamp(18px, 3vw, 45px);
  object-fit: contain;
}

.header :deep(.nav-header) {
  position: relative;
  overflow: visible;
}

.header :deep(.nav-header .inner),
.header :deep(.nav-header .inner > .d-flex),
.header :deep(.nav-links) {
  overflow: visible;
}

.header :deep(.nav-links .link),
.header :deep(.products-nav-trigger) {
  padding: 0 14px !important;
}

.left {
  flex: 0 0 auto;
  gap: 10px;
  min-width: 0;
}

.left :deep(.notification),
.left :deep(.search-btn-from) {
  width: 48px;
  height: 48px;
  margin-inline-end: 0;
  flex: 0 0 auto;
}

.left :deep(.dropdown-profile),
.left :deep(.btn-login) {
  margin-inline-end: 0 !important;
  flex: 0 1 auto;
}

.left :deep(.profile-hint) {
  max-width: 166px;
  min-width: 0;
}

.left :deep(.user-name),
.left :deep(.login-text) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.left :deep(.lang) {
  flex: 0 0 auto;
}

.parent-btn {
  margin-inline-start: 0 !important;
}

@media (max-width: 1400px) and (min-width: 1201px) {
  .nav-links {
    gap: 0 22px;
  }

  .nav-links .link,
  .products-nav-trigger {
    font-size: 14px;
    gap: 7px;
  }

  .left {
    gap: 8px;
  }

  .left :deep(.notification),
  .left :deep(.search-btn-from) {
    width: 44px;
    height: 44px;
  }

  .left :deep(.profile-hint) {
    max-width: 148px;
  }
}
.nav-item {
  position: relative;
  display: inline-block;
}

@media (min-width: 1201px) {
  .header :deep(.nav-header .inner),
  .header :deep(.nav-header .inner > .d-flex) {
    align-items: stretch;
  }

  .header :deep(.nav-links) {
    align-items: stretch;
  }

  .products-nav {
    align-self: stretch;
    display: inline-flex;
    align-items: center;
  }

  .nav-links .link,
  .products-nav-trigger {
    min-height: 48px;
  }
}

.nav-links {
  gap: 0 24px;
}

.nav-links .link,
.products-nav-trigger {
  min-height: 0;
  height: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 82px;
  padding: 0 !important;
  border: 0;
  background: transparent;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.35;
  white-space: nowrap;
}

.products-nav-trigger span {
  display: inline-block;
  min-width: 0;
  line-height: inherit;
}

.nav-links .link.router-link-exact-active,
.nav-links .link:hover,
.products-nav-trigger.active,
.products-nav-trigger:hover {
  background: transparent;
  color: #fff;
}

.products-nav-trigger i {
  font-size: 11px;
  transition: transform 0.2s ease;
}

.products-nav-trigger.active i {
  transform: rotate(180deg);
}

.products-menu {
  position: absolute;
  top: calc(100% + 6px);
  bottom: auto;
  inset-inline-start: 0;
  width: min(300px, 92vw);
  min-width: 260px;
  max-width: min(300px, 92vw);
  max-height: min(260px, 72vh);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border: 1px solid #eef1f6;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.16);
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
  transform: translateY(8px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    visibility 0.2s ease;
  z-index: 1050;
}

.products-menu::before {
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: 100%;
  height: 10px;
}

.products-menu--grid {
  width: min(420px, 92vw);
  min-width: 360px;
  max-width: min(420px, 92vw);
}

.products-menu-list {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px;
}

.products-menu-list--grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  background: #fff;
}

.products-menu-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 2px 6px;
  color: #222d5a;
}

.products-menu-all {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 0;
  padding: 10px 14px;
  border-top: 1px solid #eef1f6;
  background: #f8f9fc;
  color: #222d5a;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.products-menu-all:hover {
  background: #eef2ff;
  color: #222d5a;
}

.products-menu-all i {
  font-size: 11px;
}

.products-menu.show {
  opacity: 1;
  pointer-events: auto;
  visibility: visible;
  transform: translateY(0);
}

.products-menu-item {
  width: 100%;
  min-height: 40px;
  margin: 0;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: #fff;
  color: #221c4d;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  text-align: start;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  appearance: none;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.products-menu-list--grid .products-menu-item {
  background: #fff;
}

.products-menu-item:hover {
  background: #f4f6fb;
  color: #222d5a;
}

.colors-menu {
  width: min(300px, 92vw);
  min-width: 260px;
  max-width: min(300px, 92vw);
  max-height: none;
  overflow: hidden;
}

.colors-menu .products-menu-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 0;
}

.colors-menu .products-menu-item {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  min-height: 48px;
  padding: 14px 16px;
  border: 0;
  border-radius: 0;
  border-bottom: 1px solid #eceff3;
  background: #fff;
  color: #221c4d;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  text-align: start;
  white-space: normal;
  overflow: visible;
  text-overflow: clip;

  &:last-child {
    border-bottom: 0;
  }

  &:hover {
    background: #f4f6fb;
    color: #222d5a;
  }
}

.colors-menu .products-menu-state {
  min-height: 48px;
  padding: 14px 16px;
}

.left :deep(.dropdown-profile .dropdown-menu) {
  width: min(245px, calc(100vw - 24px));
  min-width: 220px;
  padding: 8px !important;
  border: 1px solid #eef1f6;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.16);
}

.left :deep(.dropdown-profile .dropdown-item) {
  min-height: 42px;
  padding: 8px 10px !important;
  border-radius: 8px;
  font-size: 14px !important;
  line-height: 1.35 !important;
  gap: 10px;
  white-space: nowrap;
}

.left :deep(.dropdown-profile .dropdown-item:hover),
.left :deep(.dropdown-profile .dropdown-item:focus) {
  background: #f6f8fc;
}

.left :deep(.dropdown-profile .text) {
  display: block;
  min-width: 0;
  overflow: hidden;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.left :deep(.drop-lang .dropdown-item) {
  min-height: 0;
  padding: 2px 6px !important;
  font-size: 12px;
  line-height: 1;
}

.left :deep(.dropdown-profile .hint-img) {
  width: 30px;
  height: 30px;
  min-width: 30px;
  margin-inline-end: 8px;
}

.left :deep(.dropdown-profile .hint-img .img) {
  width: 17px;
  height: 17px;
  object-fit: contain;
}

.left :deep(.dropdown-profile .arrow-image) {
  width: 12px;
  height: 12px;
  margin-inline-start: 8px;
  flex: 0 0 auto;
}

.left :deep(.dropdown-profile .logout-btn) {
  margin: 6px 0 0;
  padding: 9px 10px;
  border-radius: 8px;
  font-size: 13px;
}

.left :deep(.drop-lang .dropdown-menu) {
  width: max-content;
  min-width: 0;
  padding: 0 !important;
  border-radius: 8px;
  overflow: hidden;
}

@media (max-width: 1200px) {
  .nav-links--desktop {
    display: none !important;
  }

  .header-mobile-hidden {
    display: none !important;
  }

  .left :deep(.dropdown-profile) {
    display: block !important;
    max-width: 132px;
  }

  .left :deep(.profile-hint) {
    height: 48px;
    max-width: 132px;
    padding-inline: 8px;
  }

  .left :deep(.profile-hint .user-image) {
    width: 30px;
    height: 30px;
    flex: 0 0 30px;
  }

  .left :deep(.user-name) {
    max-width: 74px;
    font-size: 12px;
  }

  .left :deep(.btn-login) {
    display: inline-flex !important;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 48px;
    max-width: 128px;
    padding-inline: 10px;
  }

  .left :deep(.btn-login .sign-icon) {
    flex: 0 0 auto;
    font-size: 14px;
  }

  .left :deep(.btn-login .login-text) {
    max-width: 82px;
    font-size: 12px;
  }
}

.mobile-nav-drawer {
  position: fixed;
  top: 0;
  // inline-start = right in RTL (ar), left in LTR (en)
  inset-inline-start: 0;
  width: min(84vw, 340px);
  min-width: 278px;
  height: 100dvh;
  background: #fff;
  z-index: 5;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-shadow: 8px 0 24px rgba(15, 23, 42, 0.12);

  html[dir="rtl"] & {
    box-shadow: -8px 0 24px rgba(15, 23, 42, 0.12);
  }
}

.mobile-nav-drawer__toolbar {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid #eceff3;
}

.mobile-nav-drawer__tool {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  padding: 0;
  border: 0;
  background: #fff;
  color: #1f2937;
  font-size: 22px;
  text-decoration: none;
  cursor: pointer;

  &:not(:last-child) {
    border-inline-end: 1px solid #eceff3;
  }

  &--lang {
    :deep(.drop-lang),
    :deep(.lang-switch-btn) {
      width: 100%;
      min-height: 56px;
      justify-content: center;
      padding: 0;
      background: transparent !important;
      border-radius: 0;
      color: #1f2937;
    }

    :deep(.lang-switch-text) {
      display: none;
    }

    :deep(.notification) {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    :deep(.notification img) {
      width: 24px;
      height: 24px;
      filter: brightness(0) saturate(100%);
      opacity: 0.82;
    }
  }
}

.mobile-nav-drawer__menu {
  display: flex;
  flex-direction: column;
}

.mobile-nav-drawer__group {
  border-bottom: 1px solid #eceff3;
}

.mobile-nav-drawer__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 58px;
  padding: 0 20px;
  border: 0;
  background: #fff;
  color: #1f2937;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  text-align: start;
  text-decoration: none;
  cursor: pointer;

  &.active .mobile-nav-drawer__label {
    color: #4a86d4;
  }

  &--leaf {
    justify-content: flex-start;
  }
}

.mobile-nav-drawer__label {
  flex: 1;
  color: #1f2937;
}

.mobile-nav-drawer__chevron {
  flex: 0 0 auto;
  color: #667085;
  font-size: 13px;
  transition: transform 0.2s ease;

  &.open {
    transform: rotate(180deg);
  }
}

.mobile-nav-drawer__submenu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 0 10px;
  background: #fafbfc;
}

.mobile-nav-drawer__submenu-state {
  display: flex;
  justify-content: center;
  padding: 12px 0;
}

.mobile-nav-drawer__submenu-item {
  display: block;
  width: 100%;
  padding: 14px 20px;
  border: 0;
  border-bottom: 1px solid #eceff3;
  background: transparent;
  color: #344054;
  font-size: 14px;
  line-height: 1.45;
  text-align: start;
  text-decoration: none;
  cursor: pointer;

  &:last-child {
    border-bottom: 0;
  }

  &--all {
    color: var(--main, #222d5a);
    font-weight: 700;
    border-top: 1px solid #eceff3;
  }
}

.nav-overlay__close {
  position: fixed;
  top: 18px;
  // Opposite side of the drawer: left in RTL, right in LTR
  inset-inline-end: 18px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #fff;
  font-size: 28px;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;

  .nav-overlay.show & {
    opacity: 1;
    pointer-events: auto;
  }
}

@media (max-width: 1200px) {
  .left :deep(.dropdown-profile .dropdown-item) {
    padding: 8px 10px !important;
    line-height: 1.35 !important;
  }
}
</style>

<style lang="scss" scoped>
.inner-header {
  position: relative;
  overflow: hidden;

  .hint-header {
    display: inline-block;
    white-space: nowrap;
    animation: moveText var(--marquee-duration, 20s) linear infinite alternate;
  }
}

@keyframes moveText {
  0% {
    transform: translateX(var(--start-x, 0px));
  }
  100% {
    transform: translateX(var(--end-x, -100%));
  }
}
</style>
