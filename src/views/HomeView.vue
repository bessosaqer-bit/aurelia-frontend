<script setup>
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-vue-next';
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import ProductSlider from '@/src/components/ProductSlider.vue';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';

const prefs = usePreferencesStore();
const productsStore = useProductsStore();

onMounted(() => {
  productsStore.fetchProducts();
});
</script>

<template>
  <main>
    <!-- Section 1 (Top): Interactive Product Collection Slider -->
    <section class="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:pt-10">
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-5">
        <div>
          <p class="text-xs font-medium text-[#7A2E3A]">{{ prefs.t('homeKicker') }}</p>
          <h1 class="mt-1 text-2xl font-bold text-[#181615] sm:text-3xl">{{ prefs.t('homeTitle') }}</h1>
        </div>
        <RouterLink
          to="/shop"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#181615] hover:text-[#7A2E3A] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{{ prefs.t('viewFullCatalog') }}</span>
          <ArrowLeft v-if="prefs.isRtl" class="h-4 w-4" aria-hidden="true" />
          <ArrowRight v-else class="h-4 w-4" aria-hidden="true" />
        </RouterLink>
      </div>

      <div v-if="productsStore.loading" class="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="n in 3" :key="n" class="h-96 animate-pulse rounded-xl bg-[#F3F1ED]" />
      </div>

      <div v-else class="mt-7">
        <ProductSlider :products="productsStore.products" :autoplay-ms="3600" />
      </div>
    </section>

    <!-- Section 2: Storefront Editorial Banner -->
    <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div class="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div
          class="flex flex-col justify-between rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-8 sm:p-10 lg:col-span-5"
        >
          <div>
            <p class="text-xs font-medium text-[#625D58]">
              {{ prefs.t('bannerKicker') }}
            </p>
            <h2 class="mt-4 text-3xl font-bold leading-tight text-[#181615] sm:text-4xl">
              {{ prefs.t('bannerTitle') }}
            </h2>
            <p class="mt-4 max-w-md text-base leading-relaxed text-[#625D58]">
              {{ prefs.t('bannerBody') }}
            </p>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-3">
            <RouterLink
              to="/shop"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#61232D]"
            >
              <span>{{ prefs.t('shopCollection') }}</span>
              <ArrowLeft v-if="prefs.isRtl" class="h-4 w-4" aria-hidden="true" />
              <ArrowRight v-else class="h-4 w-4" aria-hidden="true" />
            </RouterLink>
            <RouterLink
              to="/skin-analyzer"
              class="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#7A2E3A]/35 bg-white px-5 py-3 text-sm font-semibold text-[#7A2E3A] transition-colors hover:bg-[#FAF9F7]"
            >
              <Sparkles class="h-4 w-4" aria-hidden="true" />
              <span>{{ prefs.t('trySkinAnalyzer') }}</span>
            </RouterLink>
            <RouterLink
              to="/offers"
              class="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-[#625D58] underline underline-offset-4 transition-colors hover:text-[#181615]"
            >
              {{ prefs.t('offersCoupons') }}
            </RouterLink>
          </div>
        </div>

        <div class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] lg:col-span-7">
          <img
            src="/src/assets/images/hero_cosmetics_atelier_1797450125862.jpg"
            alt="تشكيلة مستحضرات أوريليا الفاخرة على الحجر الطبيعي"
            referrerPolicy="no-referrer"
            class="h-full min-h-[300px] w-full object-cover lg:h-full"
          />
        </div>
      </div>
    </section>

    <!-- Section 3: Brand Craftsmanship & Store Pillars -->
    <section class="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div class="rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-8 sm:p-10">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="max-w-xl">
            <h2 class="text-2xl font-bold text-[#181615]">{{ prefs.t('pillarsTitle') }}</h2>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              {{ prefs.t('pillarsDesc') }}
            </p>
          </div>
          <RouterLink
            to="/about"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A2E3A] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{{ prefs.t('aboutStory') }}</span>
            <ArrowLeft v-if="prefs.isRtl" class="h-4 w-4" aria-hidden="true" />
            <ArrowRight v-else class="h-4 w-4" aria-hidden="true" />
          </RouterLink>
        </div>

        <div class="mt-8 grid grid-cols-1 gap-8 border-t border-[rgba(24,22,21,0.08)] pt-8 md:grid-cols-3">
          <div>
            <h3 class="text-base font-semibold text-[#181615]">{{ prefs.t('pillar1Title') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              {{ prefs.t('pillar1Body') }}
            </p>
          </div>
          <div>
            <h3 class="text-base font-semibold text-[#181615]">{{ prefs.t('pillar2Title') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              {{ prefs.t('pillar2Body') }}
            </p>
          </div>
          <div>
            <h3 class="text-base font-semibold text-[#181615]">
              {{ prefs.t('pillar3Title', { amount: prefs.formatPrice(350) }) }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              {{ prefs.t('pillar3Body') }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
