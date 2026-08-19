<template>
  <section
    v-if="offer || loading"
    class="fashion-banner"
    dir="rtl"
    :style="bannerStyle"
  >
    <div class="promo-visual">
      <img
        :src="offer?.image || '/images/offer.png'"
        :alt="offer?.name || sectionHeader || 'عرض'"
      />
    </div>
    <div class="promo-copy">
      <h2>{{ offer?.name || sectionHeader || "جوتن: ألوان جديدة، عروض مميزة!" }}</h2>
      <p>
        {{
          offer?.description ||
          sectionDescription ||
          "جدد منزلك بأجمل دهانات جوتن الحديثة واستمتع بتخفيضات حصرية."
        }}
      </p>

      <div
        class="promo-cta"
        :class="{
          'is-celebrating': isCelebrating,
          'is-success': isSuccess,
          'is-pressed': isPressed,
        }"
      >
        <span class="promo-cta__glow" aria-hidden="true"></span>
        <span
          v-if="waveKey"
          :key="`wave-a-${waveKey}`"
          class="promo-cta__wave promo-cta__wave--outer"
          aria-hidden="true"
        ></span>
        <span
          v-if="waveKey"
          :key="`wave-b-${waveKey}`"
          class="promo-cta__wave promo-cta__wave--inner"
          aria-hidden="true"
        ></span>

        <span
          v-for="particle in particles"
          :key="particle.id"
          class="promo-cta__particle"
          :class="[`is-${particle.shape}`, { 'is-sparkle': particle.sparkle }]"
          :style="particle.style"
          aria-hidden="true"
        ></span>

        <component
          :is="offerLink ? 'a' : 'NuxtLink'"
          v-bind="ctaBind"
          class="promo-link"
          :class="{
            'is-success': isSuccess,
            'is-pressed': isPressed,
          }"
          :aria-busy="isCelebrating"
          @click="onCtaClick"
        >
          <template v-if="isSuccess">
            <span class="promo-link__check" aria-hidden="true">
              <i class="fa-solid fa-check"></i>
            </span>
            <span class="promo-link__label">{{ successLabel }}</span>
          </template>
          <template v-else>
            <span class="promo-link__label">{{
              $t("Home.discover_offers_period")
            }}</span>
            <i
              class="fa-regular fa-calendar promo-link__icon"
              aria-hidden="true"
            ></i>
          </template>
        </component>
      </div>

      <div
        v-if="timer.length"
        class="promo-timer"
        :aria-label="locale === 'en' ? 'Offer timer' : 'مؤقت العرض'"
        dir="ltr"
      >
        <span
          v-for="item in timer"
          :key="item.key"
          class="timer-item"
          dir="rtl"
        >
          <strong>{{ item.value }}</strong>
          <small>{{ item.label }}</small>
        </span>
      </div>

      <span v-if="sectionHeader" class="promo-note">{{ sectionHeader }}</span>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  offer: {
    type: Object,
    default: null,
  },
  sectionHeader: {
    type: String,
    default: "",
  },
  sectionDescription: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const { locale } = useI18n({ useScope: "global" });

const remaining = ref({
  weeks: 0,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
});

const isPressed = ref(false);
const isSuccess = ref(false);
const isCelebrating = ref(false);
const particles = ref([]);
const waveKey = ref(0);

let countdownTimer;
let celebrationTimer;
let pressTimer;

const PARTICLE_COLORS = [
  "#222D5A",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#3B82F6",
];
const PARTICLE_SHAPES = ["circle", "rect", "star"];

const successLabel = computed(() => (locale.value === "en" ? "Done!" : "تم!"));

const offerLink = computed(() => props.offer?.link || "");

const DEFAULT_OFFER_BG = "#bfe6de";

const normalizeOfferHex = (value) => {
  const raw = value?.toString().trim();
  if (!raw) return "";
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw)) return raw;
  if (/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw)) return `#${raw}`;
  return raw;
};

const isLightBackground = (color) => {
  const hex = normalizeOfferHex(color);
  if (!hex.startsWith("#")) return true;

  let raw = hex.slice(1);
  if (raw.length === 3) {
    raw = raw
      .split("")
      .map((ch) => `${ch}${ch}`)
      .join("");
  }
  if (raw.length !== 6) return true;

  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance >= 0.62;
};

const offerBackgroundColor = computed(
  () => normalizeOfferHex(props.offer?.background_color) || DEFAULT_OFFER_BG,
);

const offerTextColor = computed(() => {
  const fromApi = normalizeOfferHex(props.offer?.text_color);
  if (fromApi) return fromApi;
  return isLightBackground(offerBackgroundColor.value) ? "#1d2a35" : "#ffffff";
});

const offerMutedTextColor = computed(() => {
  if (props.offer?.text_color) {
    return offerTextColor.value;
  }
  return isLightBackground(offerBackgroundColor.value) ? "#34494d" : "rgba(255, 255, 255, 0.82)";
});

const bannerStyle = computed(() => ({
  backgroundColor: offerBackgroundColor.value,
  "--promo-text": offerTextColor.value,
  "--promo-muted": offerMutedTextColor.value,
  "--promo-timer-bg": isLightBackground(offerBackgroundColor.value)
    ? "rgba(255, 255, 255, 0.55)"
    : "rgba(255, 255, 255, 0.18)",
}));

const internalOffersPath = computed(() =>
  withLocalePath("/products", locale.value),
);

const ctaBind = computed(() =>
  offerLink.value
    ? { href: offerLink.value }
    : { to: internalOffersPath.value },
);

const prefersReducedMotion = () =>
  import.meta.client &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clearCelebrationTimers = () => {
  if (celebrationTimer) {
    window.clearTimeout(celebrationTimer);
    celebrationTimer = undefined;
  }
  if (pressTimer) {
    window.clearTimeout(pressTimer);
    pressTimer = undefined;
  }
};

const stopCountdown = () => {
  if (!import.meta.client || !countdownTimer) {
    return;
  }

  window.clearInterval(countdownTimer);
  countdownTimer = undefined;
};

const startCountdown = () => {
  if (!import.meta.client) {
    return;
  }

  stopCountdown();
  countdownTimer = window.setInterval(tickRemaining, 1000);
};

const pad = (value) => String(value).padStart(2, "0");

const emptyRemaining = () => ({
  weeks: 0,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
});

const syncRemaining = () => {
  const source = props.offer?.remaining;

  if (!source) {
    remaining.value = emptyRemaining();
    return;
  }

  remaining.value = {
    weeks: Number(source.weeks || 0),
    days: Number(source.days || 0),
    hours: Number(source.hours || 0),
    minutes: Number(source.minutes || 0),
    seconds: Number(source.seconds || 0),
  };
};

const tickRemaining = () => {
  let { weeks, days, hours, minutes, seconds } = remaining.value;

  if (weeks + days + hours + minutes + seconds <= 0) {
    stopCountdown();
    return;
  }

  if (seconds > 0) {
    seconds -= 1;
  } else if (minutes > 0) {
    minutes -= 1;
    seconds = 59;
  } else if (hours > 0) {
    hours -= 1;
    minutes = 59;
    seconds = 59;
  } else if (days > 0) {
    days -= 1;
    hours = 23;
    minutes = 59;
    seconds = 59;
  } else if (weeks > 0) {
    weeks -= 1;
    days = 6;
    hours = 23;
    minutes = 59;
    seconds = 59;
  }

  remaining.value = { weeks, days, hours, minutes, seconds };
};

const timerLabels = computed(() =>
  locale.value === "en"
    ? {
        weeks: "Weeks",
        days: "Days",
        hours: "Hours",
        minutes: "Minutes",
        seconds: "Seconds",
      }
    : {
        weeks: "أسابيع",
        days: "أيام",
        hours: "ساعة",
        minutes: "دقيقة",
        seconds: "ثانية",
      },
);

const timer = computed(() =>
  [
    { key: "weeks", value: remaining.value.weeks },
    { key: "days", value: remaining.value.days },
    { key: "hours", value: remaining.value.hours },
    { key: "minutes", value: remaining.value.minutes },
    { key: "seconds", value: remaining.value.seconds },
  ]
    .filter((item) => item.value > 0)
    .map((item) => ({
      key: item.key,
      value: pad(item.value),
      label: timerLabels.value[item.key],
    })),
);

const spawnCelebrationParticles = () => {
  if (!import.meta.client || prefersReducedMotion()) {
    particles.value = [];
    return;
  }

  const isMobile = window.matchMedia("(max-width: 550px)").matches;
  const burstCount = isMobile ? 12 : 18;
  const sparkleCount = isMobile ? 3 : 5;
  const distance = isMobile ? 46 : 70;
  const stamp = Date.now();

  const burst = Array.from({ length: burstCount }, (_, index) => {
    const angle =
      (Math.PI * 2 * index) / burstCount + (Math.random() - 0.5) * 0.45;
    const radius = distance * (0.55 + Math.random() * 0.45);
    return {
      id: `burst-${stamp}-${index}`,
      shape: PARTICLE_SHAPES[index % PARTICLE_SHAPES.length],
      sparkle: false,
      style: {
        "--dx": `${Math.cos(angle) * radius}px`,
        "--dy": `${Math.sin(angle) * radius}px`,
        "--rot": `${Math.round(Math.random() * 360)}deg`,
        "--delay": `${Math.round(Math.random() * 70)}ms`,
        "--color": PARTICLE_COLORS[index % PARTICLE_COLORS.length],
      },
    };
  });

  const sparkles = Array.from({ length: sparkleCount }, (_, index) => {
    const angle = (Math.PI * 2 * index) / sparkleCount + 0.35;
    const radius = distance * (0.35 + Math.random() * 0.3);
    return {
      id: `sparkle-${stamp}-${index}`,
      shape: "star",
      sparkle: true,
      style: {
        "--dx": `${Math.cos(angle) * radius}px`,
        "--dy": `${Math.sin(angle) * radius}px`,
        "--rot": `${Math.round(20 + Math.random() * 40)}deg`,
        "--delay": `${80 + Math.round(Math.random() * 120)}ms`,
        "--color": index % 2 === 0 ? "#ffffff" : "#222D5A",
      },
    };
  });

  particles.value = [...burst, ...sparkles];
};

const proceedToOffers = async () => {
  const link = offerLink.value;

  if (link) {
    if (/^https?:\/\//i.test(link)) {
      window.location.assign(link);
      return;
    }

    await navigateTo(link);
    return;
  }

  await navigateTo(internalOffersPath.value);
};

const resetCtaState = () => {
  isPressed.value = false;
  isSuccess.value = false;
  isCelebrating.value = false;
  particles.value = [];
  waveKey.value = 0;
};

const onCtaClick = async (event) => {
  // Keep modifier shortcuts (new tab / window) behaving normally.
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button === 1
  ) {
    return;
  }

  if (isCelebrating.value) {
    event.preventDefault();
    return;
  }

  event.preventDefault();

  isCelebrating.value = true;
  isPressed.value = true;
  waveKey.value += 1;

  const pressHoldMs = prefersReducedMotion() ? 120 : 320;

  pressTimer = window.setTimeout(() => {
    isPressed.value = false;
    isSuccess.value = true;
    spawnCelebrationParticles();
  }, pressHoldMs);

  // Keep success visible a bit after the press/wave finishes.
  const holdMs = prefersReducedMotion() ? 420 : 1100;

  celebrationTimer = window.setTimeout(async () => {
    try {
      await proceedToOffers();
    } finally {
      // Reset for when the user returns via browser back.
      resetCtaState();
    }
  }, holdMs);
};

watch(
  () => props.offer,
  () => {
    syncRemaining();
    startCountdown();
  },
  { immediate: true, deep: true },
);

onUnmounted(() => {
  stopCountdown();
  clearCelebrationTimers();
});
</script>

<style lang="scss" scoped>
.fashion-banner {
  height: 420px;
  margin: 82px 0 0;
  background: #bfe6de;
  display: grid;
  grid-template-columns: 48% 52%;
  align-items: stretch;
  overflow: hidden;
}

.promo-copy {
  position: relative;
  z-index: 1;
  padding: 66px 8vw 42px 32px;
  color: var(--promo-text, #1d2a35);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  text-align: center;
}

.promo-copy h2 {
  max-width: 360px;
  margin: 0 0 18px;
  font-size: 28px;
  font-weight: 900;
  line-height: 1.35;
  color: var(--promo-text, #1d2a35);
}

.promo-copy p {
  max-width: 390px;
  margin: 0 0 16px;
  color: var(--promo-muted, #34494d);
  font-size: 14px;
  line-height: 1.9;
}

.promo-cta {
  --promo-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --cta-primary: #222d5a;
  --cta-success: #22c55e;

  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 18px;
  margin-bottom: 28px;
  overflow: visible;
}

.promo-cta__glow {
  position: absolute;
  inset: -18px;
  z-index: 0;
  pointer-events: none;
  border-radius: 999px;
  background: radial-gradient(
    circle,
    rgba(34, 45, 90, 0.28) 0%,
    rgba(255, 255, 255, 0.18) 38%,
    transparent 70%
  );
  opacity: 0;
  transform: scale(0.85);
}

.promo-cta.is-celebrating .promo-cta__glow {
  animation: promo-glow-pulse 0.9s var(--promo-ease) forwards;
}

/* Expanding circular press wave — small, sharp, fade to hidden */
.promo-cta__wave {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 0;
  width: 36px;
  height: 36px;
  pointer-events: none;
  border: 1.5px solid #222d5a;
  border-radius: 50%;
  background: transparent;
  box-shadow: none;
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.4);
}

.promo-cta__wave--outer {
  animation: promo-circle-wave 0.5s var(--promo-ease) forwards;
}

.promo-cta__wave--inner {
  width: 28px;
  height: 28px;
  border-color: #222d5a;
  animation: promo-circle-wave 0.5s var(--promo-ease) 0.07s forwards;
}

.promo-cta__particle {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  width: 6px;
  height: 6px;
  pointer-events: none;
  background: var(--color, #222d5a);
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.35) rotate(0deg);
  animation: promo-particle-burst 1s var(--promo-ease) var(--delay, 0ms) forwards;
}

.promo-cta__particle.is-circle {
  border-radius: 50%;
}

.promo-cta__particle.is-rect {
  width: 5px;
  height: 8px;
  border-radius: 1px;
}

.promo-cta__particle.is-star {
  width: 7px;
  height: 7px;
  background: transparent;
  box-shadow: 0 0 0 0 transparent;

  &::before,
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--color, #fff);
    clip-path: polygon(
      50% 0%,
      61% 35%,
      98% 35%,
      68% 57%,
      79% 91%,
      50% 70%,
      21% 91%,
      32% 57%,
      2% 35%,
      39% 35%
    );
  }
}

.promo-cta__particle.is-sparkle {
  width: 8px;
  height: 8px;
  animation-name: promo-sparkle;
  animation-duration: 0.85s;
}

.promo-link {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 210px;
  min-height: 50px;
  padding: 13px 28px;
  overflow: hidden;
  isolation: isolate;
  border: 0;
  border-radius: 999px;
  background: var(--cta-primary, #222d5a);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  text-decoration: none;
  box-shadow: 0 8px 18px -10px rgba(34, 45, 90, 0.45);
  transition:
    transform 0.35s var(--promo-ease),
    box-shadow 0.35s var(--promo-ease),
    background-color 0.35s var(--promo-ease),
    color 0.35s var(--promo-ease);

  /* Soft highlight sweep */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -40%;
    width: 40%;
    height: 100%;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.28) 50%,
      transparent 100%
    );
    transform: translateX(0);
    opacity: 0;
  }

  /* Press ripple */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    border-radius: inherit;
    background: radial-gradient(
      circle,
      rgba(255, 255, 255, 0.28) 0%,
      transparent 62%
    );
    opacity: 0;
    transform: scale(0.4);
  }
}

.promo-link__label {
  position: relative;
}

.promo-link__icon {
  position: relative;
  font-size: 14px;
  transition: transform 0.35s var(--promo-ease);
}

.promo-link__check {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: linear-gradient(180deg, #34d399 0%, #22c55e 100%);
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(34, 197, 94, 0.35);
  animation: promo-check-pop 0.38s var(--promo-ease) both;

  i {
    font-size: 11px;
    line-height: 1;
  }
}

.promo-link.is-pressed,
.promo-link:active:not(.is-success) {
  transform: scale(0.97) !important;
  /* Keep a tight shadow — no large border-like glow on press */
  box-shadow: 0 3px 8px -4px rgba(34, 45, 90, 0.28) !important;

  &::after {
    opacity: 0.55;
    transform: scale(1);
    transition:
      opacity 0.25s ease,
      transform 0.25s var(--promo-ease);
  }
}

.promo-cta.is-pressed .promo-link:not(.is-success) {
  transform: scale(0.97);
  box-shadow: 0 3px 8px -4px rgba(34, 45, 90, 0.28);
}

.promo-link.is-success {
  background: #ffffff;
  color: var(--cta-primary, #222d5a);
  box-shadow:
    0 10px 22px -12px rgba(34, 45, 90, 0.28),
    0 0 0 1px rgba(34, 45, 90, 0.06);
}

@media (hover: hover) and (pointer: fine) {
  .promo-link:not(.is-success):not(.is-pressed):hover,
  .promo-link:not(.is-success):not(.is-pressed):focus-visible {
    transform: translateY(-2px);
    box-shadow:
      0 14px 26px -12px rgba(34, 45, 90, 0.5),
      0 0 0 4px rgba(34, 45, 90, 0.1);
    outline: none;

    &::before {
      opacity: 1;
      animation: promo-sheen 0.7s var(--promo-ease) forwards;
    }

    .promo-link__icon {
      transform: translateY(-1px) rotate(-8deg);
    }
  }
}

@keyframes promo-sheen {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(320%);
  }
}

@keyframes promo-circle-wave {
  0% {
    opacity: 0.85;
    transform: translate(-50%, -50%) scale(0.35);
  }
  40% {
    opacity: 0.45;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.85);
  }
}

@keyframes promo-glow-pulse {
  0% {
    opacity: 0;
    transform: scale(0.85);
  }
  35% {
    opacity: 0.3;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.12);
  }
}

@keyframes promo-particle-burst {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(0.4) rotate(0deg);
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(
        calc(-50% + var(--dx)),
        calc(-50% + var(--dy))
      )
      scale(1)
      rotate(var(--rot));
  }
}

@keyframes promo-sparkle {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0) rotate(0deg);
  }
  40% {
    opacity: 1;
    transform: translate(
        calc(-50% + var(--dx) * 0.4),
        calc(-50% + var(--dy) * 0.4)
      )
      scale(1)
      rotate(var(--rot));
  }
  100% {
    opacity: 0;
    transform: translate(
        calc(-50% + var(--dx)),
        calc(-50% + var(--dy))
      )
      scale(0.6)
      rotate(calc(var(--rot) + 20deg));
  }
}

@keyframes promo-check-pop {
  0% {
    transform: scale(0.7);
  }
  65% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .promo-link,
  .promo-link::before,
  .promo-link::after,
  .promo-link__icon,
  .promo-link__check,
  .promo-cta__glow,
  .promo-cta__particle,
  .promo-cta__wave {
    transition: none !important;
    animation: none !important;
  }

  .promo-cta.is-celebrating .promo-cta__glow {
    opacity: 0.18;
    transform: scale(1);
  }

  .promo-link:hover,
  .promo-link:focus-visible,
  .promo-link.is-pressed,
  .promo-link:active:not(.is-success) {
    transform: none !important;
  }

  .promo-cta__particle,
  .promo-cta__wave {
    display: none;
  }
}

.promo-timer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}

.timer-item {
  width: 58px;
  height: 58px;
  border: 2px solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  background: var(--promo-timer-bg, rgba(255, 255, 255, 0.2));
  color: var(--promo-text, #1d2a35);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1.1;
}

.timer-item strong {
  font-size: 17px;
  font-weight: 900;
}

.timer-item small {
  margin-top: 4px;
  font-size: 10px;
  color: var(--promo-muted, #34494d);
}

.promo-note {
  color: var(--promo-muted, #34494d);
  font-size: 12px;
  font-weight: 700;
}

.promo-visual {
  min-height: 100%;
  overflow: hidden;
}

.promo-visual img {
  width: 100%;
  height: 100%;
  min-height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
}

@media (max-width: 992px) {
  .fashion-banner {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 560px;
  }

  .promo-copy {
    padding: 48px 24px 30px;
    align-items: center;
    text-align: center;
  }

  .promo-visual,
  .promo-visual img {
    min-height: 300px;
    height: 300px;
  }
}

@media (max-width: 550px) {
  .fashion-banner {
    height: auto;
    min-height: 500px;
    margin-top: 50px;
  }

  .promo-copy h2 {
    font-size: 23px;
  }

  .promo-cta {
    margin-top: 14px;
    margin-bottom: 22px;
  }

  .promo-link {
    min-width: 0;
    width: auto;
    padding-inline: 22px;
  }

  .promo-timer {
    gap: 8px;
  }

  .timer-item {
    width: 50px;
    height: 50px;
  }

  .promo-visual,
  .promo-visual img {
    min-height: 240px;
    height: 240px;
  }
}
</style>
