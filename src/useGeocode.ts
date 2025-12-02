import { ref } from 'vue';

export interface Feature {
  id?: string | number;
  place_name?: string;
  text?: string;
  center?: [number, number];
  geometry?: { coordinates: [number, number] };
  properties?: Record<string, any>;
}

const MAPTILER_KEY = 'EKaVLp1b4ZHT1NWPoEyn';
const LIMIT = 6;

export function useGeocode() {
  const q = ref('');
  const suggestions = ref<Feature[]>([]);
  let timer: number | null = null;
  let controller: AbortController | null = null;

  function clearSuggestions() {
    suggestions.value = [];
  }

  function search(query: string) {
    q.value = query;
    if (!query) {
      clearSuggestions();
      return;
    }

    if (timer) clearTimeout(timer);
    timer = window.setTimeout(() => doSearch(query), 220);
  }

  async function doSearch(query: string) {
    if (controller) controller.abort();
    controller = new AbortController();

    const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(
      query
    )}.json?key=${MAPTILER_KEY}&limit=${LIMIT}&country=RU&language=ru`;

    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error('Geocoding failed');
      const data = await res.json();
      suggestions.value = data.features || [];
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.error(e);
        suggestions.value = [];
      }
    }
  }

  function select(indexOrFeature: number | Feature): { feature: Feature; coords: [number, number] } | null {
    let feature: Feature | null = null;
    if (typeof indexOrFeature === 'number') {
      feature = suggestions.value[indexOrFeature] ?? null;
    } else {
      feature = indexOrFeature;
    }

    if (!feature) return null;

    const coords = feature.center || feature.geometry?.coordinates;
    if (!coords) return null; 

    clearSuggestions();
    q.value = feature.place_name || feature.properties?.label || feature.text || '';

    return { feature, coords };
  }

  return {
    q,
    suggestions,
    search,
    select,
    clearSuggestions
  };
}
