<template>
  <div>
  <Transition name="cart-mini">
    <div
      v-if="showCartMiniPulse && addedCartItem"
      class="cart-added-mini"
      dir="rtl"
    >
      <img
        :src="addedCartItem.image"
        :alt="addedCartItem.name"
        loading="lazy"
      />
      <span></span>
    </div>
  </Transition>

  <Transition name="cart-added">
    <aside
      v-if="successAddToCart && addedCartItem"
      class="cart-added-panel"
      dir="rtl"
    >
      <div class="cart-added-progress">
        <span
          :style="{ animationDuration: `${cartNoticeDuration}ms` }"
        ></span>
      </div>

      <div class="cart-added-head">
        <button
          type="button"
          class="cart-added-close"
          aria-label="Close"
          @click="$emit('close')"
        >
          <i class="fas fa-times"></i>
        </button>

        <strong>{{ $t("Products.add_to_cart_success") }}</strong>
        <span class="cart-added-check">
          <i class="fas fa-check"></i>
        </span>
      </div>

      <div class="cart-added-body">
        <img
          :src="addedCartItem.image"
          :alt="addedCartItem.name"
          class="cart-added-image"
          loading="lazy"
        />

        <div class="cart-added-info">
          <h3>{{ addedCartItem.name }}</h3>
          <p v-if="addedCartItem.variant">{{ addedCartItem.variant }}</p>
        </div>

        <strong class="cart-added-price">{{ addedCartItem.price }}</strong>
      </div>

      <div class="cart-added-actions">
        <NuxtLink
          :to="cartPath"
          class="cart-added-btn cart-added-btn-primary"
        >
          <i class="far fa-credit-card"></i>
          {{ $t("Products.go_to_cart") }}
        </NuxtLink>
        <button
          type="button"
          class="cart-added-btn cart-added-btn-secondary"
          @click="$emit('close')"
        >
          <i class="fas fa-shopping-bag"></i>
          {{ $t("Products.complete_shopping") }}
        </button>
      </div>
    </aside>
  </Transition>
  </div>
</template>

<script setup>
defineProps({
  showCartMiniPulse: { type: Boolean, default: false },
  successAddToCart: { type: Boolean, default: false },
  addedCartItem: { type: Object, default: null },
  cartNoticeDuration: { type: Number, default: 6500 },
  cartPath: { type: String, default: "/cart" },
});

defineEmits(["close"]);
</script>

<style lang="scss" scoped>
.cart-added-enter-active,
.cart-added-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.cart-added-enter-from,
.cart-added-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

.cart-mini-enter-active,
.cart-mini-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}

.cart-mini-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.82);
}

.cart-mini-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.36);
}

.cart-added-mini {
  position: fixed;
  top: 92px;
  right: 26px;
  z-index: 1301;
  width: 82px;
  height: 82px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.18);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;

  img {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    object-fit: cover;
    background: #f8fafc;
  }

  span {
    position: absolute;
    right: 2px;
    bottom: 10px;
    width: 16px;
    height: 16px;
    border: 3px solid #fff;
    border-radius: 50%;
    background: #0d8cff;
    box-shadow: 0 4px 10px rgba(13, 140, 255, 0.35);
  }
}

.cart-added-panel {
  position: fixed;
  top: 22px;
  right: 22px;
  z-index: 1300;
  width: min(500px, calc(100vw - 32px));
  padding: 20px 24px 24px;
  border: 1px solid #eef1f5;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.14);
  color: #111827;
}

.cart-added-progress {
  height: 10px;
  margin-bottom: 20px;
  background: #f3f4f6;
  overflow: hidden;

  span {
    display: block;
    width: 100%;
    height: 100%;
    background: #22c55e;
    transform-origin: left center;
    animation: cartNoticeProgress linear forwards;
  }
}

@keyframes cartNoticeProgress {
  from {
    transform: scaleX(1);
  }

  to {
    transform: scaleX(0);
  }
}

.cart-added-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid #eef1f5;

  strong {
    flex: 1;
    color: #111827;
    font-size: 18px;
    font-weight: 900;
    text-align: right;
  }
}

.cart-added-close {
  width: 30px;
  height: 30px;
  border: 0;
  background: transparent;
  color: #475467;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cart-added-check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #10b981;
  color: #fff;
  font-size: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cart-added-body {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 18px 0 20px;
}

.cart-added-image {
  width: 96px;
  height: 96px;
  border: 1px solid #eef1f5;
  border-radius: 8px;
  object-fit: cover;
  background: #f8fafc;
}

.cart-added-info {
  min-width: 0;

  h3 {
    margin: 0;
    color: #111827;
    font-size: 16px;
    font-weight: 900;
    line-height: 1.5;
  }

  p {
    margin: 6px 0 0;
    color: #667085;
    font-size: 13px;
    line-height: 1.4;
  }
}

.cart-added-price {
  color: #222d5a;
  font-size: 16px;
  font-weight: 900;
  white-space: nowrap;
}

.cart-added-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.cart-added-btn {
  min-height: 58px;
  border-radius: 0;
  font-size: 16px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-decoration: none;
}

.cart-added-btn-primary {
  border: 1px solid #111;
  background: #111;
  color: #fff;
}

.cart-added-btn-secondary {
  border: 1px solid #d9dee8;
  background: #fff;
  color: #111827;
}

@media (max-width: 640px) {
  .cart-added-panel {
    top: 12px;
    right: 12px;
    left: 12px;
    width: auto;
    padding: 16px;
  }

  .cart-added-mini {
    top: 78px;
    right: 18px;
    width: 68px;
    height: 68px;

    img {
      width: 58px;
      height: 58px;
    }
  }

  .cart-added-body {
    grid-template-columns: 74px minmax(0, 1fr);
  }

  .cart-added-image {
    width: 74px;
    height: 74px;
  }

  .cart-added-price {
    grid-column: 1 / -1;
    justify-self: start;
  }

  .cart-added-actions {
    grid-template-columns: 1fr;
  }
}
</style>
