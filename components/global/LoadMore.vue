<template>
  <div v-if="total > 0" class="load-more">
    <button
      v-if="hasMore"
      type="button"
      class="load-more__btn"
      :disabled="loading"
      @click="$emit('load-more')"
    >
      <i v-if="loading" class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
      <span>{{ buttonLabel }}</span>
    </button>

    <p class="load-more__count">
      {{ countLabel }}
    </p>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  shown: {
    type: Number,
    default: 0,
  },
  total: {
    type: Number,
    default: 0,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  /** i18n key with { shown, total } placeholders */
  countKey: {
    type: String,
    default: "Global.showing_count",
  },
  buttonKey: {
    type: String,
    default: "Global.load_more",
  },
});

defineEmits(["load-more"]);

const { t } = useI18n({ useScope: "global" });

const hasMore = computed(() => props.shown < props.total);

const buttonLabel = computed(() => t(props.buttonKey));

const countLabel = computed(() =>
  t(props.countKey, {
    shown: props.shown,
    total: props.total,
  }),
);
</script>

<style lang="scss" scoped>
.load-more {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-top: 40px;
  margin-bottom: 16px;
  padding-bottom: 8px;
}

.load-more__btn {
  min-width: 168px;
  min-height: 48px;
  padding: 0 28px;
  border: 1px solid #172033;
  border-radius: 4px;
  background: #fff;
  color: #172033;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;

  &:hover:not(:disabled) {
    background: #172033;
    color: #fff;
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
}

.load-more__count {
  margin: 0;
  color: #667085;
  font-size: 14px;
  text-align: center;
}

@media (max-width: 768px) {
  .load-more {
    margin-top: 32px;
  }

  .load-more__btn {
    width: 100%;
    max-width: 320px;
  }
}
</style>
