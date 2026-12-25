<script setup>
import {
  AlertCircle,
  Compass,
  Loader2,
  ShoppingBag,
  Sparkles,
  Wand2,
} from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import BrandLogo from '@/src/components/BrandLogo.vue';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useAuthStore } from '@/src/stores/auth.js';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const PROFILE_STORAGE_KEY = 'aurelia_beauty_profile_v1';

const prefs = usePreferencesStore();
const auth = useAuthStore();
const cart = useCartStore();
const productsStore = useProductsStore();
const toast = useToastStore();

const isAr = computed(() => prefs.lang === 'ar');
const activeTab = ref('advisor'); // 'advisor' | 'recommendations'

// --- Instant Beauty Advisor state ---
const occasion = ref('daily');
const undertone = ref('warm');
const focus = ref('full');
const advisorBudgetIls = ref(550);
const question = ref('');
const advisorLoading = ref(false);
const advisorError = ref('');
const advisorResult = ref(null);

const occasions = computed(() => [
  { id: 'daily', label: isAr.value ? 'إطلالة يومية ناعمة' : 'Soft Daily Look' },
  { id: 'evening', label: isAr.value ? 'سهرة ومناسبة مسائية' : 'Evening Event' },
  { id: 'wedding', label: isAr.value ? 'زفاف أو مناسبة خاصة' : 'Wedding / Gala' },
  { id: 'office', label: isAr.value ? 'العمل والاجتماعات' : 'Work & Polished' },
  { id: 'summer', label: isAr.value ? 'أجواء صيفية حارة' : 'Hot Summer Glow' },
  { id: 'gift', label: isAr.value ? 'تنسيق هدية فاخرة' : 'Luxury Gift Set' },
]);

const undertones = computed(() => [
  { id: 'warm', label: isAr.value ? 'دافئ (Warm)' : 'Warm' },
  { id: 'neutral', label: isAr.value ? 'محايد (Neutral)' : 'Neutral' },
  { id: 'cool', label: isAr.value ? 'بارد (Cool)' : 'Cool' },
  { id: 'olive', label: isAr.value ? 'زيتوني (Olive)' : 'Olive' },
]);

const focusOptions = computed(() => [
  { id: 'full', label: isAr.value ? 'روتين عناية + مكياج' : 'Skincare + Makeup' },
  { id: 'makeup', label: isAr.value ? 'مكياج فقط' : 'Makeup Only' },
  { id: 'skincare', label: isAr.value ? 'عناية بالبشرة فقط' : 'Skincare Only' },
]);

// --- Personalized Recommendation Engine state ---
const savedProfile = loadProfile();
const recSkinType = ref(savedProfile.skinType || auth.user?.skinType || 'مختلطة');
const recBudgetIls = ref(savedProfile.budgetIls || 450);
const recCategories = ref(savedProfile.categories || ['السيروم', 'الشفاه']);
const recLoading = ref(false);
const recError = ref('');
const aiRecResult = ref(null);

const categoryOptions = computed(() => [
  'السيروم',
  'المرطبات',
  'مكياج الوجه',
  'مكياج العيون',
  'الشفاه',
  'الحماية من الشمس',
  'العطور والانتعاش',
]);

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function saveProfile() {
  try {
    localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({
        skinType: recSkinType.value,
        budgetIls: recBudgetIls.value,
        categories: recCategories.value,
      })
    );
  } catch {
    // ignore storage errors
  }
}

function toggleRecCategory(cat) {
  if (recCategories.value.includes(cat)) {
    recCategories.value = recCategories.value.filter((c) => c !== cat);
  } else if (recCategories.value.length < 4) {
    recCategories.value = [...recCategories.value, cat];
  }
  saveProfile();
}

// Instant deterministic local recommendation scoring (before AI call)
const instantMatches = computed(() => {
  const all = productsStore.products || [];
  const cartIds = new Set(cart.items.map((l) => l.product.id));
  const wishIds = new Set(auth.user?.wishlist || []);
  const maxUnitPrice = Math.max(80, recBudgetIls.value);

  return all
    .filter((p) => Number(p.stock) > 0 && !cartIds.has(p.id))
    .map((p) => {
      let score = 0;
      if (recCategories.value.includes(p.category)) score += 5;
      if (wishIds.has(p.id)) score += 4;
      if (Number(p.price) <= maxUnitPrice) score += 3;
      if (p.badge) score += 1;
      const text = `${p.name} ${p.description || ''}`;
      if (recSkinType.value && text.includes(recSkinType.value)) score += 2;
      return { ...p, _score: score };
    })
    .sort((a, b) => b._score - a._score || Number(a.price) - Number(b.price))
    .slice(0, 6);
});

async function runBeautyAdvisor() {
  advisorError.value = '';
  advisorLoading.value = true;
  try {
    const occLabel = occasions.value.find((o) => o.id === occasion.value)?.label || occasion.value;
    const toneLabel = undertones.value.find((u) => u.id === undertone.value)?.label || undertone.value;
    const focusLabel = focusOptions.value.find((f) => f.id === focus.value)?.label || focus.value;

    const { data } = await api.post(
      '/ai/beauty-advisor',
      {
        occasion: occLabel,
        undertone: toneLabel,
        focus: focusLabel,
        budgetIls: advisorBudgetIls.value,
        question: question.value.trim(),
        lang: prefs.lang,
      },
      { timeout: 45000 }
    );
    advisorResult.value = data;
  } catch (err) {
    advisorError.value = getApiErrorMessage(
      err,
      isAr.value ? 'تعذّر الاتصال بالمستشار الفوري الآن.' : 'Could not reach the Instant Beauty Advisor.'
    );
  } finally {
    advisorLoading.value = false;
  }
}

async function runAiRecommendations() {
  saveProfile();
  recError.value = '';
  recLoading.value = true;
  try {
    const wishIds = new Set(auth.user?.wishlist || []);
    const wishlistNames = (productsStore.products || [])
      .filter((p) => wishIds.has(p.id))
      .map((p) => p.name);
    const cartNames = cart.items.map((l) => l.product.name);

    const { data } = await api.post(
      '/ai/recommendations',
      {
        skinType: recSkinType.value,
        budgetIls: recBudgetIls.value,
        preferredCategories: recCategories.value,
        wishlistNames,
        cartNames,
        lang: prefs.lang,
      },
      { timeout: 45000 }
    );
    aiRecResult.value = data;
    toast.show(isAr.value ? 'تم تحديث توصياتك المخصصة.' : 'Personalized picks updated.');
  } catch (err) {
    recError.value = getApiErrorMessage(
      err,
      isAr.value ? 'تعذّر تشغيل محرك التوصيات الذكي الآن.' : 'Could not run AI recommendations right now.'
    );
  } finally {
    recLoading.value = false;
  }
}

function addToBag(product) {
  cart.addItem(product, 1);
  toast.show(isAr.value ? `تمت إضافة ${product.name} للحقيبة.` : `${product.name} added to bag.`);
}

function addAllToBag(list) {
  if (!list?.length) return;
  for (const p of list) {
    if (Number(p.stock) > 0) cart.addItem(p, 1);
  }
  cart.openDrawer();
  toast.show(isAr.value ? 'تمت إضافة المجموعة الكاملة للحقيبة.' : 'Full curated look added to bag.');
}

onMounted(() => {
  if (!productsStore.products.length) {
    productsStore.fetchProducts();
  }
});
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
    <!-- Header -->
    <div class="flex flex-col gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <div class="mb-2.5">
          <BrandLogo size="sm" :wordmark="prefs.t('brandName')" :submark="prefs.t('brandSub')" />
        </div>
        <p class="text-xs font-semibold text-[#7A2E3A]">
          {{ isAr ? 'استشارة ذكية · ترشيحات مطابقة للكتالوج' : 'AI Guidance · Matched to Live Catalog' }}
        </p>
        <h1 class="mt-1 text-3xl font-bold text-[#181615] sm:text-4xl">
          {{ isAr ? 'مستشار التجميل الفوري ومحرك التوصيات' : 'Instant Beauty Advisor & Recommendations' }}
        </h1>
      </div>

      <!-- Segmented Tab Bar -->
      <div class="inline-flex rounded-xl bg-[#F3F1ED] p-1">
        <button
          type="button"
          @click="activeTab = 'advisor'"
          class="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
          :class="activeTab === 'advisor' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          <Sparkles class="h-3.5 w-3.5 text-[#7A2E3A]" aria-hidden="true" />
          <span>{{ isAr ? 'المستشار الفوري' : 'Instant Advisor' }}</span>
        </button>
        <button
          type="button"
          @click="activeTab = 'recommendations'"
          class="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
          :class="activeTab === 'recommendations' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          <Compass class="h-3.5 w-3.5 text-[#9C7A4C]" aria-hidden="true" />
          <span>{{ isAr ? 'محرك التوصيات المخصص' : 'For You Engine' }}</span>
        </button>
      </div>
    </div>

    <!-- TAB 1: Instant Beauty Advisor -->
    <section v-if="activeTab === 'advisor'" class="mt-8 space-y-8">
      <div
        v-if="advisorError"
        role="alert"
        class="flex items-start gap-3 rounded-xl border border-[#7A2E3A]/30 bg-[#7A2E3A]/5 px-4 py-3 text-sm text-[#61232D]"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-[#7A2E3A]" aria-hidden="true" />
        <span>{{ advisorError }}</span>
      </div>

      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div class="space-y-6 rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <h2 class="text-sm font-bold text-[#181615]">{{ isAr ? '1. اختاري المناسبة' : '1. Choose Occasion' }}</h2>
            <div class="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <button
                v-for="item in occasions"
                :key="item.id"
                type="button"
                @click="occasion = item.id"
                class="min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
                :class="
                  occasion === item.id
                    ? 'border-[#7A2E3A] bg-[#7A2E3A] text-white'
                    : 'border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] text-[#181615] hover:border-[#7A2E3A]/40'
                "
              >
                {{ item.label }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h2 class="text-sm font-bold text-[#181615]">{{ isAr ? '2. أندرتون البشرة' : '2. Skin Undertone' }}</h2>
              <div class="mt-3 grid grid-cols-2 gap-2">
                <button
                  v-for="u in undertones"
                  :key="u.id"
                  type="button"
                  @click="undertone = u.id"
                  class="min-h-[38px] rounded-lg border px-2 text-xs font-medium transition-colors"
                  :class="
                    undertone === u.id
                      ? 'border-[#181615] bg-[#181615] text-white'
                      : 'border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] text-[#181615]'
                  "
                >
                  {{ u.label }}
                </button>
              </div>
            </div>

            <div>
              <label for="advisor-focus" class="block text-sm font-bold text-[#181615]">
                {{ isAr ? '3. نطاق الاستشارة' : '3. Focus Area' }}
              </label>
              <select
                id="advisor-focus"
                v-model="focus"
                class="mt-3 h-[42px] w-full rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-3 text-sm text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
              >
                <option v-for="opt in focusOptions" :key="opt.id" :value="opt.id">{{ opt.label }}</option>
              </select>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between text-sm">
              <label for="advisor-budget" class="font-bold text-[#181615]">
                {{ isAr ? '4. الميزانية التقريبية' : '4. Approximate Budget' }}
              </label>
              <span class="font-mono-num font-bold text-[#7A2E3A]">{{ prefs.formatPrice(advisorBudgetIls) }}</span>
            </div>
            <input
              id="advisor-budget"
              v-model.number="advisorBudgetIls"
              type="range"
              min="150"
              max="1500"
              step="50"
              class="mt-3 w-full accent-[#7A2E3A]"
            />
          </div>

          <div>
            <label for="advisor-q" class="block text-sm font-bold text-[#181615]">
              {{ isAr ? '5. سؤالك للمستشار (اختياري)' : '5. Ask Something Specific (Optional)' }}
            </label>
            <textarea
              id="advisor-q"
              v-model="question"
              rows="2"
              maxlength="500"
              :placeholder="
                isAr
                  ? 'مثال: أريد درجة روج تبرز إشراقة البشرة الحنطية بدون جفاف...'
                  : 'e.g., Suggest a hydrating lip shade for warm medium skin...'
              "
              class="mt-2 w-full rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] p-3 text-sm text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
        </div>

        <div class="flex flex-col justify-between gap-6 rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-6 lg:col-span-5">
          <div>
            <p class="text-xs font-semibold text-[#9C7A4C]">
              {{ isAr ? 'جلسة فورية مع خبير أوريليا' : 'Instant Aurélia Consultation' }}
            </p>
            <h3 class="mt-2 text-xl font-bold text-[#181615]">
              {{ isAr ? 'احصلي على إطلالة كاملة متناسقة في ثوانٍ' : 'Get a Complete Harmonized Look in Seconds' }}
            </h3>
            <p class="mt-2.5 text-sm leading-relaxed text-[#625D58]">
              {{
                isAr
                  ? 'يحلل المستشار المناسبة والأندرتون وميزانيتك ليرسم لك ترتيب التطبيق وأفضل الدرجات اللونية مع منتجات حقيقية من المتجر.'
                  : 'Our advisor matches occasion, undertone, and budget to craft step-by-step application order and live Aurélia picks.'
              }}
            </p>
          </div>

          <button
            type="button"
            :disabled="advisorLoading"
            @click="runBeautyAdvisor"
            class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A2E3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#61232D] disabled:opacity-60"
          >
            <Loader2 v-if="advisorLoading" class="h-4 w-4 animate-spin" aria-hidden="true" />
            <Wand2 v-else class="h-4 w-4" aria-hidden="true" />
            <span>
              {{
                advisorLoading
                  ? (isAr ? 'جارٍ إعداد التوصية...' : 'Crafting your look...')
                  : (isAr ? 'احصلي على استشارتك الفورية' : 'Get Instant Advice')
              }}
            </span>
          </button>
        </div>
      </div>

      <!-- Advisor Output -->
      <div v-if="advisorResult" class="space-y-8 rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 sm:p-8">
        <div class="border-b border-[rgba(24,22,21,0.08)] pb-5">
          <p class="text-xs font-semibold text-[#7A2E3A]">{{ isAr ? 'توصية المستشار الفوري' : 'Advisor Recommendation' }}</p>
          <h2 class="mt-1 text-2xl font-bold text-[#181615]">{{ advisorResult.advice.lookTitle }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-[#625D58]">{{ advisorResult.advice.summary }}</p>
          <p v-if="advisorResult.advice.shadePaletteAdvice" class="mt-2.5 text-sm font-medium text-[#181615]">
            {{ advisorResult.advice.shadePaletteAdvice }}
          </p>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 class="text-sm font-bold text-[#181615]">{{ isAr ? 'ترتيب التطبيق' : 'Application Order' }}</h3>
            <ol class="mt-3 space-y-3">
              <li v-for="(step, idx) in advisorResult.advice.applicationSteps" :key="idx" class="flex gap-3">
                <span class="font-mono-num text-xs font-bold text-[#7A2E3A]">0{{ idx + 1 }}</span>
                <div>
                  <p class="text-sm font-semibold text-[#181615]">{{ step.title }}</p>
                  <p class="mt-0.5 text-xs leading-relaxed text-[#625D58]">{{ step.detail }}</p>
                </div>
              </li>
            </ol>
          </div>
          <div>
            <h3 class="text-sm font-bold text-[#181615]">{{ isAr ? 'أسرار الثبات والإشراقة' : 'Pro Tips' }}</h3>
            <ul class="mt-3 space-y-2 text-sm text-[#625D58]">
              <li v-for="tip in advisorResult.advice.proTips" :key="tip">· {{ tip }}</li>
            </ul>
          </div>
        </div>

        <div v-if="advisorResult.products?.length" class="border-t border-[rgba(24,22,21,0.08)] pt-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="text-lg font-bold text-[#181615]">
              {{ isAr ? 'مستحضرات الإطلالة المقترحة' : 'Recommended Look Products' }}
            </h3>
            <button
              type="button"
              @click="addAllToBag(advisorResult.products)"
              class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
            >
              <ShoppingBag class="h-3.5 w-3.5" aria-hidden="true" />
              <span>{{ isAr ? 'أضيفي الإطلالة كاملة للحقيبة' : 'Add Full Look' }}</span>
            </button>
          </div>

          <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <article
              v-for="prod in advisorResult.products"
              :key="prod.id"
              class="flex flex-col overflow-hidden rounded-xl border border-[rgba(24,22,21,0.08)] bg-[#FAF9F7]"
            >
              <RouterLink :to="`/product/${prod.id}`" class="block aspect-[4/3] overflow-hidden bg-[#F3F1ED]">
                <img :src="prod.imageUrl || prod.image" :alt="prod.name" referrerPolicy="no-referrer" class="h-full w-full object-cover" />
              </RouterLink>
              <div class="flex flex-1 flex-col p-4">
                <p class="text-[11px] font-semibold text-[#9C7A4C]">{{ prod.aiWhenToUse || prod.category }}</p>
                <RouterLink :to="`/product/${prod.id}`" class="mt-1 text-sm font-bold text-[#181615] hover:text-[#7A2E3A]">
                  {{ prod.name }}
                </RouterLink>
                <p class="mt-1.5 flex-1 text-xs leading-relaxed text-[#625D58]">{{ prod.aiReason }}</p>
                <div class="mt-3 flex items-center justify-between border-t border-[rgba(24,22,21,0.08)] pt-3">
                  <span class="font-mono-num text-sm font-bold text-[#181615]">{{ prefs.formatPrice(prod.price) }}</span>
                  <button
                    type="button"
                    @click="addToBag(prod)"
                    class="rounded-md bg-[#7A2E3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#61232D]"
                  >
                    {{ prefs.t('addToBag') }}
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 2: Personalized Recommendation Engine -->
    <section v-else class="mt-8 space-y-8">
      <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-6 sm:p-8">
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div class="space-y-4 lg:col-span-8">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label for="rec-skin" class="block text-xs font-bold text-[#181615]">
                  {{ isAr ? 'نوع بشرتك' : 'Your Skin Type' }}
                </label>
                <select
                  id="rec-skin"
                  v-model="recSkinType"
                  @change="saveProfile"
                  class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-3 text-sm text-[#181615]"
                >
                  <option value="مختلطة">{{ isAr ? 'مختلطة' : 'Combination' }}</option>
                  <option value="دهنية">{{ isAr ? 'دهنية' : 'Oily' }}</option>
                  <option value="جافة">{{ isAr ? 'جافة' : 'Dry' }}</option>
                  <option value="عادية">{{ isAr ? 'عادية' : 'Normal' }}</option>
                  <option value="حساسة">{{ isAr ? 'حساسة' : 'Sensitive' }}</option>
                </select>
              </div>
              <div>
                <div class="flex justify-between text-xs">
                  <label for="rec-budget" class="font-bold text-[#181615]">
                    {{ isAr ? 'الحد الأقصى لسعر المنتج' : 'Preferred Budget' }}
                  </label>
                  <span class="font-mono-num font-bold text-[#7A2E3A]">{{ prefs.formatPrice(recBudgetIls) }}</span>
                </div>
                <input
                  id="rec-budget"
                  v-model.number="recBudgetIls"
                  @change="saveProfile"
                  type="range"
                  min="100"
                  max="1200"
                  step="25"
                  class="mt-3 w-full accent-[#7A2E3A]"
                />
              </div>
            </div>

            <div>
              <p class="text-xs font-bold text-[#181615]">{{ isAr ? 'الفئات المفضلة (حتى 4)' : 'Preferred Categories (up to 4)' }}</p>
              <div class="mt-2 flex flex-wrap gap-2">
                <button
                  v-for="cat in categoryOptions"
                  :key="cat"
                  type="button"
                  @click="toggleRecCategory(cat)"
                  class="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                  :class="
                    recCategories.includes(cat)
                      ? 'border-[#181615] bg-[#181615] text-white'
                      : 'border-[rgba(24,22,21,0.16)] bg-white text-[#181615] hover:border-[#7A2E3A]'
                  "
                >
                  {{ cat }}
                </button>
              </div>
            </div>
          </div>

          <div class="lg:col-span-4">
            <button
              type="button"
              :disabled="recLoading"
              @click="runAiRecommendations"
              class="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A2E3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#61232D] disabled:opacity-60"
            >
              <Loader2 v-if="recLoading" class="h-4 w-4 animate-spin" aria-hidden="true" />
              <Sparkles v-else class="h-4 w-4" aria-hidden="true" />
              <span>
                {{
                  recLoading
                    ? (isAr ? 'جارٍ التخصيص الذكي...' : 'Curating picks...')
                    : (isAr ? 'تخصيص القائمة بالذكاء الاصطناعي' : 'Curate With AI')
                }}
              </span>
            </button>
            <p class="mt-2 text-center text-[11px] text-[#625D58]">
              {{
                isAr
                  ? 'يستخدم المحرك تفضيلاتك + الحقيبة + المفضلة لاختيار مستحضرات مكمّلة.'
                  : 'Uses your profile, bag & wishlist to pick complementary essentials.'
              }}
            </p>
          </div>
        </div>
      </div>

      <div
        v-if="recError"
        role="alert"
        class="flex items-start gap-3 rounded-xl border border-[#7A2E3A]/30 bg-[#7A2E3A]/5 px-4 py-3 text-sm text-[#61232D]"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-[#7A2E3A]" aria-hidden="true" />
        <span>{{ recError }}</span>
      </div>

      <!-- AI Curated Edit -->
      <div v-if="aiRecResult" class="space-y-5 rounded-2xl border border-[#9C7A4C]/35 bg-white p-6">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(24,22,21,0.08)] pb-4">
          <div>
            <p class="text-xs font-semibold text-[#9C7A4C]">{{ isAr ? 'اختيارات مخصصة بالذكاء الاصطناعي' : 'AI-Curated Edit' }}</p>
            <h2 class="mt-1 text-xl font-bold text-[#181615]">{{ aiRecResult.editTitle }}</h2>
            <p class="mt-1.5 text-sm text-[#625D58]">{{ aiRecResult.rationale }}</p>
          </div>
          <button
            type="button"
            @click="addAllToBag(aiRecResult.products)"
            class="rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
          >
            {{ isAr ? 'إضافة الكل للحقيبة' : 'Add Edit to Bag' }}
          </button>
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="prod in aiRecResult.products"
            :key="prod.id"
            class="flex flex-col overflow-hidden rounded-xl border border-[rgba(24,22,21,0.08)] bg-[#FAF9F7]"
          >
            <RouterLink :to="`/product/${prod.id}`" class="block aspect-[4/3] overflow-hidden bg-[#F3F1ED]">
              <img :src="prod.imageUrl || prod.image" :alt="prod.name" referrerPolicy="no-referrer" class="h-full w-full object-cover" />
            </RouterLink>
            <div class="flex flex-1 flex-col p-4">
              <p class="text-[11px] font-semibold text-[#7A2E3A]">{{ prod.aiWhenToUse || prod.category }}</p>
              <RouterLink :to="`/product/${prod.id}`" class="mt-1 text-sm font-bold text-[#181615] hover:text-[#7A2E3A]">
                {{ prod.name }}
              </RouterLink>
              <p class="mt-1.5 flex-1 text-xs text-[#625D58]">{{ prod.aiReason }}</p>
              <div class="mt-3 flex items-center justify-between border-t border-[rgba(24,22,21,0.08)] pt-3">
                <span class="font-mono-num text-sm font-bold text-[#181615]">{{ prefs.formatPrice(prod.price) }}</span>
                <button
                  type="button"
                  @click="addToBag(prod)"
                  class="rounded-md bg-[#7A2E3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#61232D]"
                >
                  {{ prefs.t('addToBag') }}
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>

      <!-- Instant Deterministic Catalog Matches -->
      <div>
        <h2 class="text-lg font-bold text-[#181615]">
          {{ isAr ? 'مطابقات فورية من المتجر حسب تفضيلاتك' : 'Instant Catalog Matches' }}
        </h2>
        <div class="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="prod in instantMatches"
            :key="prod.id"
            class="flex flex-col overflow-hidden rounded-xl border border-[rgba(24,22,21,0.09)] bg-white"
          >
            <RouterLink :to="`/product/${prod.id}`" class="block aspect-[4/3] overflow-hidden bg-[#F3F1ED]">
              <img :src="prod.imageUrl" :alt="prod.name" referrerPolicy="no-referrer" class="h-full w-full object-cover" />
            </RouterLink>
            <div class="flex flex-1 flex-col p-4">
              <p class="text-[11px] font-medium text-[#625D58]">{{ prod.category }} · {{ prod.volume }}</p>
              <RouterLink :to="`/product/${prod.id}`" class="mt-1 text-sm font-bold text-[#181615] hover:text-[#7A2E3A]">
                {{ prod.name }}
              </RouterLink>
              <div class="mt-4 flex items-center justify-between border-t border-[rgba(24,22,21,0.08)] pt-3">
                <span class="font-mono-num text-sm font-bold text-[#181615]">{{ prefs.formatPrice(prod.price) }}</span>
                <button
                  type="button"
                  @click="addToBag(prod)"
                  class="rounded-md bg-[#181615] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
                >
                  {{ prefs.t('addToBag') }}
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>
