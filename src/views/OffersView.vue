<script setup>
import { ArrowLeft, Check, Copy, Tag } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import ProductSlider from '@/src/components/ProductSlider.vue';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const cart = useCartStore();
const prefs = usePreferencesStore();
const productsStore = useProductsStore();
const toast = useToastStore();

const promotions = ref([]);
const coupons = ref([]);
const loading = ref(true);
const copiedCode = ref(null);

const featuredOfferProducts = computed(() => productsStore.products.slice(0, 6));

onMounted(async () => {
  loading.value = true;
  try {
    const [offersRes] = await Promise.all([
      api.get('/offers'),
      productsStore.products.length === 0 ? productsStore.fetchProducts() : Promise.resolve(),
    ]);
    promotions.value = offersRes.data.promotions;
    coupons.value = offersRes.data.coupons;
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    loading.value = false;
  }
});

async function copyCouponCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    copiedCode.value = code;
    toast.show(`تم نسخ الكوبون ${code}`);
    setTimeout(() => {
      if (copiedCode.value === code) copiedCode.value = null;
    }, 2200);
  } catch {
    toast.show(`كود الخصم: ${code}`);
  }
}

async function applyCouponToBag(code) {
  try {
    const applied = await cart.applyCoupon(code);
    toast.show(`تم تطبيق الكوبون ${applied.code} — خصم ${prefs.formatPrice(applied.discountAmount)}.`);
    cart.openDrawer();
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'تعذر تطبيق الكوبون.', 'error');
  }
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <!-- Header -->
    <div class="border-b border-[rgba(24,22,21,0.09)] pb-6">
      <p class="text-xs font-semibold text-[#7A2E3A]">موسم العناية النباتية · عروض حصرية</p>
      <h1 class="mt-1 text-3xl font-bold text-[#181615]">الإعلانات والعروض وكوبونات الخصم</h1>
      <p class="mt-2 max-w-2xl text-sm leading-relaxed text-[#625D58]">
        استفيدي من الحملات الموسمية وكوبونات الخصم المباشرة على مستحضرات أوريليا، مع إمكانية تفعيل الكوبون بضغطة واحدة داخل حقيبة التسوق.
      </p>
    </div>

    <div v-if="loading" class="mt-8 space-y-6">
      <div class="h-64 animate-pulse rounded-2xl bg-[#F3F1ED]" />
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div v-for="n in 4" :key="n" class="h-40 animate-pulse rounded-2xl bg-[#F3F1ED]" />
      </div>
    </div>

    <template v-else>
      <!-- 1. Promotional Ads & Campaigns -->
      <section class="mt-10">
        <div class="flex items-end justify-between gap-4">
          <h2 class="text-xl font-bold text-[#181615]">01. الإعلانات والعروض الجارية</h2>
          <RouterLink
            to="/shop"
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#181615] hover:text-[#7A2E3A]"
          >
            <span>تصفح كافة المنتجات</span>
            <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          </RouterLink>
        </div>

        <div
          v-if="promotions.length === 0"
          class="mt-5 rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-10 text-center text-sm text-[#625D58]"
        >
          لا توجد حملات إعلانية نشطة حالياً.
        </div>

        <div v-else class="mt-5 space-y-6">
          <article
            v-for="promo in promotions"
            :key="promo.id"
            class="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white lg:grid-cols-12"
          >
            <div class="bg-[#F3F1ED] lg:col-span-5">
              <img
                :src="promo.imageUrl"
                :alt="promo.headline"
                referrerPolicy="no-referrer"
                class="aspect-[4/3] h-full w-full object-cover"
              />
            </div>

            <div class="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
              <div>
                <div class="flex flex-wrap items-center gap-2 text-xs text-[#625D58]">
                  <span>{{ promo.kicker }}</span>
                  <span aria-hidden="true">·</span>
                  <span class="font-semibold text-[#7A2E3A]">{{ promo.discountLabel }}</span>
                  <span aria-hidden="true">·</span>
                  <span>ساري حتى {{ promo.validUntil }}</span>
                </div>

                <h3 class="mt-3 text-2xl font-bold leading-snug text-[#181615]">
                  {{ promo.headline }}
                </h3>
                <p class="mt-3 max-w-xl text-sm leading-relaxed text-[#625D58]">
                  {{ promo.description }}
                </p>
              </div>

              <div class="mt-7 flex flex-wrap items-center gap-3 border-t border-[rgba(24,22,21,0.08)] pt-5">
                <button
                  v-if="promo.couponCode"
                  type="button"
                  @click="applyCouponToBag(promo.couponCode)"
                  class="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#61232D]"
                >
                  <Tag class="h-4 w-4" aria-hidden="true" />
                  <span>تفعيل كود {{ promo.couponCode }}</span>
                </button>

                <RouterLink
                  :to="promo.productId ? `/product/${promo.productId}` : '/shop'"
                  class="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-5 py-2.5 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED]"
                >
                  <span>عرض المستحضر</span>
                  <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- 2. Active Discount Coupons -->
      <section class="mt-14">
        <h2 class="text-xl font-bold text-[#181615]">02. كوبونات الخصم الفعّالة</h2>
        <p class="mt-1 text-sm text-[#625D58]">
          انسخي الكود أو طبّقيه مباشرة ليُحتسب الخصم تلقائياً في حقيبة التسوق وعند إتمام الطلب.
        </p>

        <div
          v-if="coupons.length === 0"
          class="mt-5 rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-10 text-center text-sm text-[#625D58]"
        >
          لا توجد كوبونات خصم متاحة حالياً.
        </div>

        <div v-else class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <article
            v-for="coupon in coupons"
            :key="coupon.id"
            class="flex flex-col justify-between rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-6"
          >
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono-num text-lg font-bold tracking-wider text-[#7A2E3A]">
                  {{ coupon.code }}
                </span>
                <span class="text-xs font-semibold text-[#181615]">
                  {{ coupon.discountType === 'percent' ? `خصم ${coupon.discountValue}%` : `خصم ${prefs.formatPrice(coupon.discountValue)}` }}
                </span>
              </div>

              <h3 class="mt-2.5 text-base font-semibold text-[#181615]">{{ coupon.title }}</h3>

              <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#625D58]">
                <span>الفئة: {{ coupon.category }}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {{ coupon.minOrder > 0 ? `الحد الأدنى ${prefs.formatPrice(coupon.minOrder)}` : 'بدون حد أدنى' }}
                </span>
                <span aria-hidden="true">·</span>
                <span>ينتهي {{ coupon.expiresAt }}</span>
              </div>
            </div>

            <div class="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[rgba(24,22,21,0.08)] pt-4">
              <button
                type="button"
                @click="applyCouponToBag(coupon.code)"
                class="inline-flex min-h-[38px] items-center rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
              >
                تطبيق على الحقيبة
              </button>

              <button
                type="button"
                @click="copyCouponCode(coupon.code)"
                class="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-4 py-2 text-xs font-semibold text-[#181615] hover:bg-[#FAF9F7]"
              >
                <Check v-if="copiedCode === coupon.code" class="h-3.5 w-3.5 text-[#7A2E3A]" aria-hidden="true" />
                <Copy v-else class="h-3.5 w-3.5" aria-hidden="true" />
                <span>{{ copiedCode === coupon.code ? 'تم النسخ' : 'نسخ الكود' }}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- 3. Featured Products Eligible for Offers -->
      <section class="mt-14">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-4">
          <div>
            <h2 class="text-xl font-bold text-[#181615]">03. مستحضرات مشمولة بالعروض</h2>
            <p class="mt-1 text-sm text-[#625D58]">أضيفي مستحضراتك المفضلة ثم فعّلي كوبون الخصم في الحقيبة.</p>
          </div>
          <RouterLink to="/shop" class="text-xs font-semibold text-[#7A2E3A] hover:underline">
            عرض الكل
          </RouterLink>
        </div>

        <div class="mt-6">
          <ProductSlider :products="featuredOfferProducts" />
        </div>
      </section>
    </template>
  </main>
</template>
