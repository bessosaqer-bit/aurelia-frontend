<script setup>
import { ArrowLeft } from 'lucide-vue-next';
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import ProductSlider from '@/src/components/ProductSlider.vue';
import { useProductsStore } from '@/src/stores/products.js';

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
          <p class="text-xs font-medium text-[#7A2E3A]">إصدارات أوريليا · عرض تفاعلي</p>
          <h1 class="mt-1 text-2xl font-bold text-[#181615] sm:text-3xl">تشكيلة مستحضرات أوريليا</h1>
        </div>
        <RouterLink
          to="/shop"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#181615] hover:text-[#7A2E3A] transition-colors whitespace-nowrap shrink-0"
        >
          <span>عرض الكتالوج الكامل</span>
          <ArrowLeft class="h-4 w-4" aria-hidden="true" />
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
              دار أوريليا للعناية النباتية · مجموعة 2026
            </p>
            <h2 class="mt-4 text-3xl font-bold leading-tight text-[#181615] sm:text-4xl">
              تركيبات نباتية نقية لإشراقة بشرة متوازنة
            </h2>
            <p class="mt-4 max-w-md text-base leading-relaxed text-[#625D58]">
              مستحضرات تجميل وعناية فائقة النقاء تجمع بين السيراميد الحيوي وخلاصة الورد الدمشقي، مصممة لروتين يومي هادئ ونتائج ملموسة.
            </p>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-4">
            <RouterLink
              to="/shop"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#61232D]"
            >
              <span>تسوقي المجموعة</span>
              <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            </RouterLink>
            <RouterLink
              to="/offers"
              class="inline-flex min-h-[44px] items-center rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-5 py-3 text-sm font-medium text-[#181615] transition-colors hover:bg-[#FAF9F7]"
            >
              العروض وكوبونات الخصم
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
            <h2 class="text-2xl font-bold text-[#181615]">معايير الصياغة والخدمة في أوريليا</h2>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              كل عبوة تخضع لاختبارات الثبات والنقاء مع تتبع فوري لحالة الطلبات عبر مركز الإشعارات الشخصي.
            </p>
          </div>
          <RouterLink
            to="/about"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A2E3A] hover:underline whitespace-nowrap shrink-0"
          >
            <span>من نحن وقصة الدار</span>
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          </RouterLink>
        </div>

        <div class="mt-8 grid grid-cols-1 gap-8 border-t border-[rgba(24,22,21,0.08)] pt-8 md:grid-cols-3">
          <div>
            <h3 class="text-base font-semibold text-[#181615]">01. مكونات نباتية موثقة</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              تركيبات خالية من السيليكون والعطور الصناعية القاسية، بتركيز واضح للمواد الفعالة على كل بطاقة منتج.
            </p>
          </div>
          <div>
            <h3 class="text-base font-semibold text-[#181615]">02. متابعة فورية للطلبات</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              يرسل المتجر إشعاراً فورياً لحسابك الشخصي عند تأكيد الطلب أو تجهيزه أو شحنه حتى لحظة التسليم.
            </p>
          </div>
          <div>
            <h3 class="text-base font-semibold text-[#181615]">03. توصيل مجاني فوق 350 ر.س</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#625D58]">
              تغليف حراري يحفظ جودة السيروم والكريمات مع خيار الدفع عند الاستلام أو المحافظ والبطاقة.
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>