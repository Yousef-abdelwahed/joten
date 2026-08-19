<template>
  <div>
    <div class="container">
      <GlobalBreadcrumb :items="breadcrumbItems" />
    </div>
    <ColorsColorTrendsSection endpoint="trendy-colors" />
  </div>
</template>

<script setup>
definePageMeta({
  titleKey: "Home.trending_colors",
});

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb([
  { labelKey: "Titles.BestSellingColor" },
]);
</script>
