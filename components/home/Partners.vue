<template>
  <section v-if="displayPartners.length || loading" class="partners-section">
    <div class="container">
      <div class="section-heading">
        <span>{{ header || $t("Home.partners") }}</span>
        <h2>{{ header || $t("Home.partners") }}</h2>
        <p>
          {{
            description ||
            `${$t("Home.partners_description")} ${$t("Home.partners_description_inside_saudi_arabia")}`
          }}
        </p>
      </div>

      <div
        class="partners-grid"
        :class="{ 'partners-grid--mobile-slider': displayPartners.length > 2 }"
      >
        <component
          :is="partner.link ? 'a' : 'article'"
          v-for="partner in displayPartners"
          :key="partner.id || partner.title"
          v-bind="partner.link ? { href: partner.link } : {}"
          class="partner-card"
        >
          <div class="partner-logo">
            <img
              v-if="partner.image"
              :src="partner.image"
              :alt="partner.title"
              class="partner-image"
            />
            <span v-else>{{ partner.title }}</span>
          </div>
          <p>{{ partner.title }}</p>
        </component>
      </div>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  header: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  partners: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const displayPartners = computed(() => props.partners || []);
</script>

<style lang="scss" scoped>
.partners-section {
  padding: 80px 0;
  background: #fff;
}

.section-heading {
  width: min(640px, 100%);
  margin: 0 auto 48px;
  text-align: center;

  span {
    display: inline-flex;
    padding: 6px 16px;
    border-radius: 999px;
    background: #f1f0fa;
    color: #221c4d;
    font-size: 13px;
    font-weight: 800;
  }

  h2 {
    margin: 12px 0;
    color: #221c4d;
    font-size: 36px;
    font-weight: 900;
  }

  p {
    margin: 0;
    color: #697085;
    line-height: 1.7;
  }
}

.partners-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 24px 20px;
}

.partner-card {
  height: 140px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: 1px solid #e5e9f4;
  border-radius: 12px;
  background: #fff;
  text-decoration: none;

  p {
    margin: 0;
    color: #221c4d;
    font-size: 13px;
    font-weight: 800;
  }
}

.partner-logo {
  width: 80px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #f2fbff, #f7f0ff);
  color: #221c4d;
  font-size: 16px;
  font-weight: 900;
  overflow: hidden;
}

.partner-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

@media (max-width: 992px) {
  .partners-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 550px) {
  .partners-section {
    padding: 54px 0;
  }

  .partners-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
  }

  .partners-grid--mobile-slider {
    display: flex;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 16px;
    margin-inline: -16px;
    padding: 0 16px 6px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .partner-card {
      flex: 0 0 min(46vw, 170px);
      scroll-snap-align: start;
    }
  }

  .partner-card {
    min-height: 142px;
  }

  .partner-logo {
    width: 86px;
    height: 54px;
  }

  .section-heading h2 {
    font-size: 26px;
  }
}
</style>
