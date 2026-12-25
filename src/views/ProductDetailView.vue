<script setup>
import { ArrowRight, Check, Heart, Minus, Plus, Star } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useAuthStore } from '@/src/stores/auth.js';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const route = useRoute();
const auth = useAuthStore();
const productsStore = useProductsStore();
const cart = useCartStore();
const prefs = usePreferencesStore();
const toast = useToastStore();

const product = ref(null);
const reviews = ref([]);
const loading = ref(true);
const error = ref(null);
const quantity = ref(1);
const imageFailed = ref(false);

const newRating = ref(5);
const newComment = ref('');
const submittingReview = ref(false);

const averageRating = computed(() => {
  if (reviews.value.length === 0) return '5.0';
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0);
  return (sum / reviews.value.length).toFixed(1);
});

onMounted(async () => {
  loading.value = true;
  error.value = null;
  const id = String(route.params.id);
  try {
    const [prod, revRes] = await Promise.all([
      productsStore.fetchProductById(id),
      api.get(`/products/${id}/reviews`),
    ]);
    product.value = prod;
    reviews.value = revRes.data.reviews;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'تعذر تحميل تفاصيل المنتج.';
  } finally {
    loading.value = false;
  }
});

function addToBag() {
  if (!product.value || product.value.stock <= 0) return;
  cart.addItem(product.value, quantity.value);
  toast.show(`تمت إضافة ${quantity.value} × "${product.value.name}" إلى الحقيبة.`);
  cart.openDrawer();
}

async function handleWishlist() {
  if (!product.value) return;
  try {
    const saved = await auth.toggleWishlist(product.value.id);
    toast.show(saved ? 'تم الحفظ في قائمة المفضلة.' : 'تمت الإزالة من قائمة المفضلة.');
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'تعذر تحديث المفضلة.', 'error');
  }
}

async function submitReview() {
  if (!product.value) return;
  submittingReview.value = true;
  try {
    const { data } = await api.post(`/products/${product.value.id}/reviews`, {
      rating: newRating.value,
      comment: newComment.value,
    });
    reviews.value.unshift(data.review);
    newComment.value = '';
    newRating.value = 5;
    toast.show('شكراً لمشاركة تجربتك مع المستحضر.');
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    submittingReview.value = false;
  }
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <RouterLink
      to="/shop"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-[#625D58] hover:text-[#181615] transition-colors"
    >
      <ArrowRight class="h-4 w-4" aria-hidden="true" />
      <span>العودة إلى المتجر</span>
    </RouterLink>

    <div v-if="loading" class="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div class="aspect-[4/3] animate-pulse rounded-2xl bg-[#F3F1ED] lg:col-span-7" />
      <div class="h-96 animate-pulse rounded-2xl bg-[#F3F1ED] lg:col-span-5" />
    </div>

    <div
      v-else-if="error || !product"
      class="mt-8 rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-10 text-center"
    >
      <p class="text-base font-semibold text-[#181615]">{{ error || 'المنتج غير متوفر' }}</p>
      <RouterLink
        to="/shop"
        class="mt-4 inline-block rounded-lg bg-[#181615] px-5 py-2.5 text-xs font-semibold text-white"
      >
        تصفح جميع المنتجات
      </RouterLink>
    </div>

    <template v-else>
      <!-- Contiguous Purchase Module (PDP) -->
      <div class="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <!-- Sticky Gallery -->
        <div class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] lg:sticky lg:top-24 lg:col-span-7">
          <img
            v-if="product.imageUrl && !imageFailed"
            :src="product.imageUrl"
            :alt="product.name"
            referrerPolicy="no-referrer"
            @error="imageFailed = true"
            class="aspect-[4/3] w-full object-cover"
          />
          <div
            v-else
            class="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#F3F1ED] via-[#ECE8E1] to-[#E2DDD4] p-10 text-center"
          >
            <svg viewBox="0 0 180 110" class="h-28 w-44" fill="none" aria-hidden="true">
              <rect x="20" y="78" width="140" height="9" rx="2" fill="#D8D1C6" />
              <rect x="70" y="34" width="40" height="44" rx="6" fill="#FAF9F7" stroke="#9C7A4C" stroke-width="1.5" />
              <rect x="81" y="20" width="18" height="14" rx="2" fill="#181615" />
              <circle cx="90" cy="56" r="10" stroke="#7A2E3A" stroke-width="1.3" />
            </svg>
            <span class="mt-3 font-latin-display text-2xl text-[#181615]">{{ product.subtitle }}</span>
            <span class="mt-1.5 text-sm text-[#625D58]">{{ product.category }} · {{ product.volume }}</span>
          </div>
        </div>

        <!-- Contiguous Purchase Info -->
        <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-7 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
          <div class="flex flex-wrap items-center gap-2 text-xs text-[#625D58]">
            <span>{{ product.category }}</span>
            <span aria-hidden="true">·</span>
            <span class="font-mono-num">{{ product.sku }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ product.volume }}</span>
          </div>

          <h1 class="mt-3 text-2xl font-bold leading-snug text-[#181615] sm:text-3xl">
            {{ product.name }}
          </h1>
          <p class="mt-1 font-latin-display text-lg text-[#625D58]">{{ product.subtitle }}</p>

          <div class="mt-5 flex items-baseline justify-between border-y border-[rgba(24,22,21,0.08)] py-4">
            <span class="font-mono-num text-2xl font-bold text-[#181615]">{{ prefs.formatPrice(product.price) }}</span>
            <span
              class="text-xs font-semibold"
              :class="product.stock > 0 ? 'text-[#181615]' : 'text-[#7A2E3A]'"
            >
              {{ product.stock > 0 ? `متوفر في المستودع (${product.stock} قطعة)` : 'نفذت الكمية حالياً' }}
            </span>
          </div>

          <p class="mt-5 text-sm leading-relaxed text-[#625D58]">
            {{ product.description }}
          </p>

          <!-- Quantity, Wishlist & Primary Buy CTA -->
          <div class="mt-6 flex items-center gap-2.5">
            <div class="inline-flex h-11 items-center rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7]">
              <button
                type="button"
                @click="quantity = Math.max(1, quantity - 1)"
                class="flex h-full w-10 items-center justify-center text-[#181615] hover:bg-[#F3F1ED]"
                aria-label="إنقاص الكمية"
              >
                <Minus class="h-4 w-4" />
              </button>
              <span class="font-mono-num w-9 text-center text-sm font-semibold text-[#181615]">
                {{ quantity }}
              </span>
              <button
                type="button"
                @click="quantity = Math.min(Math.max(1, product.stock), quantity + 1)"
                class="flex h-full w-10 items-center justify-center text-[#181615] hover:bg-[#F3F1ED]"
                aria-label="زيادة الكمية"
              >
                <Plus class="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              :disabled="product.stock <= 0"
              @click="addToBag"
              class="flex-1 min-h-[44px] rounded-lg px-4 py-3 text-sm font-semibold text-white transition-colors"
              :class="
                product.stock > 0
                  ? 'bg-[#7A2E3A] hover:bg-[#61232D]'
                  : 'cursor-not-allowed bg-[#625D58]/40'
              "
            >
              {{ product.stock > 0 ? 'إضافة إلى الحقيبة' : 'غير متوفر حالياً' }}
            </button>

            <button
              type="button"
              @click="handleWishlist"
              :aria-label="auth.isWishlisted(product.id) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'"
              class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] hover:bg-[#F3F1ED]"
            >
              <Heart
                class="h-4 w-4"
                :class="auth.isWishlisted(product.id) ? 'fill-[#7A2E3A] text-[#7A2E3A]' : 'text-[#181615]'"
                aria-hidden="true"
              />
            </button>
          </div>

          <!-- Botanical Ingredients & Usage -->
          <div class="mt-8 space-y-5 border-t border-[rgba(24,22,21,0.08)] pt-6">
            <div>
              <h2 class="text-sm font-semibold text-[#181615]">المكونات النشطة</h2>
              <ul class="mt-2.5 space-y-1.5 text-sm text-[#625D58]">
                <li v-for="ing in product.ingredients" :key="ing" class="flex items-center gap-2">
                  <Check class="h-4 w-4 shrink-0 text-[#9C7A4C]" aria-hidden="true" />
                  <span>{{ ing }}</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 class="text-sm font-semibold text-[#181615]">طريقة الاستخدام</h2>
              <p class="mt-1.5 text-sm leading-relaxed text-[#625D58]">{{ product.howToUse }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Verified Customer Reviews Section -->
      <section class="mt-14 border-t border-[rgba(24,22,21,0.09)] pt-10">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-[#181615]">تقييمات العملاء</h2>
            <p class="mt-1 text-sm text-[#625D58]">
              متوسط التقييم:
              <span class="font-mono-num font-semibold text-[#181615]">{{ averageRating }} / 5.0</span>
              <span aria-hidden="true"> · </span>
              <span class="font-mono-num">{{ reviews.length }}</span> تقييم
            </p>
          </div>
        </div>

        <div class="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <!-- Review Form -->
          <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 lg:col-span-5">
            <h3 class="text-base font-bold text-[#181615]">أضيفي تقييمك للمستحضر</h3>
            <template v-if="auth.isAuthenticated">
              <form @submit.prevent="submitReview" class="mt-4 space-y-4">
                <div>
                  <label class="block text-xs font-semibold text-[#181615]">التقييم العام</label>
                  <div class="mt-2 flex items-center gap-2">
                    <button
                      v-for="star in 5"
                      :key="star"
                      type="button"
                      @click="newRating = star"
                      class="p-1"
                      :aria-label="`تقييم ${star} من 5`"
                    >
                      <Star
                        class="h-5 w-5"
                        :class="star <= newRating ? 'fill-[#9C7A4C] text-[#9C7A4C]' : 'text-[#625D58]/40'"
                      />
                    </button>
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-[#181615]">تجربتك مع المنتج</label>
                  <textarea
                    v-model="newComment"
                    rows="3"
                    required
                    minlength="4"
                    placeholder="اكتبي ملاحظاتك حول القوام والنتيجة..."
                    class="mt-1.5 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] p-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  :disabled="submittingReview"
                  class="w-full min-h-[42px] rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
                >
                  {{ submittingReview ? 'جاري النشر...' : 'نشر التقييم' }}
                </button>
              </form>
            </template>
            <template v-else>
              <p class="mt-2 text-sm text-[#625D58]">
                سجّلي الدخول بحسابك لمشاركة تجربتك ونوع بشرتك مع بقية العملاء.
              </p>
              <RouterLink
                to="/login"
                class="mt-4 inline-block rounded-lg bg-[#181615] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
              >
                تسجيل الدخول
              </RouterLink>
            </template>
          </div>

          <!-- Reviews List -->
          <div class="space-y-4 lg:col-span-7">
            <div
              v-if="reviews.length === 0"
              class="rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-8 text-center text-sm text-[#625D58]"
            >
              لا توجد تقييمات بعد لهذا المستحضر. كوني أول من يشارك تجربته.
            </div>
            <article
              v-for="rev in reviews"
              :key="rev.id"
              class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-5"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#625D58]">
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-[#181615]">{{ rev.authorName }}</span>
                  <span aria-hidden="true">·</span>
                  <span>بشرة {{ rev.skinType }}</span>
                </div>
                <div class="flex items-center gap-0.5" :aria-label="`${rev.rating} من 5`">
                  <Star
                    v-for="s in 5"
                    :key="s"
                    class="h-3.5 w-3.5"
                    :class="s <= rev.rating ? 'fill-[#9C7A4C] text-[#9C7A4C]' : 'text-[#625D58]/30'"
                  />
                </div>
              </div>
              <p class="mt-2.5 text-sm leading-relaxed text-[#181615]">{{ rev.comment }}</p>
            </article>
          </div>
        </div>
      </section>
    </template>
  </main>
</template>
