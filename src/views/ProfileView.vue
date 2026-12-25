<script setup>
import { Heart, LogOut, Package, ShieldCheck, User } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useAuthStore } from '@/src/stores/auth.js';
import { useCartStore } from '@/src/stores/cart.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();
const prefs = usePreferencesStore();
const productsStore = useProductsStore();
const notifications = useNotificationsStore();
const toast = useToastStore();

const name = ref('');
const phone = ref('');
const city = ref('');
const address = ref('');
const skinType = ref('مختلطة');

const currentPassword = ref('');
const newPassword = ref('');
const savingProfile = ref(false);
const savingPassword = ref(false);
const orders = ref([]);
const ordersLoading = ref(true);

const statusLabels = {
  pending: 'قيد المراجعة',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

const orderSteps = [
  { key: 'pending', label: 'قيد المراجعة' },
  { key: 'processing', label: 'قيد التجهيز' },
  { key: 'shipped', label: 'تم الشحن' },
  { key: 'delivered', label: 'تم التوصيل' },
];

function getStepIndex(status) {
  return orderSteps.findIndex((s) => s.key === status);
}

const wishlistedProducts = computed(() => {
  const ids = auth.user?.wishlist || [];
  return productsStore.products.filter((p) => ids.includes(p.id));
});

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

onMounted(async () => {
  if (auth.user) {
    name.value = auth.user.name;
    phone.value = auth.user.phone || '';
    city.value = auth.user.city || 'الرياض';
    address.value = auth.user.address || '';
    skinType.value = auth.user.skinType || 'مختلطة';
  }
  if (productsStore.products.length === 0) {
    productsStore.fetchProducts();
  }
  try {
    const { data } = await api.get('/orders/mine');
    orders.value = data.orders;
  } catch {
    orders.value = [];
  } finally {
    ordersLoading.value = false;
  }
});

async function saveProfile() {
  savingProfile.value = true;
  try {
    await auth.updateProfile({
      name: name.value,
      phone: phone.value,
      city: city.value,
      address: address.value,
      skinType: skinType.value,
    });
    toast.show('تم حفظ بيانات الحساب الشخصي بنجاح.');
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    savingProfile.value = false;
  }
}

async function savePassword() {
  savingPassword.value = true;
  try {
    await auth.updatePassword(currentPassword.value, newPassword.value);
    currentPassword.value = '';
    newPassword.value = '';
    await notifications.fetchNotifications();
    toast.show('تم تحديث كلمة المرور بنجاح.');
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    savingPassword.value = false;
  }
}

async function removeWishlist(product) {
  try {
    await auth.toggleWishlist(product.id);
    toast.show(`تمت إزالة "${product.name}" من المفضلة.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

function addWishlistToBag(product) {
  cart.addItem(product, 1);
  toast.show(`تمت إضافة "${product.name}" إلى الحقيبة.`);
}

function handleLogout() {
  auth.logout();
  notifications.reset();
  toast.show('تم تسجيل الخروج.');
  router.push('/');
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <!-- Top Account Header -->
    <div class="flex flex-col justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6 sm:flex-row sm:items-center">
      <div>
        <div class="flex items-center gap-2 text-xs text-[#625D58]">
          <span>الحساب الشخصي</span>
          <span aria-hidden="true">·</span>
          <span class="font-semibold text-[#7A2E3A]">{{ auth.roleLabel }}</span>
        </div>
        <h1 class="mt-1 text-3xl font-bold text-[#181615]">مرحباً، {{ auth.user?.name }}</h1>
        <p class="mt-1 text-sm text-[#625D58]">{{ auth.user?.email }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <RouterLink
          v-if="auth.isManager"
          to="/manager"
          class="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-4 py-2 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED]"
        >
          <ShieldCheck class="h-4 w-4 text-[#7A2E3A]" aria-hidden="true" />
          <span>لوحة المدير</span>
        </RouterLink>
        <RouterLink
          v-if="auth.isAdmin"
          to="/admin"
          class="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-4 py-2 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED]"
        >
          <ShieldCheck class="h-4 w-4 text-[#7A2E3A]" aria-hidden="true" />
          <span>لوحة الأدمن</span>
        </RouterLink>
        <button
          type="button"
          @click="handleLogout"
          class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
        >
          <LogOut class="h-4 w-4" aria-hidden="true" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>

    <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Personal Info & Password Forms -->
      <div class="space-y-6 lg:col-span-5">
        <form
          @submit.prevent="saveProfile"
          class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6"
        >
          <div class="flex items-center gap-2 text-base font-bold text-[#181615]">
            <User class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
            <h2>البيانات الشخصية وتفضيلات البشرة</h2>
          </div>

          <div class="mt-5 space-y-4">
            <div>
              <label class="block text-xs font-semibold text-[#181615]">الاسم الكامل</label>
              <input
                v-model="name"
                type="text"
                required
                class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الجوال</label>
                <input
                  v-model="phone"
                  type="tel"
                  class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">المدينة</label>
                <input
                  v-model="city"
                  type="text"
                  class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">عنوان التوصيل الافتراضي</label>
              <input
                v-model="address"
                type="text"
                class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">نوع البشرة</label>
              <select
                v-model="skinType"
                class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              >
                <option value="عادية">عادية</option>
                <option value="جافة">جافة</option>
                <option value="دهنية">دهنية</option>
                <option value="مختلطة">مختلطة</option>
                <option value="حساسة">حساسة</option>
              </select>
            </div>

            <button
              type="submit"
              :disabled="savingProfile"
              class="w-full min-h-[42px] rounded-lg bg-[#7A2E3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#61232D] disabled:opacity-60"
            >
              {{ savingProfile ? 'جاري الحفظ...' : 'حفظ البيانات' }}
            </button>
          </div>
        </form>

        <!-- Change Password -->
        <form
          @submit.prevent="savePassword"
          class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6"
        >
          <h2 class="text-base font-bold text-[#181615]">تغيير كلمة المرور</h2>
          <div class="mt-4 space-y-3">
            <div>
              <label class="block text-xs font-semibold text-[#181615]">كلمة المرور الحالية</label>
              <input
                v-model="currentPassword"
                type="password"
                required
                class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#181615]">كلمة المرور الجديدة</label>
              <input
                v-model="newPassword"
                type="password"
                minlength="8"
                required
                class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              :disabled="savingPassword"
              class="w-full min-h-[40px] rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-4 py-2 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED]"
            >
              {{ savingPassword ? 'جاري التحديث...' : 'تحديث كلمة المرور' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Orders History & Wishlist -->
      <div class="space-y-6 lg:col-span-7">
        <!-- Orders -->
        <section class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6">
          <div class="flex items-center justify-between border-b border-[rgba(24,22,21,0.08)] pb-4">
            <div class="flex items-center gap-2">
              <Package class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
              <h2 class="text-lg font-bold text-[#181615]">سجل طلباتي وتتبع الشحن</h2>
            </div>
            <span class="font-mono-num text-xs text-[#625D58]">{{ orders.length }} طلب</span>
          </div>

          <div v-if="ordersLoading" class="mt-6 space-y-3">
            <div v-for="n in 3" :key="n" class="h-24 animate-pulse rounded-xl bg-[#F3F1ED]" />
          </div>

          <div v-else-if="orders.length === 0" class="py-12 text-center">
            <p class="text-sm font-semibold text-[#181615]">لا توجد طلبات سابقة بعد</p>
            <p class="mt-1 text-xs text-[#625D58]">عند إتمام أول طلب لك سيظهر هنا مع مراحل التجهيز والشحن.</p>
            <RouterLink
              to="/shop"
              class="mt-5 inline-block rounded-lg bg-[#181615] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
            >
              استكشاف المنتجات
            </RouterLink>
          </div>

          <div v-else class="mt-4 divide-y divide-[rgba(24,22,21,0.08)]">
            <article v-for="order in orders" :key="order.id" class="py-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 text-xs text-[#625D58]">
                  <span class="font-mono-num font-bold text-[#181615]">#{{ order.orderNumber }}</span>
                  <span aria-hidden="true">·</span>
                  <span>{{ formatDate(order.createdAt) }}</span>
                </div>
                <span class="text-xs font-semibold text-[#7A2E3A]">
                  الحالة: {{ statusLabels[order.status] }}
                </span>
              </div>

              <!-- 4-Step Visual Order Progress -->
              <div v-if="order.status !== 'cancelled'" class="mt-4 grid grid-cols-4 gap-2">
                <div
                  v-for="(step, idx) in orderSteps"
                  :key="step.key"
                  class="border-t-2 pt-2 text-xs"
                  :class="
                    idx <= getStepIndex(order.status)
                      ? 'border-[#7A2E3A] font-semibold text-[#181615]'
                      : 'border-[rgba(24,22,21,0.12)] text-[#625D58]'
                  "
                >
                  {{ step.label }}
                </div>
              </div>

              <ul class="mt-4 space-y-1 text-sm text-[#625D58]">
                <li v-for="item in order.items" :key="item.productId" class="flex justify-between">
                  <span>{{ item.name }} × {{ item.quantity }}</span>
                  <span class="font-mono-num text-[#181615]">{{ prefs.formatPrice(item.price * item.quantity) }}</span>
                </li>
              </ul>

              <div class="mt-3 flex flex-wrap justify-between gap-2 border-t border-[rgba(24,22,21,0.06)] pt-2.5 text-sm font-semibold text-[#181615]">
                <span>
                  الإجمالي ({{ order.city }}<template v-if="order.paymentDetails"> · {{ order.paymentDetails }}</template>)
                </span>
                <span class="font-mono-num">{{ prefs.formatPrice(order.total) }}</span>
              </div>
            </article>
          </div>
        </section>

        <!-- Saved Wishlist -->
        <section class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6">
          <div class="flex items-center justify-between border-b border-[rgba(24,22,21,0.08)] pb-4">
            <div class="flex items-center gap-2">
              <Heart class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
              <h2 class="text-lg font-bold text-[#181615]">قائمة المفضلة</h2>
            </div>
            <span class="font-mono-num text-xs text-[#625D58]">{{ wishlistedProducts.length }} منتج</span>
          </div>

          <div v-if="wishlistedProducts.length === 0" class="py-10 text-center text-sm text-[#625D58]">
            لم تحفظي أي مستحضرات في المفضلة بعد. اضغطي على أيقونة القلب بجانب أي منتج لحفظه هنا.
          </div>

          <ul v-else class="mt-4 divide-y divide-[rgba(24,22,21,0.08)]">
            <li
              v-for="prod in wishlistedProducts"
              :key="prod.id"
              class="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <RouterLink :to="`/product/${prod.id}`" class="text-sm font-semibold text-[#181615] hover:text-[#7A2E3A]">
                  {{ prod.name }}
                </RouterLink>
                <p class="mt-0.5 text-xs text-[#625D58]">
                  {{ prod.category }} · <span class="font-mono-num">{{ prefs.formatPrice(prod.price) }}</span>
                </p>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  :disabled="prod.stock <= 0"
                  @click="addWishlistToBag(prod)"
                  class="rounded-lg bg-[#181615] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A] disabled:opacity-40"
                >
                  أضف للحقيبة
                </button>
                <button
                  type="button"
                  @click="removeWishlist(prod)"
                  class="text-xs font-medium text-[#625D58] hover:text-[#7A2E3A]"
                >
                  إزالة
                </button>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
