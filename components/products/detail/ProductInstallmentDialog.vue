<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    class="custum_dialog_width tabby-dialog"
    :draggable="false"
  >
    <template #header>
      <div class="tabby-header">
        <img
          v-if="currentInstallmentType === 'tabby'"
          :src="installmentData?.tabby?.logo"
          loading="lazy"
          :alt="$t('Products.tabby')"
          class="tabby-logo"
        />
        <img
          v-if="currentInstallmentType === 'tamara'"
          :src="installmentData?.tamara?.logo"
          loading="lazy"
          :alt="$t('Products.tamara')"
          class="tabby-logo"
        />
      </div>
    </template>

    <div class="tabby-content">
      <!-- Hero Image Section -->
      <div class="tabby-hero">
        <img
          src="@/assets/images/taby-frame.png"
          :alt="
            currentInstallmentType === 'tabby'
              ? $t('Products.tabby')
              : $t('Products.tamara')
          "
          class="hero-image"
        />
        <div class="hero-text">
          <h2>{{ $t("Products.pay_comfortably") }}</h2>
          <p>{{ $t("Products.split_purchases_4") }}</p>
        </div>
      </div>

      <!-- Installment Options -->
      <div class="installment-options" v-if="currentInstallmentPlans?.length">
        <div
          class="option-card"
          v-for="(plan, index) in currentInstallmentPlans"
          :key="index"
        >
          <div class="option-header">
            <h3>{{ plan.count }} {{ $t("Products.installments") }}</h3>
            <p class="price">
              {{ plan.per_month }}
              <img
                src="@/assets/images/Saudi_Riyal.svg"
                :alt="$t('Products.currency')"
                class="currency-img"
              />
              /{{ $t("Products.per_month") }}
            </p>
          </div>
          <p class="option-desc">{{ $t("Products.no_fees") }}</p>
        </div>
      </div>

      <!-- How it Works -->
      <div class="how-it-works">
        <h3 class="section-title">{{ $t("Products.usage_mechanism") }}</h3>
        <div class="steps">
          <div
            class="step"
            v-for="(step, index) in installmentData?.usage_steps"
            :key="index"
          >
            <span class="step-number">{{ index + 1 }}</span>
            <p>{{ step }}</p>
          </div>
        </div>
      </div>

      <!-- Features -->
      <div class="features">
        <div class="feature-card">
          <div class="feature-icon">
            <img
              src="@/assets/images/first-payment.png"
              :alt="$t('Products.usage_mechanism')"
            />
          </div>
          <div class="feature-content">
            <h4>{{ $t("Products.sharia_compliant") }}</h4>
            <p>{{ $t("Products.sharia_desc") }}</p>
          </div>
        </div>

        <div class="feature-card">
          <div class="feature-icon whatsapp">
            <img
              src="@/assets/images/sec-payment.png"
              :alt="$t('Products.usage_mechanism')"
            />
          </div>
          <div class="feature-content">
            <h4>
              {{ $t("Products.shop_safely_with") }}
              {{
                currentInstallmentType === "tabby"
                  ? $t("Products.tabby")
                  : $t("Products.tamara")
              }}
            </h4>
            <p>{{ $t("Products.buyer_protection") }}</p>
          </div>
        </div>
      </div>

      <!-- CTA Button -->
      <button class="custom-btn w-100" @click="$emit('update:visible', false)">
        {{ $t("Products.continue_shopping_btn") }}
      </button>

      <div class="payments payment-brand">
        <div class="imgs" v-for="payment in brandTypies" :key="payment">
          <img
            :src="payment.image"
            :alt="payment.name || payment.title || $t('Global.pay_online')"
            class="payment-img"
          />
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  currentInstallmentType: { type: String, default: "tabby" },
  installmentData: { type: Object, default: null },
  currentInstallmentPlans: { type: Array, default: () => [] },
  brandTypies: { type: Array, default: () => [] },
});

defineEmits(["update:visible"]);
</script>

<style lang="scss" scoped>
.payment-brand {
  margin-top: 20px;
  .payments .imgs {
    background-color: transparent;
    padding: 0;
  }
}

.currency-img {
  width: 20px;
  height: 20px;
}

:deep(.tabby-dialog) {
  background-color: red;
  .p-dialog-header {
    padding: 0 !important;
    border-bottom: 1px solid #e5e5e5;
  }

  .p-dialog-content {
    padding: 0 !important;
    overflow-y: auto;
    max-height: 80vh;
    background-color: #f3f3f6 !important;
  }
}

.tabby-header {
  padding: 10px 10px 0 0;
  width: 100%;

  .close-btn {
    background: none;
    border: none;
    font-size: 20px;
    color: #333;
    cursor: pointer;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;

    &:hover {
      color: #000;
      transform: scale(1.1);
    }
  }

  .tabby-logo {
    height: 28px;
    width: auto;
  }
}

.tabby-content {
  padding: 0;

  .tabby-hero {
    position: relative;
    width: 100%;
    height: 200px;
    overflow: hidden;
    border-radius: 12px;
    margin-bottom: 24px;

    .hero-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .hero-text {
      position: absolute;
      bottom: 0;
      left: 0;
      text-align: start;
      color: #fff;
      z-index: 2;
      width: 100%;
      padding: 10px 20px;

      h2 {
        font-size: 19px;
        font-weight: 700;
        margin-bottom: 3px;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
      }

      p {
        font-size: 14px;
        font-weight: 400;
        margin: 0;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
      }
    }
  }

  .installment-options {
    display: flex;
    gap: 16px;
    margin-bottom: 32px;
    flex-direction: column;
    @media (max-width: 768px) {
      flex-direction: column;
    }

    .option-card {
      flex: 1;
      background: #fff;
      border-radius: 12px;
      padding: 15px;
      transition: all 0.3s ease;

      &:hover {
        border-color: var(--main);
        box-shadow: 0 4px 12px rgba(60, 219, 192, 0.15);
      }

      .option-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        h3 {
          font-size: 18px;
          font-weight: 700;
          color: #0f1124;
          margin: 0;
        }

        .price {
          font-size: 16px;
          font-weight: 700;
          color: var(--main);
          margin: 0;
        }
      }

      .option-desc {
        font-size: 14px;
        color: #666;
        margin: 0;
      }
    }
  }

  .how-it-works {
    padding: 15px 20px;
    margin-bottom: 32px;
    background-color: #fff;
    border-radius: 12px;
    .section-title {
      font-size: 20px;
      font-weight: 700;
      color: #0f1124;
      text-align: center;
      margin-bottom: 24px;
    }

    .steps {
      display: flex;
      flex-direction: column;
      gap: 16px;

      .step {
        display: flex;
        align-items: flex-start;
        gap: 16px;

        .step-number {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          background: #f3f3f6;
          color: #000;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        }

        p {
          flex: 1;
          font-size: 14px;
          color: #333;
          margin: 0;
          line-height: 1.6;
          padding-top: 4px;
        }
      }
    }
  }

  .features {
    margin-bottom: 32px;
    display: flex;
    flex-direction: column;
    gap: 16px;

    .feature-card {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 16px;
      background: #f8f8f8;
      border-radius: 12px;
      border: 1px solid #e5e5e5;

      .feature-icon {
        display: flex;
        img {
          flex-shrink: 0;
          max-height: 50px;
        }

        i {
          font-size: 24px;
          color: #fff;
        }
      }

      .feature-content {
        flex: 1;

        h4 {
          font-size: 16px;
          font-weight: 700;
          color: #0f1124;
          margin: 0 0 8px 0;
          line-height: 1.4;
        }

        p {
          font-size: 14px;
          color: #666;
          margin: 0;
          line-height: 1.5;
        }
      }
    }
  }

  .products_links {
    margin-bottom: 20px;

    .breadcrumb {
      .breadcrumb-list {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        list-style: none;
        margin: 0;
        padding: 0;

        .breadcrumb-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;

          &:not(:last-child)::after {
            content: "/";
            color: #9ca3af;
            font-size: 12px;
            margin-inline-start: 8px;
          }

          .breadcrumb-link {
            display: flex;
            align-items: center;
            gap: 6px;
            color: #6b7280;
            text-decoration: none;
            transition: color 0.2s ease;

            i {
              font-size: 14px;
              color: var(--main);
            }

            span {
              color: #6b7280;
              font-weight: 500;
            }

            &:hover {
              color: var(--main);

              span {
                color: var(--main);
              }
            }
          }

          &.active {
            span {
              color: #374151;
              font-weight: 600;
            }
          }
        }
      }
    }
  }
}

[dir="rtl"] {
  .tabby-header {
    flex-direction: row-reverse;
  }

  .products_links .breadcrumb .breadcrumb-list .breadcrumb-item {
    &:not(:last-child)::after {
      content: "\\";
    }
  }
}
</style>
