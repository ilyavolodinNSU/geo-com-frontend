<template>
  <div class="search-box">
    <input
      type="search"
      v-model="localQ"
      @input="onInput"
      placeholder="Поиск адреса или места"
      class="search-input"
    />
    <ul v-if="suggestions.length" class="suggestions">
      <li
        v-for="(s, i) in suggestions"
        :key="s.id || i"
        @click="apply(i)"
        class="suggestion-item"
      >
        <div class="title">{{ s.place_name || s.properties?.label || s.text }}</div>
        <div class="meta">{{ s.properties?.type || s.properties?.country || '' }}</div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useGeocode, type Feature } from './useGeocode';

const { q, suggestions, search, select } = useGeocode();
const localQ = ref(q.value);

const emit = defineEmits<{ (e: 'select', payload: { feature: Feature; coords: [number, number] }): void }>();

watch(localQ, (v) => search(v));

function onInput() {
  search(localQ.value);
}

function apply(index: number) {
  const res = select(index);
  if (res) {
    localQ.value = res.feature.place_name 
      || res.feature.properties?.label 
      || res.feature.text 
      || '';
    suggestions.value = [];
    emit("select", res);
  }
}

</script>

<style scoped>
.search-box {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 999;
  width: 30%;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.12);
  overflow: hidden;
}

@media (max-width: 767px) {
  .search-box {
    width: calc(100% - 24px); 
    left: 12px;
    right: 12px;
  }
}

@media (min-width: 768px) {
  .search-box {
    width: 30%;
  }
}

.search-input {
  width: 100%;
  height: 48px;
  padding: 10px 12px;
  border: none;
  outline: none;
  font-size: 14px;
  box-sizing: border-box;
}
.suggestions {
  margin: 0;
  padding: 6px 0;
  list-style: none;
  max-height: 240px;
  overflow: auto;
  border-top: 1px solid #eee;
}
.suggestion-item {
  padding: 8px 12px;
  cursor: pointer;
}
.suggestion-item:hover {
  background: #f3f6ff;
}
.title { font-size: 14px; }
.meta {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}
</style>
