<template>
  <div class="map-wrap">
    <SearchBox @select="onSelect" />
    <div ref="mapContainer" class="map"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import maplibregl, { Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import SearchBox from './SearchBox.vue';
import type { Feature } from './useGeocode';
import { useInitialData } from './useInitialData';

const { data, isLoading, isError } = useInitialData();

const MAPTILER_KEY = 'EKaVLp1b4ZHT1NWPoEyn';
const INITIAL_CENTER: [number, number] = [83.101424, 54.855382];
const INITIAL_ZOOM = 14;
const MAX_BOUNDS: [[number, number], [number, number]] = [
  [27.0, 41.0],
  [193.0, 82.0],
];

const mapContainer = ref<HTMLDivElement | null>(null);
let map: maplibregl.Map | null = null;
let marker: Marker | null = null;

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

  map.addControl(new maplibregl.NavigationControl(), 'top-right');

  watch(data, (val) => {
    if (val && map) {
      console.log("Ответ от моего сервера:", val);

      if (val.coords) {
        placeInitialMarker(val.coords);
      }
    }
  });

  map.on('zoom', () => {
    console.log('Текущий zoom:', map!.getZoom());

    if (map) {
      const bounds = map.getBounds(); // возвращает LngLatBounds
      const sw = bounds.getSouthWest(); // юго-западный угол
      const ne = bounds.getNorthEast(); // северо-восточный угол

      const nw = { lng: sw.lng, lat: ne.lat }; // северо-запад
      const se = { lng: ne.lng, lat: sw.lat }; // юго-восток

      console.log('SW:', sw);
      console.log('NW:', nw);
      console.log('NE:', ne);
      console.log('SE:', se);
    }

  });

  map.on('zoomend', () => {
    console.log('Zoom после завершения:', map!.getZoom());
  });
});

onUnmounted(() => {
  map?.remove();
  map = null;
});

// ----------------------
// Ставит маркер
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
</script>

<style scoped>
.map-wrap {
  position: relative;
  width: 100%;
  height: 100vh;
}

.map {
  position: absolute;
  inset: 0;
}

.marker {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #ff5722;
  border: 2px solid #fff;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.25);
}
</style>
