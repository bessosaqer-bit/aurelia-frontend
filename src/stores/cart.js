import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, getApiErrorMessage } from '@/src/services/api.js';

const STORAGE_KEY = 'aurelia_bag_v1';

function loadSavedBag() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const useCartStore = defineStore('cart', () => {
  const items = ref(loadSavedBag());
  const drawerOpen = ref(false);
  const appliedCoupon = ref(null);
  const pendingCouponCode = ref('');

  const itemCount = computed(() => items.value.reduce((sum, line) => sum + line.quantity, 0));
  const subtotal = computed(() => items.value.reduce((sum, line) => sum + line.product.price * line.quantity, 0));
  const discountAmount = computed(() => appliedCoupon.value?.discountAmount ?? 0);
  const freeShippingThreshold = 350;
  const shippingFee = computed(() => (subtotal.value === 0 || subtotal.value >= freeShippingThreshold ? 0 : 25));
  const total = computed(() => Math.max(0, subtotal.value - discountAmount.value) + shippingFee.value);
  const amountToFreeShipping = computed(() => Math.max(0, freeShippingThreshold - subtotal.value));

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function revalidateAppliedCoupon() {
    if (!appliedCoupon.value) return;
    if (items.value.length === 0) {
      appliedCoupon.value = null;
      return;
    }
    try {
      await applyCoupon(appliedCoupon.value.code);
    } catch {
      appliedCoupon.value = null;
    }
  }

  async function applyCoupon(rawCode) {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      throw new Error('يرجى إدخال كود الخصم.');
    }
    if (items.value.length === 0) {
      pendingCouponCode.value = code;
      throw new Error('تم حفظ الكوبون؛ أضيفي منتجات إلى الحقيبة أولاً لتطبيق الخصم.');
    }
    try {
      const { data } = await api.post('/coupons/validate', {
        code,
        items: items.value.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
      });
      const next = {
        code: data.coupon.code,
        title: data.coupon.title,
        discountAmount: data.discountAmount,
      };
      appliedCoupon.value = next;
      pendingCouponCode.value = '';
      return next;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  function removeCoupon() {
    appliedCoupon.value = null;
    pendingCouponCode.value = '';
  }

  function addItem(product, quantity = 1) {
    if (product.stock <= 0) return;
    const existing = items.value.find((line) => line.product.id === product.id);
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + quantity);
    } else {
      items.value.push({ product, quantity: Math.min(product.stock, quantity) });
    }
    persist();
    if (appliedCoupon.value) {
      void revalidateAppliedCoupon();
    } else if (pendingCouponCode.value) {
      const pending = pendingCouponCode.value;
      void applyCoupon(pending).catch(() => {
        // Keep pending code until eligible
      });
    }
  }

  function updateQuantity(productId, quantity) {
    const idx = items.value.findIndex((line) => line.product.id === productId);
    if (idx === -1) return;
    if (quantity <= 0) {
      items.value.splice(idx, 1);
    } else {
      const maxStock = items.value[idx].product.stock;
      items.value[idx].quantity = Math.min(maxStock, quantity);
    }
    persist();
    void revalidateAppliedCoupon();
  }

  function removeItem(productId) {
    items.value = items.value.filter((line) => line.product.id !== productId);
    persist();
    void revalidateAppliedCoupon();
  }

  function clear() {
    items.value = [];
    appliedCoupon.value = null;
    pendingCouponCode.value = '';
    persist();
  }

  function openDrawer() {
    drawerOpen.value = true;
  }

  function closeDrawer() {
    drawerOpen.value = false;
  }

  return {
    items,
    drawerOpen,
    appliedCoupon,
    pendingCouponCode,
    itemCount,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    freeShippingThreshold,
    amountToFreeShipping,
    applyCoupon,
    removeCoupon,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    openDrawer,
    closeDrawer,
  };
});
