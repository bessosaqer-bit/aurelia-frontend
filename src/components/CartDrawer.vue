<script setup>
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-vue-next';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useToastStore } from '@/src/stores/toast.js';

const router = useRouter();
const cart = useCartStore();
const prefs = usePreferencesStore();
const toast = useToastStore();

const couponInput = ref('');
const applyingCoupon = ref(false);

function proceedToCheckout() {
  cart.closeDrawer();
  router.push('/checkout');
}

async function handleApplyCoupon() {
  if (!couponInput.value.trim()) return;
  applyingCoupon.value = true;
  try {
    const applied = await cart.applyCoupon(couponInput.value);
    couponInput.value = '';
    toast.show(`تم تطبيق كود ${applied.code} (خصم ${prefs.formatPrice(applied.discountAmount)}).`);
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'تعذر تطبيق الكوبون.', 'error');
  } finally {
    applyingCoupon.value = false;
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="cart.drawerOpen" class="fixed inset-0 z-50 flex justify-end">
      <!-- Backdrop -->
      <div
        class="fixed inset-0 bg-[#181615]/40 transition-opacity"
        @click="cart.closeDrawer()"
        aria-hidden="true"
      />

      <!-- Drawer Panel -->
      <aside
        class="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF9F7] border-r border-[rgba(24,22,21,0.1)]"
        aria-label="حقيبة التسوق"
      >
        <div class="flex items-center justify-between border-b border-[rgba(24,22,21,0.09)] px-6 py-4">
          <div class="flex items-center gap-2.5">
            <ShoppingBag class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
            <h2 class="text-lg font-semibold text-[#181615]">{{ prefs.t('cartTitle') }}</h2>
            <span class="font-mono-num text-sm text-[#625D58]">({{ cart.itemCount }})</span>
          </div>
          <button
            type="button"
            @click="cart.closeDrawer()"
            class="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#625D58] hover:bg-[#F3F1ED] hover:text-[#181615]"
            :aria-label="prefs.t('closeBag')"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <!-- Free shipping notice -->
        <div class="border-b border-[rgba(24,22,21,0.07)] bg-[#F3F1ED] px-6 py-3 text-xs text-[#625D58]">
          <template v-if="cart.subtotal === 0">
            {{ prefs.t('freeShipPromo', { amount: prefs.formatPrice(350) }) }}
          </template>
          <template v-else-if="cart.amountToFreeShipping > 0">
            {{ prefs.t('freeShipRemain', { amount: prefs.formatPrice(cart.amountToFreeShipping) }) }}
          </template>
          <template v-else>
            {{ prefs.t('freeShipActive') }}
          </template>
        </div>

        <!-- Items List -->
        <div class="flex-1 overflow-y-auto px-6 py-5">
          <div v-if="cart.items.length === 0" class="flex h-full flex-col items-center justify-center text-center py-12">
            <ShoppingBag class="h-10 w-10 text-[#625D58]/50" aria-hidden="true" />
            <p class="mt-4 text-base font-medium text-[#181615]">{{ prefs.t('cartEmptyTitle') }}</p>
            <p class="mt-1 text-sm text-[#625D58]">{{ prefs.t('cartEmptyBody') }}</p>
            <button
              type="button"
              @click="cart.closeDrawer(); router.push('/shop')"
              class="mt-6 rounded-lg bg-[#181615] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#7A2E3A] transition-colors"
            >
              {{ prefs.t('browseShop') }}
            </button>
          </div>

          <ul v-else class="divide-y divide-[rgba(24,22,21,0.08)]">
            <li v-for="line in cart.items" :key="line.product.id" class="flex gap-4 py-4">
              <div class="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F3F1ED]">
                <img
                  v-if="line.product.imageUrl"
                  :src="line.product.imageUrl"
                  :alt="line.product.name"
                  referrerPolicy="no-referrer"
                  class="h-full w-full object-cover"
                />
                <div v-else class="flex h-full w-full items-center justify-center text-xs text-[#625D58]">
                  أوريليا
                </div>
              </div>

              <div class="flex flex-1 flex-col justify-between">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3 class="text-sm font-semibold text-[#181615]">{{ line.product.name }}</h3>
                    <p class="mt-0.5 text-xs text-[#625D58]">{{ line.product.volume }}</p>
                  </div>
                  <button
                    type="button"
                    @click="cart.removeItem(line.product.id)"
                    class="p-1 text-[#625D58] hover:text-[#7A2E3A]"
                    aria-label="إزالة المنتج"
                  >
                    <Trash2 class="h-4 w-4" />
                  </button>
                </div>

                <div class="mt-3 flex items-center justify-between">
                  <div class="inline-flex items-center rounded-lg border border-[rgba(24,22,21,0.12)] bg-white">
                    <button
                      type="button"
                      @click="cart.updateQuantity(line.product.id, line.quantity - 1)"
                      class="flex h-8 w-8 items-center justify-center text-[#181615] hover:bg-[#F3F1ED]"
                      aria-label="تقليل الكمية"
                    >
                      <Minus class="h-3.5 w-3.5" />
                    </button>
                    <span class="font-mono-num w-8 text-center text-xs font-medium text-[#181615]">
                      {{ line.quantity }}
                    </span>
                    <button
                      type="button"
                      @click="cart.updateQuantity(line.product.id, line.quantity + 1)"
                      class="flex h-8 w-8 items-center justify-center text-[#181615] hover:bg-[#F3F1ED]"
                      aria-label="زيادة الكمية"
                    >
                      <Plus class="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span class="font-mono-num text-sm font-semibold text-[#181615]">
                    {{ prefs.formatPrice(line.product.price * line.quantity) }}
                  </span>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Drawer Footer -->
        <div v-if="cart.items.length > 0" class="border-t border-[rgba(24,22,21,0.09)] bg-white px-6 py-5">
          <!-- Coupon Code Input -->
          <form @submit.prevent="handleApplyCoupon" class="mb-4 flex gap-2">
            <input
              v-model="couponInput"
              type="text"
              :placeholder="prefs.t('couponPlaceholder')"
              class="font-mono-num h-9 flex-1 rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-xs uppercase text-[#181615] placeholder:normal-case focus:border-[#7A2E3A] focus:outline-none"
            />
            <button
              type="submit"
              :disabled="applyingCoupon"
              class="h-9 rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-3.5 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED]"
            >
              {{ prefs.t('apply') }}
            </button>
          </form>

          <div class="space-y-2 text-sm">
            <div class="flex justify-between text-[#625D58]">
              <span>{{ prefs.t('subtotal') }}</span>
              <span class="font-mono-num text-[#181615]">{{ prefs.formatPrice(cart.subtotal) }}</span>
            </div>

            <div v-if="cart.appliedCoupon" class="flex items-center justify-between text-[#7A2E3A]">
              <div class="flex items-center gap-2">
                <span class="font-mono-num text-xs font-semibold">{{ cart.appliedCoupon.code }}</span>
                <button
                  type="button"
                  @click="cart.removeCoupon()"
                  class="text-xs underline text-[#625D58] hover:text-[#181615]"
                >
                  {{ prefs.t('remove') }}
                </button>
              </div>
              <span class="font-mono-num font-semibold">- {{ prefs.formatPrice(cart.discountAmount) }}</span>
            </div>

            <div class="flex justify-between text-[#625D58]">
              <span>{{ prefs.t('shipping') }}</span>
              <span class="font-mono-num text-[#181615]">
                {{ cart.shippingFee === 0 ? prefs.t('free') : prefs.formatPrice(cart.shippingFee) }}
              </span>
            </div>
            <div class="flex justify-between border-t border-[rgba(24,22,21,0.08)] pt-2 text-base font-semibold text-[#181615]">
              <span>{{ prefs.t('total') }}</span>
              <span class="font-mono-num">{{ prefs.formatPrice(cart.total) }}</span>
            </div>
          </div>

          <button
            type="button"
            @click="proceedToCheckout"
            class="mt-4 w-full rounded-lg bg-[#7A2E3A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#61232D]"
          >
            {{ prefs.t('checkoutNow') }}
          </button>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
