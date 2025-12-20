<template>
  <div class="category-box" ref="rootRef">
    <button
      class="category-button"
      @click="toggle"
      :aria-expanded="isOpen"
      type="button"
    >
      <span class="label">{{ currentLabel }}</span>
      <svg class="chev" width="12" height="12" viewBox="0 0 24 24" aria-hidden>
        <path d="M7 10l5 5 5-5z" fill="currentColor" />
      </svg>
    </button>

    <ul v-if="isOpen && props.categories.length" class="category-list">
      <li
        v-for="(c, i) in props.categories"
        :key="c.key || i"
        class="category-item"
        :class="{ active: c.key === props.modelValue }"
        @click="apply(c.key)"
      >
        {{ c.name }}
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';

type Category = { key: string; name: string };

const props = defineProps<{
  categories: Category[];
  modelValue?: string | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void;
}>();

const isOpen = ref(false);
const rootRef = ref<HTMLElement | null>(null);

const currentLabel = computed(() => {
  const found = props.categories.find((c) => c.key === props.modelValue);
  return found ? found.name : (props.categories[0]?.name ?? 'Выбрать категорию');
});

function toggle() {
  isOpen.value = !isOpen.value;
}

function apply(key: string) {
  emit('update:modelValue', key);
  isOpen.value = false;
}

function onDocumentClick(e: MouseEvent) {
  const root = rootRef.value;
  if (!root) return;
  const target = e.target as Node | null;
  if (!target) return;
  if (!root.contains(target)) {
    isOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onUnmounted(() => document.removeEventListener('click', onDocumentClick));
</script>

<style scoped>
.category-box {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.12);
  overflow: hidden;
  min-width: 180px;
}

.category-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 48px;
  padding: 10px 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  text-align: left;
}

.category-button .label { flex: 1; }
.category-button .chev { opacity: 0.7; margin-left: 8px; }

.category-list {
  margin: 0;
  padding: 6px 0;
  list-style: none;
  max-height: 240px;
  overflow: auto;
  border-top: 1px solid #eee;
}

.category-item {
  padding: 8px 12px;
  cursor: pointer;
}
.category-item:hover { background: #f3f6ff; }
.category-item.active { background: #eef4ff; font-weight: 600; }
</style>
