<template>
  <nav class="app-breadcrumb" aria-label="breadcrumb">
    <ol class="breadcrumb-list">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="breadcrumb-item"
        :class="{ active: index === items.length - 1 }"
        :aria-current="index === items.length - 1 ? 'page' : undefined"
      >
        <NuxtLink
          v-if="item.to && index !== items.length - 1"
          :to="item.to"
          :prefetch="false"
          class="breadcrumb-link"
        >
          <i v-if="index === 0" class="fas fa-home" aria-hidden="true"></i>
          <span>{{ item.label }}</span>
        </NuxtLink>
        <span v-else class="breadcrumb-current">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});
</script>

<style lang="scss" scoped>
.app-breadcrumb {
  padding-top: 30px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    padding-top: 12px;
    margin-bottom: 16px;
  }
}

.breadcrumb-list {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    gap: 6px;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 8px;
  font-size: 14px;
  color: #374151;
  white-space: nowrap;

  &:not(:last-child)::after {
    content: ">";
    flex-shrink: 0;
    color: #9ca3af;
    font-size: 12px;
    margin-inline-start: 8px;
  }

  @media (max-width: 768px) {
    gap: 4px;
    font-size: 13px;

    &:not(:last-child)::after {
      margin-inline-start: 4px;
      font-size: 11px;
    }

    /* Only truncate a very long current page title */
    &.active .breadcrumb-current {
      display: inline-block;
      max-width: min(70vw, 280px);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.breadcrumb-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #6b7280;
  text-decoration: none;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.2s ease;

  i {
    flex-shrink: 0;
    font-size: 14px;
    color: var(--main, #222d5a);
  }

  &:hover {
    color: var(--main, #222d5a);
  }

  @media (max-width: 768px) {
    gap: 4px;
    min-height: 32px;
    padding-block: 4px;

    i {
      font-size: 13px;
    }
  }
}

.breadcrumb-current {
  color: #374151;
  font-weight: 600;
  white-space: nowrap;
}

[dir="rtl"] .breadcrumb-item:not(:last-child)::after {
  content: ">";
}
</style>
