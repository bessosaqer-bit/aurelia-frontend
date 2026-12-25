<script setup>
import {
  AlertCircle,
  Camera,
  Check,
  Loader2,
  Moon,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import BrandLogo from '@/src/components/BrandLogo.vue';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useToastStore } from '@/src/stores/toast.js';

const prefs = usePreferencesStore();
const cart = useCartStore();
const toast = useToastStore();

const isAr = computed(() => prefs.lang === 'ar');

const skinTypes = computed(() => [
  { id: 'combination', label: isAr.value ? 'مختلطة' : 'Combination' },
  { id: 'oily', label: isAr.value ? 'دهنية' : 'Oily' },
  { id: 'dry', label: isAr.value ? 'جافة' : 'Dry' },
  { id: 'normal', label: isAr.value ? 'عادية' : 'Normal' },
  { id: 'sensitive', label: isAr.value ? 'حساسة' : 'Sensitive' },
]);

const concernOptions = computed(() => [
  { id: 'hydration', label: isAr.value ? 'الجفاف ونقص الترطيب' : 'Dryness & dehydration' },
  { id: 'dullness', label: isAr.value ? 'بهتان البشرة' : 'Dullness' },
  { id: 'uneven_tone', label: isAr.value ? 'عدم توحّد اللون' : 'Uneven tone' },
  { id: 'pores', label: isAr.value ? 'المسام الواسعة' : 'Visible pores' },
  { id: 'blemishes', label: isAr.value ? 'العيوب والحبوب' : 'Blemishes' },
  { id: 'fine_lines', label: isAr.value ? 'الخطوط الرفيعة' : 'Fine lines' },
  { id: 'redness', label: isAr.value ? 'الاحمرار' : 'Redness' },
  { id: 'oil_control', label: isAr.value ? 'لمعان منطقة T' : 'Excess shine' },
]);

const sensitivityOptions = computed(() => [
  { id: 'low', label: isAr.value ? 'منخفضة' : 'Low' },
  { id: 'moderate', label: isAr.value ? 'متوسطة' : 'Moderate' },
  { id: 'high', label: isAr.value ? 'عالية' : 'High' },
]);

const goalOptions = computed(() => [
  { id: 'radiance', label: isAr.value ? 'إشراقة وتوازن يومي' : 'Daily radiance & balance' },
  { id: 'barrier', label: isAr.value ? 'تقوية الحاجز والترطيب' : 'Barrier & hydration' },
  { id: 'clarity', label: isAr.value ? 'تنقية وتنظيم الدهون' : 'Clarity & oil balance' },
  { id: 'firmness', label: isAr.value ? 'مرونة ومظهر مشدود' : 'Firmness & smooth look' },
]);

const selectedSkinType = ref('combination');
const selectedConcerns = ref(['hydration', 'dullness']);
const selectedSensitivity = ref('moderate');
const selectedGoal = ref('radiance');
const notes = ref('');

const imageData = ref('');
const imageName = ref('');
const imageError = ref('');

const loading = ref(false);
const errorMessage = ref('');
const result = ref(null);

function toggleConcern(id) {
  if (selectedConcerns.value.includes(id)) {
    selectedConcerns.value = selectedConcerns.value.filter((item) => item !== id);
  } else if (selectedConcerns.value.length < 4) {
    selectedConcerns.value = [...selectedConcerns.value, id];
  } else {
    toast.show(isAr.value ? 'يمكنك اختيار حتى 4 أولويات.' : 'You can select up to 4 concerns.');
  }
}

function handleFileChange(event) {
  imageError.value = '';
  const file = event.target.files?.[0];
  if (!file) return;

  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    imageError.value = isAr.value
      ? 'يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.'
      : 'Please choose a JPG, PNG, or WebP image.';
    event.target.value = '';
    return;
  }

  if (file.size > 4 * 1024 * 1024) {
    imageError.value = isAr.value
      ? 'حجم الصورة يجب ألا يتجاوز 4 ميجابايت.'
      : 'Image size must not exceed 4 MB.';
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    imageData.value = String(reader.result || '');
    imageName.value = file.name;
  };
  reader.onerror = () => {
    imageError.value = isAr.value ? 'تعذّرت قراءة الصورة.' : 'Could not read image file.';
  };
  reader.readAsDataURL(file);
}

function clearImage() {
  imageData.value = '';
  imageName.value = '';
  imageError.value = '';
}

async function runAnalysis() {
  errorMessage.value = '';
  loading.value = true;

  try {
    const skinTypeObj = skinTypes.value.find((s) => s.id === selectedSkinType.value);
    const goalObj = goalOptions.value.find((g) => g.id === selectedGoal.value);
    const concernLabels = selectedConcerns.value
      .map((id) => concernOptions.value.find((c) => c.id === id)?.label)
      .filter(Boolean);

    const { data } = await api.post('/ai/skin-analyzer', {
      skinType: skinTypeObj?.label || selectedSkinType.value,
      concerns: concernLabels,
      sensitivity: selectedSensitivity.value,
      goal: goalObj?.label || selectedGoal.value,
      climate: isAr.value ? 'متوسطي دافئ' : 'Warm Mediterranean',
      notes: notes.value.trim(),
      lang: prefs.lang,
      imageData: imageData.value || undefined,
    }, { timeout: 45000 });

    result.value = data;
    toast.show(isAr.value ? 'تم تجهيز روتينك المخصص.' : 'Your personalized routine is ready.');
  } catch (err) {
    errorMessage.value = getApiErrorMessage(
      err,
      isAr.value
        ? 'تعذّر إتمام التحليل حالياً. يرجى المحاولة لاحقاً.'
        : 'Could not complete analysis right now. Please try again.'
    );
  } finally {
    loading.value = false;
  }
}

function resetAnalyzer() {
  result.value = null;
  errorMessage.value = '';
}

function addProductToBag(product) {
  cart.addItem(product, 1);
  toast.show(
    isAr.value
      ? `تمت إضافة ${product.name} إلى الحقيبة.`
      : `${product.name} added to your bag.`
  );
}

function addFullRoutine() {
  const list = result.value?.products || [];
  if (!list.length) return;
  for (const product of list) {
    if (Number(product.stock) > 0) {
      cart.addItem(product, 1);
    }
  }
  cart.openDrawer();
  toast.show(
    isAr.value
      ? `تمت إضافة ${list.length} مستحضرات من روتينك إلى الحقيبة.`
      : `Added ${list.length} routine essentials to your bag.`
  );
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
    <!-- Header Band -->
    <div class="flex flex-col gap-4 border-b border-[rgba(24,22,21,0.09)] pb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <div class="mb-3">
          <BrandLogo size="sm" :wordmark="prefs.t('brandName')" :submark="prefs.t('brandSub')" />
        </div>
        <p class="text-xs font-semibold text-[#7A2E3A]">
          {{ isAr ? 'استشارة تجميلية مدعومة بالذكاء الاصطناعي' : 'AI-Assisted Cosmetic Consultation' }}
        </p>
        <h1 class="mt-1 text-3xl font-bold text-[#181615] sm:text-4xl">
          {{ isAr ? 'محلل البشرة الذكي' : 'Smart Skin Analyzer' }}
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-[#625D58] sm:text-base">
          {{
            isAr
              ? 'أجيبي عن أسئلة سريعة حول بشرتك — مع إمكانية إرفاق صورة اختيارية — لتحصلي على روتين صباحي ومسائي مخصص وترشيحات مباشرة من مستحضرات أوريليا.'
              : 'Answer a few quick questions about your skin — optionally adding a photo — to receive a tailored AM/PM ritual and direct Aurélia product matches.'
          }}
        </p>
      </div>

      <p class="max-w-xs text-xs leading-relaxed text-[#625D58]">
        {{
          isAr
            ? 'تنبيه: هذا التحليل إرشادي تجميلي فقط ولا يُعدّ تشخيصاً طبياً أو بديلاً عن طبيب الجلدية.'
            : 'Note: This assessment offers cosmetic guidance only and is not a medical diagnosis.'
        }}
      </p>
    </div>

    <!-- Error Banner -->
    <div
      v-if="errorMessage"
      role="alert"
      class="mt-6 flex items-start gap-3 rounded-xl border border-[#7A2E3A]/30 bg-[#7A2E3A]/5 px-4 py-3.5 text-sm text-[#61232D]"
    >
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-[#7A2E3A]" aria-hidden="true" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Questionnaire -->
    <section v-if="!result" class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div class="space-y-8 rounded-2xl border border-[rgba(24,22,21,0.08)] bg-white p-6 sm:p-8 lg:col-span-8">
        <!-- Skin Type -->
        <div>
          <h2 class="text-sm font-bold text-[#181615]">
            {{ isAr ? '1. نوع بشرتك الأساسي' : '1. Primary Skin Type' }}
          </h2>
          <div class="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <button
              v-for="item in skinTypes"
              :key="item.id"
              type="button"
              @click="selectedSkinType = item.id"
              class="min-h-[44px] rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
              :class="
                selectedSkinType === item.id
                  ? 'border-[#7A2E3A] bg-[#7A2E3A] text-white'
                  : 'border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] text-[#181615] hover:border-[#7A2E3A]/50'
              "
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <!-- Concerns -->
        <div>
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-bold text-[#181615]">
              {{ isAr ? '2. أبرز أولويات العناية (حتى 4)' : '2. Top Skin Concerns (up to 4)' }}
            </h2>
            <span class="text-xs font-mono-num text-[#625D58]">{{ selectedConcerns.length }}/4</span>
          </div>
          <div class="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              v-for="item in concernOptions"
              :key="item.id"
              type="button"
              @click="toggleConcern(item.id)"
              class="flex min-h-[44px] items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors"
              :class="
                selectedConcerns.includes(item.id)
                  ? 'border-[#7A2E3A] bg-[#F3F1ED] text-[#181615]'
                  : 'border-[rgba(24,22,21,0.12)] bg-white text-[#625D58] hover:border-[rgba(24,22,21,0.3)] hover:text-[#181615]'
              "
            >
              <span>{{ item.label }}</span>
              <Check v-if="selectedConcerns.includes(item.id)" class="h-4 w-4 text-[#7A2E3A]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- Sensitivity & Goal -->
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h2 class="text-sm font-bold text-[#181615]">
              {{ isAr ? '3. مستوى الحساسية' : '3. Sensitivity Level' }}
            </h2>
            <div class="mt-3 grid grid-cols-3 gap-2">
              <button
                v-for="item in sensitivityOptions"
                :key="item.id"
                type="button"
                @click="selectedSensitivity = item.id"
                class="min-h-[42px] rounded-lg border px-2 text-xs font-semibold transition-colors"
                :class="
                  selectedSensitivity === item.id
                    ? 'border-[#181615] bg-[#181615] text-white'
                    : 'border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] text-[#181615] hover:border-[#181615]/40'
                "
              >
                {{ item.label }}
              </button>
            </div>
          </div>

          <div>
            <label for="skin-goal" class="block text-sm font-bold text-[#181615]">
              {{ isAr ? '4. الهدف الرئيسي من الروتين' : '4. Primary Routine Goal' }}
            </label>
            <select
              id="skin-goal"
              v-model="selectedGoal"
              class="mt-3 w-full min-h-[42px] rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-3 text-sm text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
            >
              <option v-for="item in goalOptions" :key="item.id" :value="item.id">
                {{ item.label }}
              </option>
            </select>
          </div>
        </div>

        <!-- Optional notes -->
        <div>
          <label for="skin-notes" class="block text-sm font-bold text-[#181615]">
            {{ isAr ? '5. ملاحظات إضافية (اختياري)' : '5. Additional Notes (Optional)' }}
          </label>
          <textarea
            id="skin-notes"
            v-model="notes"
            rows="3"
            maxlength="500"
            :placeholder="
              isAr
                ? 'مثال: أستخدم واقي شمس يومياً، أو أفضّل روتيناً خفيفاً وسريع الامتصاص...'
                : 'e.g., I wear daily SPF and prefer lightweight, fast-absorbing textures...'
            "
            class="mt-2.5 w-full rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#181615] placeholder:text-[#625D58]/70 focus:border-[#7A2E3A] focus:outline-none"
          />
        </div>
      </div>

      <!-- Right Sidebar: Optional Photo + Action -->
      <div class="flex flex-col justify-between gap-6 rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-6 lg:col-span-4">
        <div>
          <h2 class="text-sm font-bold text-[#181615]">
            {{ isAr ? 'صورة الوجه (اختياري)' : 'Face Photo (Optional)' }}
          </h2>
          <p class="mt-1.5 text-xs leading-relaxed text-[#625D58]">
            {{
              isAr
                ? 'ارفعي صورة واضحة بإضاءة طبيعية لدقة أفضل. لا يتم تخزين صورتك بعد التحليل.'
                : 'Upload a well-lit photo for added visual context. Your photo is not stored after analysis.'
            }}
          </p>

          <div
            v-if="imageData"
            class="mt-4 overflow-hidden rounded-xl border border-[rgba(24,22,21,0.12)] bg-white"
          >
            <img :src="imageData" :alt="imageName" class="h-52 w-full object-cover" />
            <div class="flex items-center justify-between gap-2 px-3 py-2 text-xs">
              <span class="truncate text-[#625D58]">{{ imageName }}</span>
              <button
                type="button"
                @click="clearImage"
                class="inline-flex items-center gap-1 font-semibold text-[#7A2E3A] hover:underline"
              >
                <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
                <span>{{ isAr ? 'حذف' : 'Remove' }}</span>
              </button>
            </div>
          </div>

          <label
            v-else
            class="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(24,22,21,0.25)] bg-[#FAF9F7] px-4 py-10 text-center transition-colors hover:border-[#7A2E3A]"
          >
            <Camera class="h-7 w-7 text-[#9C7A4C]" aria-hidden="true" />
            <span class="mt-2.5 text-xs font-semibold text-[#181615]">
              {{ isAr ? 'اختاري صورة (JPG / PNG / WebP)' : 'Choose photo (JPG / PNG / WebP)' }}
            </span>
            <span class="mt-1 text-[11px] text-[#625D58]">
              {{ isAr ? 'الحد الأقصى 4 ميجابايت' : 'Max 4 MB' }}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              class="sr-only"
              @change="handleFileChange"
            />
          </label>

          <p v-if="imageError" class="mt-2 text-xs font-medium text-[#7A2E3A]">{{ imageError }}</p>
        </div>

        <button
          type="button"
          :disabled="loading"
          @click="runAnalysis"
          class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A2E3A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#61232D] disabled:opacity-60"
        >
          <Loader2 v-if="loading" class="h-4 w-4 animate-spin" aria-hidden="true" />
          <Sparkles v-else class="h-4 w-4" aria-hidden="true" />
          <span>
            {{
              loading
                ? (isAr ? 'جارٍ تحليل بشرتك...' : 'Analyzing your skin...')
                : (isAr ? 'تحليل البشرة وإنشاء الروتين' : 'Analyze & Build My Routine')
            }}
          </span>
        </button>
      </div>
    </section>

    <!-- Results View -->
    <section v-else class="mt-8 space-y-10">
      <!-- Summary Band -->
      <div class="rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-6 sm:p-8">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="max-w-3xl">
            <p class="text-xs font-semibold text-[#7A2E3A]">
              {{ isAr ? 'ملخص تقييم بشرتك' : 'Your Skin Profile Summary' }}
            </p>
            <h2 class="mt-1 text-2xl font-bold text-[#181615]">
              {{ isAr ? 'روتينك التجميلي المخصص من أوريليا' : 'Your Personalized Aurélia Ritual' }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-[#181615] sm:text-base">
              {{ result.analysis.skinProfileSummary }}
            </p>
            <p v-if="result.analysis.hydrationFocus" class="mt-2 text-sm text-[#625D58]">
              {{ result.analysis.hydrationFocus }}
            </p>
          </div>

          <button
            type="button"
            @click="resetAnalyzer"
            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-4 py-2 text-xs font-semibold text-[#181615] transition-colors hover:bg-[#FAF9F7]"
          >
            <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ isAr ? 'إعادة التحليل' : 'Start Over' }}</span>
          </button>
        </div>
      </div>

      <!-- AM / PM Routines -->
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div class="rounded-2xl border border-[rgba(24,22,21,0.08)] bg-white p-6">
          <div class="flex items-center gap-2 border-b border-[rgba(24,22,21,0.08)] pb-4">
            <Sun class="h-5 w-5 text-[#9C7A4C]" aria-hidden="true" />
            <h3 class="text-lg font-bold text-[#181615]">
              {{ isAr ? 'روتين الصباح' : 'Morning Ritual' }}
            </h3>
          </div>
          <ol class="mt-5 space-y-4">
            <li
              v-for="(item, idx) in result.analysis.morningRoutine"
              :key="'am-' + idx"
              class="flex gap-3.5"
            >
              <span class="font-mono-num text-xs font-bold text-[#7A2E3A]">0{{ idx + 1 }}</span>
              <div>
                <p class="text-sm font-semibold text-[#181615]">
                  {{ item.step }}
                  <span v-if="item.category" class="font-normal text-[#625D58]"> · {{ item.category }}</span>
                </p>
                <p class="mt-1 text-xs leading-relaxed text-[#625D58]">{{ item.instruction }}</p>
              </div>
            </li>
          </ol>
        </div>

        <div class="rounded-2xl border border-[rgba(24,22,21,0.08)] bg-white p-6">
          <div class="flex items-center gap-2 border-b border-[rgba(24,22,21,0.08)] pb-4">
            <Moon class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
            <h3 class="text-lg font-bold text-[#181615]">
              {{ isAr ? 'روتين المساء' : 'Evening Ritual' }}
            </h3>
          </div>
          <ol class="mt-5 space-y-4">
            <li
              v-for="(item, idx) in result.analysis.eveningRoutine"
              :key="'pm-' + idx"
              class="flex gap-3.5"
            >
              <span class="font-mono-num text-xs font-bold text-[#7A2E3A]">0{{ idx + 1 }}</span>
              <div>
                <p class="text-sm font-semibold text-[#181615]">
                  {{ item.step }}
                  <span v-if="item.category" class="font-normal text-[#625D58]"> · {{ item.category }}</span>
                </p>
                <p class="mt-1 text-xs leading-relaxed text-[#625D58]">{{ item.instruction }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>

      <!-- Ingredients & Lifestyle -->
      <div class="grid grid-cols-1 gap-6 border-y border-[rgba(24,22,21,0.09)] py-8 md:grid-cols-3">
        <div>
          <h3 class="text-sm font-bold text-[#181615]">
            {{ isAr ? 'مكونات مفيدة لك' : 'Ingredients to Seek' }}
          </h3>
          <ul class="mt-3 space-y-1.5 text-sm text-[#625D58]">
            <li v-for="ing in result.analysis.ingredientsToSeek" :key="'seek-' + ing">
              · {{ ing }}
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-bold text-[#181615]">
            {{ isAr ? 'مكونات يُفضّل تقليلها' : 'Ingredients to Limit' }}
          </h3>
          <ul class="mt-3 space-y-1.5 text-sm text-[#625D58]">
            <li v-for="ing in result.analysis.ingredientsToAvoid" :key="'avoid-' + ing">
              · {{ ing }}
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-bold text-[#181615]">
            {{ isAr ? 'نصائح يومية داعمة' : 'Daily Lifestyle Tips' }}
          </h3>
          <ul class="mt-3 space-y-1.5 text-sm text-[#625D58]">
            <li v-for="tip in result.analysis.lifestyleTips" :key="'tip-' + tip">
              · {{ tip }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Recommended Aurélia Products -->
      <div v-if="result.products?.length">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-xs font-semibold text-[#7A2E3A]">
              {{ isAr ? 'مطابقة مباشرة من متجر أوريليا' : 'Matched From Aurélia Catalog' }}
            </p>
            <h3 class="mt-1 text-2xl font-bold text-[#181615]">
              {{ isAr ? 'المستحضرات المرشّحة لروتينك' : 'Recommended Products for Your Ritual' }}
            </h3>
          </div>

          <button
            type="button"
            @click="addFullRoutine"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#61232D]"
          >
            <ShoppingBag class="h-4 w-4" aria-hidden="true" />
            <span>{{ isAr ? 'أضيفي الروتين الكامل للحقيبة' : 'Add Full Routine to Bag' }}</span>
          </button>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="product in result.products"
            :key="product.id"
            class="flex flex-col overflow-hidden rounded-xl border border-[rgba(24,22,21,0.08)] bg-white"
          >
            <RouterLink :to="`/product/${product.id}`" class="block aspect-[4/3] overflow-hidden bg-[#F3F1ED]">
              <img
                :src="product.image"
                :alt="product.name"
                referrerPolicy="no-referrer"
                class="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </RouterLink>

            <div class="flex flex-1 flex-col p-5">
              <p class="text-xs font-medium text-[#9C7A4C]">
                {{ product.aiWhenToUse || product.categoryName || product.category }}
              </p>
              <RouterLink :to="`/product/${product.id}`" class="mt-1 text-base font-bold text-[#181615] hover:text-[#7A2E3A]">
                {{ product.name }}
              </RouterLink>
              <p class="mt-2 flex-1 text-xs leading-relaxed text-[#625D58]">
                {{ product.aiReason || product.subtitle }}
              </p>

              <div class="mt-4 flex items-center justify-between border-t border-[rgba(24,22,21,0.08)] pt-4">
                <span class="font-mono-num text-base font-bold text-[#181615]">
                  {{ prefs.formatPrice(product.price) }}
                </span>
                <button
                  type="button"
                  @click="addProductToBag(product)"
                  class="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#7A2E3A] px-3.5 py-1.5 text-xs font-semibold text-[#7A2E3A] transition-colors hover:bg-[#7A2E3A] hover:text-white"
                >
                  <ShoppingBag class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{{ prefs.t('addToBag') }}</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>
