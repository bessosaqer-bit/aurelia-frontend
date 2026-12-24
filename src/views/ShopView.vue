<script setup>
import { Search } from 'lucide-vue-next';
import { onMounted, ref, watch } from 'vue';
import ProductCard from '@/src/components/ProductCard.vue';
import { useProductsStore } from '@/src/stores/products.js';

const productsStore = useProductsStore();

const categories = [
  'الكل',
  'مكياج الوجه',
  'مكياج العيون',
  'الشفاه',
  'السيروم',
  'المرطبات',
  'العناية بالعين',
  'التنظيف والماسكات',
  'الحماية من الشمس',
  'العطور والانتعاش',
  'العناية بالشعر والأظافر',
  'أدوات التجميل',
];
const selectedCategory = ref('الكل');
const searchQuery = ref('');
const sortOrder = ref('');

let searchTimer = null;

function loadCatalog() {
  productsStore.fetchProducts({
    category: selectedCategory.value,
    search: searchQuery.value.trim(),
    sort: sortOrder.value,
  });
}

watch([selectedCategory, sortOrder], () => {
  loadCatalog();
});

watch(searchQuery, () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadCatalog();
  }, 220);
});

onMounted(() => {
  loadCatalog();
});
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6">
      <div>
        <h1 class="text-3xl font-bold text-[#181615]">كتالوج المستحضرات</h1>
        <p class="mt-2 text-sm text-[#625D58]">
          تشكيلة شاملة من المكياج والعناية بالبشرة والشعر والأظافر — اختاري حسب الصنف أو ابحثي باسم المستحضر.
        </p>
      </div>
      <span v-if="!productsStore.loading" class="font-mono-num text-xs font-semibold text-[#625D58]">
        {{ productsStore.products.length }} مستحضر
      </span>
    </div>

    <!-- Filter & Search Bar -->
    <div class="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-1 rounded-xl bg-[#F3F1ED] p-1">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          @click="selectedCategory = cat"
          class="min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          :class="
            selectedCategory === cat
              ? 'bg-white text-[#181615] shadow-xs'
              : 'text-[#625D58] hover:text-[#181615]'
          "
        >
          {{ cat }}
        </button>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div class="relative">
          <Search
            class="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#625D58]"
            aria-hidden="true"
          />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="ابحثي باسم المستحضر..."
            class="h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-white pr-10 pl-4 text-sm text-[#181615] placeholder:text-[#625D58]/70 focus:border-[#7A2E3A] focus:outline-none sm:w-64"
          />
        </div>

        <select
          v-model="sortOrder"
          aria-label="ترتيب المنتجات"
          class="h-10 rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3 text-sm text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
        >
          <option value="">الترتيب الافتراضي</option>
          <option value="price_asc">السعر: من الأقل للأعلى</option>
          <option value="price_desc">السعر: من الأعلى للأقل</option>
        </select>
      </div>
    </div>

    <!-- Error state -->
    <div
      v-if="productsStore.error"
      class="mt-8 rounded-xl border border-[#7A2E3A]/30 bg-white p-6 text-sm text-[#7A2E3A]"
    >
      {{ productsStore.error }}
    </div>

    <!-- Loading state -->
    <div v-else-if="productsStore.loading" class="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="n in 6" :key="n" class="h-96 animate-pulse rounded-xl bg-[#F3F1ED]" />
    </div>

    <!-- Empty state -->
    <div
      v-else-if="productsStore.products.length === 0"
      class="mt-10 rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-12 text-center"
    >
      <p class="text-base font-semibold text-[#181615]">لا توجد مستحضرات مطابقة لبحثك</p>
      <p class="mt-1 text-sm text-[#625D58]">جربي مسح كلمات البحث أو اختيار فئة أخرى.</p>
      <button
        type="button"
        @click="selectedCategory = 'الكل'; searchQuery = ''; sortOrder = ''"
        class="mt-5 rounded-lg bg-[#181615] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
      >
        إعادة ضبط الفلاتر
      </button>
    </div>

    <!-- 3-Column Product Grid -->
    <div v-else class="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <ProductCard v-for="product in productsStore.products" :key="product.id" :product="product" />
    </div>
  </main>
</template>
