<template>
  <div class="map-wrap">
    <div class="controls">
      <SearchBox @select="onSelect" />
      <ChooseCategory v-model="selectedCategory" :categories="categories" />
    </div>

    <div ref="mapContainer" class="map"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import SearchBox from './SearchBox.vue';
import ChooseCategory from './ChooseCategory.vue';
import type { Feature } from '../composables/useGeocode';

const MAPTILER_KEY = 'EKaVLp1b4ZHT1NWPoEyn';
const INITIAL_CENTER: [number, number] = [83.101424, 54.855382];
const INITIAL_ZOOM = 14;
const MAX_BOUNDS: [[number, number], [number, number]] = [
  [27.0, 41.0],
  [180.0, 82.0],
];

const mapContainer = ref<HTMLDivElement | null>(null);
let map: maplibregl.Map | null = null;
let marker: maplibregl.Marker | null = null;

interface Category {
  key: string;
  name: string;
}

interface RetailPoint {
  lat: number;
  lon: number;
  name: string;
}

const categories = ref<Category[]>([]);
const selectedCategory = ref<string>('supermarket');
const retailPoints = ref<RetailPoint[]>([]);
let markers: maplibregl.Marker[] = [];

// ----------------------
//  Инициализация карты
// ----------------------
onMounted(() => {
  map = new maplibregl.Map({
    container: mapContainer.value!,
    style: `https://api.maptiler.com/maps/streets-v4/style.json?key=${MAPTILER_KEY}`,
    center: INITIAL_CENTER,
    zoom: INITIAL_ZOOM,
    maxBounds: MAX_BOUNDS,
  });


  map.on('load', async () => {
    try {
      await loadCategories();
    } catch (e) {
      console.error('Ошибка загрузки категорий на этапе load:', e);
    }

    try {
      loadPoints(map!.getBounds());
    } catch (e) {
      console.error('Ошибка при первичной загрузке точек:', e);
    }

    map!.on('moveend', () => {
      try {
        loadPoints(map!.getBounds());
      } catch (e) {
        console.error('Ошибка loadPoints в moveend:', e);
      }
    });
  });

  map.on('zoomend', () => {
    console.log('Zoom после завершения:', map!.getZoom());
  });
});

onUnmounted(() => {
  markers.forEach((m) => m.remove());
  markers = [];
  marker?.remove();
  map?.remove();
  map = null;
});

// ----------------------
// Загрузка категорий
// ----------------------
async function loadCategories() {
  try {
    const res = await fetch('http://localhost:8080/api/categories');
    if (!res.ok) throw new Error(`Failed to load categories: ${res.status}`);
    const data: Category[] = await res.json();
    categories.value = data || [];
    console.log('Категории:', categories.value);

    if (!selectedCategory.value) {
      const first = categories.value[0];
      if (first) selectedCategory.value = first.key;
    }

  } catch (e) {
    console.error('loadCategories error:', e);
    throw e;
  }
}

// ----------------------
// Загрузка точек
// ----------------------
async function loadPoints(bounds: maplibregl.LngLatBounds) {
  if (!bounds) {
    console.warn('loadPoints called with empty bounds');
    return;
  }

  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();

  const params = new URLSearchParams({
    category: selectedCategory.value,
    latMin: sw.lat.toString(),
    lonMin: sw.lng.toString(),
    latMax: ne.lat.toString(),
    lonMax: ne.lng.toString(),
  });

  console.log('Запрос точек с параметрами:', Object.fromEntries(params.entries()));

  try {
    const res = await fetch(`http://localhost:8080/api/points?${params}`);
    if (!res.ok) {
      throw new Error(`Failed to load points: ${res.status}`);
    }
    const data = await res.json();
    console.log('Ответ от backend (retailPoints):', data.retailPoints);
    retailPoints.value = data.retailPoints || [];
    displayMarkers();
  } catch (e) {
    console.error('loadPoints error:', e);
  }
}

// ----------------------
// Отображение маркеров (только иконка, без текста)
// ----------------------
function displayMarkers() {
  markers.forEach((m) => m.remove());
  markers = [];

  if (!map) return;

  if (!retailPoints.value.length) {
    console.log('retailPoints пуст — маркеры не создаются');
    return;
  }

  retailPoints.value.forEach((point) => {
    const el = document.createElement('div');
    el.className = 'retail-marker';

    const m = new maplibregl.Marker({
      element: el,
      anchor: 'bottom',
    })
      .setLngLat([point.lon, point.lat])
      .addTo(map!);

    markers.push(m);
  });
}

// ----------------------
// Ставит маркер (поиск)
// ----------------------
function placeInitialMarker(coords: [number, number]) {
  if (!map) return;

  const el = document.createElement('div');
  el.className = 'marker';

  if (marker) {
    marker.remove();
  }

  marker = new maplibregl.Marker({ element: el })
    .setLngLat(coords)
    .addTo(map);

  map.flyTo({ center: coords, zoom: 15 });
}

// ----------------------
// Выбор результата поиска
// ----------------------
function onSelect({ feature, coords }: { feature: Feature; coords: [number, number] }) {
  placeInitialMarker(coords);
}

// ----------------------
// РЕАКТИВНО: при изменении категории — перезагружаем точки
// ----------------------
watch(selectedCategory, (newVal, oldVal) => {
  console.log('selectedCategory changed', { oldVal, newVal });
  if (!map) return;
  loadPoints(map!.getBounds());
});
</script>

<style>
.map-wrap {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100vh;

  font-size: 14px;
  font-family: system-ui, -apple-system, BlinkMacSystemFont,
               'Segoe UI', Roboto, Ubuntu, 'Helvetica Neue', Arial,
               sans-serif;
}

.map {
  position: absolute;
  inset: 0;
}

.controls {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 999;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

@media (max-width: 767px) {
  .controls { flex-direction: column; width: calc(100% - 24px); left: 12px; right: 12px; }
}

@media (min-width: 768px) {
  .controls { flex-direction: row; }
}

.marker {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #ff5722;
  border: 2px solid #fff;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.25);
}

.retail-marker {
  width: 32px;
  height: 32px;
  background-image: url('/icons/retail-point-marker.png');
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  cursor: pointer;
  user-select: none;
}
</style>