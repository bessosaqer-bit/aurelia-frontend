<script setup>
import { useToastStore } from '@/src/stores/toast.js';

const toast = useToastStore();
</script>

<template>
  <div class="pointer-events-none fixed bottom-6 left-6 z-50 flex flex-col gap-2">
    <div
      v-for="item in toast.toasts"
      :key="item.id"
      role="status"
      class="pointer-events-auto rounded-lg border px-4 py-3 text-sm font-medium shadow-sm transition-all duration-200"
      :class="
        item.tone === 'error'
          ? 'border-[#7A2E3A] bg-[#7A2E3A] text-white'
          : 'border-[rgba(24,22,21,0.12)] bg-[#181615] text-white'
      "
    >
      {{ item.message }}
    </div>
  </div>
</template>
