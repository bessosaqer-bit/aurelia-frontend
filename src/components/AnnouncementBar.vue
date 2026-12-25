<script setup>
import { Globe, X } from 'lucide-vue-next';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useToastStore } from '@/src/stores/toast.js';

const prefs = usePreferencesStore();
const toast = useToastStore();

const activeIndex = ref(0);
let timer = null;

const slides = computed(() => [
  {
    text: prefs.t('announcementFreeShip', { amount: prefs.formatPrice(350) }),
    actionLabel: prefs.t('navShop'),
    to: '/shop',
  },
  {
    text: prefs.t('announcementCoupon', { code: 'GLOW20' }),
    actionLabel: prefs.lang === 'ar' ? 'نسخ الكود' : 'Copy Code',
    copyCode: 'GLOW20',
  },
  {
    text: prefs.t('announcementAi'),
    actionLabel: prefs.t('trySkinAnalyzer'),
    to: '/skin-analyzer',
  },
]);

const currentSlide = computed(() => slides.value[activeIndex.value] || slides.value[0]);

async function copyPromoCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    toast.show(prefs.t('announcementCopied', { code }));
  } catch {
    toast.show(code);
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % slides.value.length;
  }, 5000);
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
});
</script>

<template>
  <div
    v-if="prefs.announcementVisible"
    class="border-b border-[#9C7A4C]/25 bg-[#181615] text-[#FAF9F7]"
  >
    <div class="mx-auto flex min-h-[36px] max-w-6xl items-center justify-between gap-3 px-3 py-1.5 sm:px-6">
      <!-- Slim announcement message -->
      <div class="flex min-w-0 flex-1 items-center gap-2.5 text-xs">
        <span class="truncate text-[#FAF9F7]/90">{{ currentSlide.text }}</span>
        <button
          v-if="currentSlide.copyCode"
          type="button"
          @click="copyPromoCode(currentSlide.copyCode)"
          class="hidden shrink-0 font-semibold text-[#D6B98C] underline underline-offset-2 hover:text-white whitespace-nowrap sm:inline"
        >
          {{ currentSlide.actionLabel }}
        </button>
        <RouterLink
          v-else-if="currentSlide.to"
          :to="currentSlide.to"
          class="hidden shrink-0 font-semibold text-[#D6B98C] underline underline-offset-2 hover:text-white whitespace-nowrap sm:inline"
        >
          {{ currentSlide.actionLabel }}
        </RouterLink>
      </div>

      <!-- Compact Currency & Language Switchers + Close -->
      <div class="flex shrink-0 items-center gap-2 sm:gap-3">
        <!-- Currency Switcher: ILS / USD -->
        <div
          class="inline-flex items-center rounded border border-white/15 bg-white/5 p-0.5 text-[11px] font-semibold"
          role="group"
          :aria-label="prefs.t('switchCurrency')"
        >
          <button
            type="button"
            @click="prefs.setCurrency('ILS')"
            class="inline-flex items-center gap-1 rounded px-2 py-0.5 transition-colors whitespace-nowrap"
            :class="prefs.currency === 'ILS' ? 'bg-[#9C7A4C] text-[#181615]' : 'text-[#FAF9F7]/75 hover:text-white'"
          >
            <span class="font-mono-num">₪</span>
            <span>ILS</span>
          </button>
          <button
            type="button"
            @click="prefs.setCurrency('USD')"
            class="inline-flex items-center gap-1 rounded px-2 py-0.5 transition-colors whitespace-nowrap"
            :class="prefs.currency === 'USD' ? 'bg-[#9C7A4C] text-[#181615]' : 'text-[#FAF9F7]/75 hover:text-white'"
          >
            <span class="font-mono-num">$</span>
            <span>USD</span>
          </button>
        </div>

        <!-- Language Switcher Icon Button -->
        <button
          type="button"
          @click="prefs.toggleLang()"
          :aria-label="prefs.t('switchLang')"
          :title="prefs.t('switchLang')"
          class="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-[#FAF9F7] transition-colors hover:border-[#9C7A4C] hover:text-[#D6B98C] whitespace-nowrap shrink-0"
        >
          <Globe class="h-3.5 w-3.5 text-[#D6B98C]" aria-hidden="true" />
          <span>{{ prefs.lang === 'ar' ? 'EN' : 'عربي' }}</span>
        </button>

        <button
          type="button"
          @click="prefs.dismissAnnouncement()"
          :aria-label="prefs.t('dismissBar')"
          class="inline-flex h-6 w-6 items-center justify-center rounded text-[#FAF9F7]/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>
