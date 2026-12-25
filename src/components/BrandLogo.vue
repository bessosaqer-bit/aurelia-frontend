<script setup>
defineProps({
  size: {
    type: String,
    default: 'md',
  },
  showWordmark: {
    type: Boolean,
    default: true,
  },
  wordmark: {
    type: String,
    default: 'أوريليا',
  },
  submark: {
    type: String,
    default: 'AURÉLIA',
  },
});
</script>

<template>
  <span class="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      class="shrink-0"
      :class="size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'"
    >
      <circle cx="20" cy="20" r="18.25" stroke="#9C7A4C" stroke-width="1.25" />
      <circle cx="20" cy="20" r="15" stroke="#7A2E3A" stroke-opacity="0.22" stroke-width="0.9" />
      <path
        d="M20 9.5L13 28.5M20 9.5L27 28.5M15.4 22.8H24.6"
        stroke="#7A2E3A"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="20" cy="9.5" r="1.4" fill="#9C7A4C" />
      <path
        d="M11.5 29.5H28.5"
        stroke="#181615"
        stroke-width="0.9"
        stroke-linecap="round"
        stroke-opacity="0.45"
      />
    </svg>

    <span v-if="showWordmark" class="inline-flex items-baseline gap-1.5 leading-none">
      <span
        class="font-bold tracking-tight text-[#181615]"
        :class="size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'"
      >
        {{ wordmark }}
      </span>
      <span
        v-if="size !== 'sm'"
        class="hidden font-latin-display text-[11px] font-semibold tracking-[0.18em] text-[#9C7A4C] sm:inline"
      >
        {{ submark }}
      </span>
    </span>
  </span>
</template>
