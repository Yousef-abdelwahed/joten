<template>
  <section class="branches-section">
    

    <div class="container">
      <div class="branches-filter-bar" dir="rtl">
        <div class="branches-city-controls">
          <button
            v-for="city in cityFilters"
            :key="city.id"
            type="button"
            class="branches-city-pill"
            :class="{ active: selectedCity === city.id }"
            @click="selectCity(city.id)"
          >
            {{ city.label }}
          </button>
          <select
            v-model="selectedCity"
            class="branches-city-select"
            aria-label="جميع المدن"
            @change="selectCity(selectedCity)"
          >
            <option value="all">جميع المدن</option>
            <option v-for="city in cityFilters" :key="city.id" :value="city.id">
              {{ city.label }}
            </option>
          </select>
        </div>
        <span class="branches-country-chip">
          المملكة العربية ا لسعودية
          <span class="branches-country-flag">🇸🇦</span>
        </span>
      </div>

      <div class="branches-layout bg-white rounded-lg shadow-sm p-4">
        <div class="branches-mobile-picker" dir="rtl">
          <div class="branches-mobile-picker__header">
            <h3>قائمة الفروع</h3>
            <span class="branches-count">
              {{ branchCountLabel }}
            </span>
          </div>
          <select
            class="branches-branch-select"
            :value="activeBranch?.id || ''"
            aria-label="اختيار الفرع"
            @change="selectBranchById($event.target.value)"
          >
            <option
              v-for="branch in filteredBranches"
              :key="branch.id"
              :value="branch.id"
            >
              {{ branch.name }} - {{ branch.city }}
            </option>
          </select>
        </div>
        <div class="branches-list">
          <div class="branches-list-heading">
            <h3>قائمة الفروع</h3>
            <span class="branches-count">{{ branchCountLabel }}</span>
          </div>
          <button
            v-for="branch in filteredBranches"
            :key="branch.id"
            type="button"
            class="branch-card"
            :class="{ active: branch.id === activeBranch?.id }"
            @click="selectBranch(branch)"
          >
            <div>
              <span>{{ branch.city }}</span>
              <h4>{{ branch.name }}</h4>
              <p>{{ branch.address }}</p>
              <p>{{ branch.phone }}</p>
            </div>
            <i class="fas fa-map-marker-alt"></i>
          </button>
        </div>
        <div ref="mapPanelRef" class="map-panel">
          <ClientOnly>
            <GMapMap
              v-if="shouldRenderMap"
              :key="mapRenderKey"
              :center="mapCenter"
              :zoom="mapZoom"
              :options="mapOptions"
              :style="mapStyle"
              map-type-id="roadmap"
              class="branches-google-map"
            >
              <GMapMarker
                v-for="branch in filteredBranches"
                :key="branch.id"
                :position="branch.position"
                :clickable="true"
                :icon="getMarkerIcon(branch)"
                @click="selectBranch(branch)"
              />
            </GMapMap>

            <template #fallback>
              <div class="map-fallback">
                <i class="fas fa-map-marked-alt"></i>
              </div>
            </template>
          </ClientOnly>

          <div v-if="!shouldRenderMap" class="map-fallback">
            <i class="fas fa-map-marked-alt"></i>
          </div>

          <div v-if="activeBranch" class="map-card">
            <span>{{ activeBranch.city }}</span>
            <strong>{{ activeBranch.name }}</strong>
            <p>{{ activeBranch.address }}</p>
            <a :href="directionsLink" target="_blank" rel="noopener">
              احصل على الاتجاهات
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const saudiCenter = { lat: 23.8859, lng: 45.0792 };

const saudiBounds = {
  north: 32.4,
  south: 16.0,
  east: 56.5,
  west: 34.4,
};

const props = defineProps({
  addressSection: {
    type: Object,
    default: () => ({
      header: "",
      description: "",
      count: 0,
      cities: [],
      branches: [],
    }),
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const branches = computed(() => props.addressSection?.branches || []);

const activeBranch = ref(null);
const selectedCity = ref("all");
const defaultZoom = 5;
const selectedBranchZoom = 15;
const mapCenter = ref(saudiCenter);
const mapZoom = ref(defaultZoom);
const mapRenderKey = "default-google-map";
const mapPanelRef = ref(null);
const shouldRenderMap = ref(false);
let mapObserver = null;

const mapStyle = {
  width: "100%",
  height: "100%",
};

const mapOptions = {
  restriction: {
    latLngBounds: saudiBounds,
    strictBounds: true,
  },
  clickableIcons: false,
  fullscreenControl: false,
  // Let the page scroll; require two fingers / ctrl+scroll for map gestures
  gestureHandling: "cooperative",
  mapTypeControl: false,
  maxZoom: 20,
  minZoom: 5,
  streetViewControl: true,
  zoomControl: true,
};

const cityFilters = computed(() => props.addressSection?.cities || []);

const filteredBranches = computed(() => {
  if (selectedCity.value === "all") {
    return branches.value;
  }

  return branches.value.filter(
    (branch) => String(branch.cityId) === String(selectedCity.value),
  );
});

const branchCountLabel = computed(() => {
  const count = filteredBranches.value.length;
  const noun = count === 1 ? "فرع" : count === 2 ? "فرعان" : "فروع";

  return `${count} ${noun}`;
});

watch(
  branches,
  (items) => {
    if (items.length && !activeBranch.value) {
      activeBranch.value = items[0];
      mapCenter.value = items[0].position;
    }
  },
  { immediate: true },
);

onMounted(() => {
  const el = mapPanelRef.value;
  if (!el || typeof IntersectionObserver === "undefined") {
    shouldRenderMap.value = true;
    return;
  }

  mapObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        shouldRenderMap.value = true;
        mapObserver?.disconnect();
        mapObserver = null;
      }
    },
    { rootMargin: "240px 0px" },
  );

  mapObserver.observe(el);
});

onBeforeUnmount(() => {
  mapObserver?.disconnect();
  mapObserver = null;
});

const getMarkerIcon = (branch) => {
  const isActive = branch.id === activeBranch.value?.id;
  const color = isActive ? "#006b49" : "#ed6a5a";
  const size = isActive ? 42 : 34;
  const svg = encodeURIComponent(`
    <svg width="${size}" height="${size}" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="21" cy="21" r="18" fill="${color}" fill-opacity="0.18"/>
      <path d="M21 8C16.58 8 13 11.58 13 16c0 6 8 16 8 16s8-10 8-16c0-4.42-3.58-8-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" fill="${color}" stroke="white" stroke-width="2"/>
    </svg>
  `);

  return {
    url: `data:image/svg+xml;charset=UTF-8,${svg}`,
    scaledSize: { width: size, height: size, f: "px", b: "px" },
  };
};

const selectCity = (cityId) => {
  selectedCity.value = cityId;

  if (cityId === "all") {
    activeBranch.value = branches.value[0] || null;
    mapCenter.value = saudiCenter;
    mapZoom.value = defaultZoom;
    return;
  }

  const branch = branches.value.find(
    (item) => String(item.cityId) === String(cityId),
  );

  if (branch) {
    selectBranch(branch);
  }
};

const selectBranch = (branch) => {
  activeBranch.value = branch;
  selectedCity.value = String(branch.cityId);
  mapCenter.value = branch.position;
  mapZoom.value = selectedBranchZoom;
};

const selectBranchById = (branchId) => {
  const branch = filteredBranches.value.find(
    (item) => String(item.id) === String(branchId),
  );

  if (branch) {
    selectBranch(branch);
  }
};

const directionsLink = computed(() => {
  const branch = activeBranch.value;

  if (branch?.googleMapsUrl) {
    return branch.googleMapsUrl;
  }

  if (branch?.position?.lat && branch?.position?.lng) {
    return `https://www.google.com/maps?q=${branch.position.lat},${branch.position.lng}`;
  }

  return "/contact-us";
});
</script>

<style lang="scss" scoped>
.branches-section {
  padding: 0 0 88px;
  background: #ffff;
}

.branches-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 22px;
  margin-bottom: 28px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(11, 24, 50, 0.08);
}

.branches-country-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 10px;
  background: #eaf3ff;
  color: #e99d00;
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
}

.branches-country-flag {
  font-size: 15px;
}

.branches-city-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
}

.branches-city-select {
  min-width: 138px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid #dfe5ec;
  border-radius: 9px;
  background: #fff;
  color: #263241;
  font-size: 14px;
  font-weight: 700;
  outline: none;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  &:focus {
    border-color: #e99d00;
    box-shadow: 0 0 0 3px rgba(233, 157, 0, 0.14);
  }
}

.branches-city-pill {
  min-height: 38px;
  padding: 0 24px;
  border: 0;
  border-radius: 999px;
  background: #f0f2f4;
  color: #343d4a;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover,
  &.active {
    background: #e99d00;
    color: #fff;
    box-shadow: 0 8px 18px rgba(233, 157, 0, 0.25);
  }

  &:hover {
    transform: translateY(-1px);
  }
}

.section-heading {
  margin-bottom: 50px;
  padding: 34px 0;
  background: #006b49;
  color: #fff;
  text-align: center;

  h2 {
    margin: 0;
    font-size: 28px;
    font-weight: 900;
  }
}

.branches-layout {
  display: grid;
  grid-template-columns: 0.9fr 1.45fr;
  align-items: stretch;
  gap: 28px;
  background: white !important;
  padding: 1rem;
}

.map-panel,
.branches-list {
  border-radius: 16px;
  background: #fff;
}

.map-panel {
  min-height: 42.5rem;
  position: relative;
  overflow: hidden;
  background-color: #fff;
}

.branches-google-map,
.map-fallback {
  width: 100%;
  height: 100%;
  min-height: inherit;
}

.branches-google-map :deep(.vue-map),
.branches-google-map :deep(.vue-map-container) {
  width: 100% !important;
  height: 100% !important;
  /* Prefer vertical page scroll over map capturing every touch */
  touch-action: pan-x pan-y;
}

.map-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef8ff;
  color: #221c4d;
  font-size: 42px;
}

.map-card {
  position: absolute;
  inset-inline-start: 24px;
  bottom: 24px;
  width: min(270px, calc(100% - 48px));
  padding: 18px;
  border-radius: 14px;
  background: rgba(255, 250, 240, 0.96);
  box-shadow: 0 18px 36px rgba(2, 11, 27, 0.16);
  text-align: center;
  z-index: 2;

  span {
    display: inline-flex;
    margin-bottom: 8px;
    padding: 3px 10px;
    border-radius: 999px;
    background: #f1f0fa;
    color: #221c4d;
    font-size: 12px;
    font-weight: 700;
  }

  strong {
    display: block;
    margin-bottom: 6px;
    color: #221c4d;
    font-size: 18px;
  }

  p {
    margin: 0 0 12px;
    color: #697085;
    font-size: 13px;
  }

  a {
    display: inline-flex;
    padding: 9px 14px;
    border-radius: 999px;
    background: #ffb200;
    color: #4b2b00;
    font-size: 12px;
    font-weight: 800;
  }
}

.branches-list {
  padding: 20px;
  max-height: 42.5rem;
  overflow-y: auto;
}

.branches-mobile-picker {
  display: none;
}

.branches-list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
  color: #221c4d;
  text-align: start;

  h3 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
  }
}

.branches-count {
  flex-shrink: 0;
  padding: 4px 12px;
  border-radius: 999px;
  background: #edf1f5;
  color: #263241;
  font-size: 13px;
  font-weight: 800;
}

.branch-card {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 16px;
  border: 1px solid #edf0f6;
  border-radius: 12px;
  background: #fff;
  text-align: start;
  box-shadow: 0 5px 10px rgba(2, 11, 27, 0.08);

  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;

  &:not(:last-child) {
    margin-bottom: 12px;
  }

  &.active {
    border-color: #e99d00;
    background: #fffaf0;
    box-shadow: 0 10px 28px rgba(233, 157, 0, 0.16);
  }

  span {
    display: inline-flex;
    padding: 3px 8px;
    border-radius: 999px;
    background: #f1f0fa;
    color: #221c4d;
    font-size: 11px;
  }

  h4 {
    margin: 8px 0 4px;
    color: #0f1124;
    font-size: 16px;
    font-weight: 800;
  }

  p {
    margin: 0;
    color: #697085;
    font-size: 13px;
  }

  i {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 50%;
    background: #f1f0fa;
    color: #221c4d;
  }

  &.active i {
    color: #e99d00;
  }
}

@media (max-width: 992px) {
  .branches-filter-bar {
    align-items: flex-start;
    flex-direction: column;
  }

  .branches-city-controls {
    justify-content: flex-start;
    width: 100%;
  }

  .branches-layout {
    grid-template-columns: 1fr;
  }

  .branches-list {
    order: 2;
    max-height: none;
    overflow: visible;
  }

  .map-panel {
    order: 1;
  }

  .map-panel,
  .branches-google-map,
  .map-fallback {
    min-height: 32rem;
  }
}

@media (max-width: 550px) {
  .section-heading h2 {
    font-size: 20px;
  }

  .branches-filter-bar {
    padding: 14px;
    border-radius: 12px;
  }

  .branches-country-chip,
  .branches-city-select {
    width: 100%;
  }

  .branches-country-chip {
    justify-content: center;
  }

  .branches-city-controls {
    gap: 8px;
  }

  .branches-city-pill {
    flex: 1 1 calc(50% - 8px);
    padding: 0 12px;
  }

  .branches-layout {
    gap: 14px;
    padding: 14px !important;
  }

  .branches-mobile-picker {
    order: 1;
    display: block;
  }

  .branches-mobile-picker__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
    color: #221c4d;

    h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 900;
    }
  }

  .branches-branch-select {
    width: 100%;
    min-height: 48px;
    padding: 0 14px;
    border: 1px solid #dfe5ec;
    border-radius: 12px;
    background: #fff;
    color: #202938;
    font-size: 14px;
    font-weight: 800;
    outline: none;

    &:focus {
      border-color: #e99d00;
      box-shadow: 0 0 0 3px rgba(233, 157, 0, 0.14);
    }
  }

  .branches-list {
    display: none;
  }

  .map-panel {
    order: 2;
  }

  .map-panel,
  .branches-google-map,
  .map-fallback {
    min-height: 26rem;
  }

  .map-card {
    inset-inline-start: 16px;
    bottom: 16px;
    width: calc(100% - 32px);
    padding: 14px;

    strong {
      font-size: 16px;
    }
  }
}
</style>
