<template>
  <!--========================= start footer ===============================-->
  <footer class="footer">
    <div class="inner-footer">
      <div class="container">
        <div class="parent-footer">
          <div class="section-footer">
            <div class="img-footer">
              <NuxtLink
                to="/"
                class="footer-logo"
                aria-label="Arabian Paints"
                title="Arabian Paints"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Arabian Paints" />
                <span v-else class="sr-only">Arabian Paints</span>
              </NuxtLink>

              <GlobalSocials :iconClass="true" />
            </div>
          </div>

          <div class="section-footer">
            <div class="links">
              <NuxtLink to="/" class="link"
                ><span class="hint-mark"></span>{{ $t("Home.home") }}</NuxtLink
              >
              <NuxtLink to="/categories" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.sections") }}</NuxtLink
              >
              <NuxtLink to="/colors" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.colors") }}</NuxtLink
              >
            </div>
          </div>
          <div class="section-footer">
            <div class="links">
              <NuxtLink to="/services" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.request_service") }}</NuxtLink
              >
              <NuxtLink to="/documented-work" class="link"
                ><span class="hint-mark"></span
                >{{ $t("documentedWork.page_title") }}</NuxtLink
              >
              <NuxtLink to="/about-site" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.about_site") }}</NuxtLink
              >
            </div>
          </div>

          <div class="section-footer">
            <div class="links">
              <NuxtLink to="/articles" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.Articles") }}</NuxtLink
              >
              <NuxtLink to="/ourworks" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.our_work") }}</NuxtLink
              >
              <NuxtLink to="/favourites" class="link"
                ><span class="hint-mark"></span
                >{{ $t("Home.my_favorites") }}</NuxtLink
              >
            </div>
          </div>

          <div class="section-footer">
            <div class="links">
              <NuxtLink to="/faq" class="link">{{
                $t("Home.Frequently_Asked_Questions")
              }}</NuxtLink>
              <NuxtLink to="/terms" class="link">{{
                $t("Home.terms_and_conditions")
              }}</NuxtLink>
              <NuxtLink to="/contact-us" class="link">{{
                $t("Home.connect_us")
              }}</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="copy-right">
      <div class="container inner">
        <h6 class="hint">
          <!-- {{ $t("Home.Design_programming") }} -->
          <NuxtLink
            to="/"
            target="_blank"
            class="hint-link"
            :aria-label="advertisement?.name || 'Arabian Paints'"
            :title="advertisement?.name || 'Arabian Paints'"
            >{{ advertisement?.name || "Arabian Paints" }}</NuxtLink
          >
        </h6>
        <div class="payments">
          <div class="imgs" v-for="payment in brandTypies" :key="payment">
            <img
              :src="payment.image"
              :alt="payment.name || payment.title || 'Payment method'"
              class="payment-img"
            />
          </div>
        </div>
        <h6 class="hint">
          {{ $t("Home.copy_right") }} <i class="far fa-copyright"></i>
          {{ advertisement?.copyright_year }}
        </h6>
      </div>
    </div>
  </footer>
</template>
<script setup>
const { advertisement, siteLogo } = storeToRefs(useGlobalStore());
const { data: brandTypies } = await useAsyncData(
  "footer-payment-brands",
  async () => {
    const { data, error } = await submitApiForm(
      "payment-brands",
      "",
      "needTokenNo",
      "get",
    );
    return !error && data?.key === "success" && Array.isArray(data.data)
      ? data.data
      : [];
  },
  { default: () => [] },
);
</script>
<style lang="scss">
.footer {
  // background: linear-gradient(to right, #4B3DAE, #221C4D);
  background: var(--footer-color);
}
.payments {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0 10px;
  @media (max-width: 800px) {
    order: 1;
    margin: 15px auto 0;
    flex-wrap: wrap;
  }
  .imgs {
    width: 45px;
    height: 30px;
    // opacity: .5;
    padding: 1px;
    border-radius: 4px;
    background-color: #f5f5f5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
.parent-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  align-items: start;

  @media (max-width: 550px) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 24px 20px;
  }
}
.inner-footer {
  padding: 20px 15px 20px;
  @media (max-width: 550px) {
    padding: 30px 0 0;
  }
  .foot-title {
    color: var(--main);
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 13px;
  }

  .links {
    min-width: 120px;

    .link {
      display: block;
      color: #fff;
      font-size: 14px;
      position: relative;
      line-height: 1.5;
      padding-inline-start: 16px;

      @media (max-width: 550px) {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 28px;
        padding-inline-start: 0;
        text-align: center;
        white-space: normal;
      }

      &::before {
        content: "";
        position: absolute;
        width: 10px;
        height: 2px;
        background-color: #fff;
        top: 50%;
        transform: translateY(-50%);
        @media (max-width: 550px) {
          display: none;
        }
      }
      &:not(:last-child) {
        margin-bottom: 15px;

        @media (max-width: 550px) {
          margin-bottom: 12px;
        }
      }
    }
  }
}

.copy-right {
  padding: 10px 0;
  border: 1px solid #222d5a3d;
  .inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0 15px;
    .hint {
      color: var(--wh);
      font-size: 13px;
      margin-bottom: 0;
    }

    @media (max-width: 550px) {
      justify-content: center;
    }
  }
}

.footer-logo {
  margin-bottom: 10px;
  display: block;
  text-align: center;
  margin-bottom: 10px;
  @media (max-width: 550px) {
    text-align: center;
  }
  img {
    object-fit: contain;
    width: clamp(60px, 24vw, 220px);
    @media (max-width: 800px) {
      width: 180px;
    }
  }
}

.hint-link {
  color: var(--wh);
}
.section-footer {
  &:first-child {
    @media (max-width: 550px) {
      display: flex;
      justify-content: center;
      width: 100%;
      grid-column: 1 / -1;
    }
  }
  &:not(:first-child) {
    @media (max-width: 550px) {
      width: 100%;
      justify-content: center;
      display: flex;
    }
  }
}
</style>

<style lang="scss">
.icon-class {
  margin-top: 15px;
  a {
    width: 33px !important;
    height: 33px !important;
    border-radius: 6px !important;
    background-color: transparent !important;
    border-color: transparent !important;
    padding: 0 !important;
  }
}
.payment-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  max-width: 100%;
  border-radius: 6px !important;
}
</style>
