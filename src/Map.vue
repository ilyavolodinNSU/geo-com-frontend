<template>
  <div class="map-wrap">
    <SearchBox @select="onSelect" />
    <div ref="mapContainer" class="map"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import maplibregl, { Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import SearchBox from './SearchBox.vue';
import type { Feature } from './useGeocode';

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

onMounted(() => {
  map = new maplibregl.Map({
    container: mapContainer.value!,
    style: `https://api.maptiler.com/maps/streets-v4/style.json?key=${MAPTILER_KEY}`,
    center: INITIAL_CENTER,
    zoom: INITIAL_ZOOM,
    maxBounds: MAX_BOUNDS,
  });

  map.addControl(new maplibregl.NavigationControl(), 'top-right');
});

onUnmounted(() => {
  map?.remove();
  map = null;
});

function onSelect({ feature, coords }: { feature: Feature; coords: [number, number] }) {
  if (!map) return;

  if (marker) {
    marker.remove();
    marker = null;
  }

  const el = document.createElement('div');
  el.className = 'marker';

  marker = new maplibregl.Marker({ element: el })
    .setLngLat(coords)
    .addTo(map);

  map.flyTo({ center: coords, zoom: 15 });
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
