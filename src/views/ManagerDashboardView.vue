<script setup>
import { Plus, Trash2 } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const prefs = usePreferencesStore();
const productsStore = useProductsStore();
const notificationsStore = useNotificationsStore();
const toast = useToastStore();

const activeTab = ref('orders');
const orders = ref([]);
const ordersLoading = ref(true);

const coupons = ref([]);
const promotions = ref([]);

// Product Modal
const showProductModal = ref(false);
const editingId = ref(null);
const formName = ref('');
const formSubtitle = ref('');
const formCategory = ref('السيروم');
const formPrice = ref(180);
const formStock = ref(15);
const formVolume = ref('30 مل');
const formBadge = ref('جديد');
const formDescription = ref('');
const formImageUrl = ref('');
const savingProduct = ref(false);

const studioImageOptions = [
  { label: 'تلقائي حسب الصنف', value: '' },
  { label: 'أوريليا — تشكيلة الاستوديو', value: '/src/assets/images/hero_cosmetics_atelier_1797450125862.jpg' },
  { label: 'سيروم العنبر الذهبي', value: '/src/assets/images/product_amber_serum_1797450126388.jpg' },
  { label: 'كريم الحاجز المخملي', value: '/src/assets/images/product_velvet_cream_1797450126546.jpg' },
  { label: 'إكسير الورد الدمشقي', value: '/src/assets/images/product_rose_elixir_1797450126768.jpg' },
  { label: 'أحمر شفاه روزوود', value: '/src/assets/images/product_matte_lipstick_1797450128044.jpg' },
  { label: 'رذاذ النيرولي المنعش', value: '/src/assets/images/product_neroli_mist_1797450128728.jpg' },
];

// New Coupon Form
const cpnCode = ref('');
const cpnTitle = ref('');
const cpnType = ref('percent');
const cpnValue = ref(15);
const cpnMinOrder = ref(100);
const cpnCategory = ref('الكل');
const cpnExpires = ref('2026-12-31');
const savingCoupon = ref(false);

// New Promotion Ad Form
const promoHeadline = ref('');
const promoKicker = ref('عرض خاص');
const promoDiscountLabel = ref('خصم 20%');
const promoCouponCode = ref('');
const promoCategory = ref('الكل');
const promoDesc = ref('');
const savingPromo = ref(false);

const statusOptions = [
  { value: 'pending', label: 'قيد المراجعة' },
  { value: 'processing', label: 'قيد التجهيز' },
  { value: 'shipped', label: 'تم الشحن' },
  { value: 'delivered', label: 'تم التوصيل' },
  { value: 'cancelled', label: 'ملغي' },
];

const totalRevenue = computed(() =>
  orders.value.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0)
);
const pendingOrdersCount = computed(() =>
  orders.value.filter((o) => o.status === 'pending' || o.status === 'processing').length
);
const lowStockCount = computed(() => productsStore.products.filter((p) => p.stock <= 5).length);

async function fetchOrders() {
  ordersLoading.value = true;
  try {
    const { data } = await api.get('/orders');
    orders.value = data.orders;
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    ordersLoading.value = false;
  }
}

async function fetchManageOffers() {
  try {
    const { data } = await api.get('/manage/offers');
    promotions.value = data.promotions;
    coupons.value = data.coupons;
  } catch {
    // Ignore
  }
}

onMounted(async () => {
  await Promise.all([fetchOrders(), productsStore.fetchProducts(), fetchManageOffers()]);
});

async function updateOrderStatus(order, nextStatus) {
  try {
    const { data } = await api.patch(`/orders/${order.id}/status`, { status: nextStatus });
    const idx = orders.value.findIndex((o) => o.id === order.id);
    if (idx !== -1) {
      orders.value[idx] = data.order;
    }
    await notificationsStore.fetchNotifications();
    toast.show(`تم تحديث حالة الطلب #${order.orderNumber} وإرسال إشعار للعميل.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

function openCreateProduct() {
  editingId.value = null;
  formName.value = '';
  formSubtitle.value = '';
  formCategory.value = 'السيروم';
  formPrice.value = 195;
  formStock.value = 20;
  formVolume.value = '30 مل';
  formBadge.value = 'إصدار جديد';
  formDescription.value = '';
  formImageUrl.value = '';
  showProductModal.value = true;
}

function openEditProduct(product) {
  editingId.value = product.id;
  formName.value = product.name;
  formSubtitle.value = product.subtitle;
  formCategory.value = product.category;
  formPrice.value = product.price;
  formStock.value = product.stock;
  formVolume.value = product.volume;
  formBadge.value = product.badge;
  formDescription.value = product.description;
  formImageUrl.value = product.imageUrl || '';
  showProductModal.value = true;
}

async function saveProduct() {
  savingProduct.value = true;
  try {
    const payload = {
      name: formName.value,
      subtitle: formSubtitle.value,
      category: formCategory.value,
      price: Number(formPrice.value),
      stock: Number(formStock.value),
      volume: formVolume.value,
      badge: formBadge.value,
      description: formDescription.value,
      imageUrl: formImageUrl.value,
    };
    if (editingId.value) {
      await productsStore.updateProduct(editingId.value, payload);
      toast.show('تم تحديث بيانات المنتج بنجاح.');
    } else {
      await productsStore.createProduct(payload);
      toast.show('تمت إضافة المنتج الجديد ونشر إشعار للعملاء.');
    }
    showProductModal.value = false;
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    savingProduct.value = false;
  }
}

async function removeProduct(product) {
  try {
    await productsStore.deleteProduct(product.id);
    toast.show(`تم حذف "${product.name}".`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

async function createCoupon() {
  savingCoupon.value = true;
  try {
    const { data } = await api.post('/coupons', {
      code: cpnCode.value,
      title: cpnTitle.value,
      discountType: cpnType.value,
      discountValue: Number(cpnValue.value),
      minOrder: Number(cpnMinOrder.value),
      category: cpnCategory.value,
      expiresAt: cpnExpires.value,
    });
    coupons.value.unshift(data.coupon);
    cpnCode.value = '';
    cpnTitle.value = '';
    await notificationsStore.fetchNotifications();
    toast.show(`تم إنشاء كوبون الخصم ${data.coupon.code} وإشعار العملاء.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    savingCoupon.value = false;
  }
}

async function toggleCoupon(coupon) {
  try {
    const { data } = await api.patch(`/coupons/${coupon.id}`, { active: !coupon.active });
    const idx = coupons.value.findIndex((c) => c.id === coupon.id);
    if (idx !== -1) coupons.value[idx] = data.coupon;
    toast.show(data.coupon.active ? `تم تفعيل الكوبون ${coupon.code}.` : `تم إيقاف الكوبون ${coupon.code}.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

async function deleteCoupon(coupon) {
  try {
    await api.delete(`/coupons/${coupon.id}`);
    coupons.value = coupons.value.filter((c) => c.id !== coupon.id);
    toast.show(`تم حذف الكوبون ${coupon.code}.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

async function createPromotion() {
  savingPromo.value = true;
  try {
    const { data } = await api.post('/offers', {
      headline: promoHeadline.value,
      kicker: promoKicker.value,
      discountLabel: promoDiscountLabel.value,
      couponCode: promoCouponCode.value,
      targetCategory: promoCategory.value,
      description: promoDesc.value,
    });
    promotions.value.unshift(data.promotion);
    promoHeadline.value = '';
    promoDesc.value = '';
    promoCouponCode.value = '';
    await notificationsStore.fetchNotifications();
    toast.show('تم نشر الإعلان الجديد في صفحة العروض.');
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    savingPromo.value = false;
  }
}

async function deletePromotion(promo) {
  try {
    await api.delete(`/offers/${promo.id}`);
    promotions.value = promotions.value.filter((p) => p.id !== promo.id);
    toast.show('تم حذف الإعلان.');
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <div class="flex flex-col justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-semibold text-[#7A2E3A]">مساحة عمل المدير</p>
        <h1 class="mt-1 text-3xl font-bold text-[#181615]">إدارة الطلبات والمخزون والعروض</h1>
        <p class="mt-1 text-sm text-[#625D58]">
          متابعة مبيعات المتجر، تحديث حالات الشحن، إدارة المنتجات، وإنشاء الإعلانات وكوبونات الخصم.
        </p>
      </div>
      <RouterLink
        to="/dashboard"
        class="inline-flex min-h-[40px] items-center rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A] whitespace-nowrap shrink-0"
      >
        لوحة التحكم العامة
      </RouterLink>
    </div>

    <!-- 4-Column KPI Strip -->
    <section class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
        <p class="text-xs text-[#625D58]">إجمالي المبيعات</p>
        <p class="font-mono-num mt-2 text-2xl font-bold text-[#181615]">{{ prefs.formatPrice(totalRevenue) }}</p>
      </div>
      <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
        <p class="text-xs text-[#625D58]">إجمالي الطلبات</p>
        <p class="font-mono-num mt-2 text-2xl font-bold text-[#181615]">{{ orders.length }}</p>
      </div>
      <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
        <p class="text-xs text-[#625D58]">طلبات قيد التنفيذ</p>
        <p class="font-mono-num mt-2 text-2xl font-bold text-[#7A2E3A]">{{ pendingOrdersCount }}</p>
      </div>
      <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
        <p class="text-xs text-[#625D58]">منتجات منخفضة المخزون</p>
        <p class="font-mono-num mt-2 text-2xl font-bold text-[#181615]">{{ lowStockCount }}</p>
      </div>
    </section>

    <!-- Tab Bar -->
    <div class="mt-8 flex flex-wrap items-center justify-between gap-4">
      <div class="inline-flex flex-wrap gap-1 rounded-xl bg-[#F3F1ED] p-1">
        <button
          type="button"
          @click="activeTab = 'orders'"
          class="min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors"
          :class="activeTab === 'orders' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          الطلبات ({{ orders.length }})
        </button>
        <button
          type="button"
          @click="activeTab = 'products'"
          class="min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors"
          :class="activeTab === 'products' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          المنتجات والمخزون ({{ productsStore.products.length }})
        </button>
        <button
          type="button"
          @click="activeTab = 'offers'"
          class="min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors"
          :class="activeTab === 'offers' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          العروض والكوبونات ({{ coupons.length }})
        </button>
      </div>

      <button
        v-if="activeTab === 'products'"
        type="button"
        @click="openCreateProduct"
        class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61232D]"
      >
        <Plus class="h-4 w-4" aria-hidden="true" />
        <span>إضافة منتج جديد</span>
      </button>
    </div>

    <!-- Orders Table -->
    <section
      v-if="activeTab === 'orders'"
      class="mt-6 overflow-x-auto rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white"
    >
      <div v-if="ordersLoading" class="p-8 text-sm text-[#625D58]">جاري تحميل الطلبات...</div>
      <div v-else-if="orders.length === 0" class="p-10 text-center text-sm text-[#625D58]">
        لا توجد طلبات مسجلة حتى الآن.
      </div>
      <table v-else class="w-full text-right text-sm">
        <thead class="border-b border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] text-xs font-semibold text-[#625D58]">
          <tr>
            <th class="px-5 py-3.5">رقم الطلب</th>
            <th class="px-5 py-3.5">العميل</th>
            <th class="px-5 py-3.5">المدينة</th>
            <th class="px-5 py-3.5">الإجمالي</th>
            <th class="px-5 py-3.5">تحديث الحالة</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[rgba(24,22,21,0.07)]">
          <tr v-for="order in orders" :key="order.id">
            <td class="font-mono-num px-5 py-4 font-semibold text-[#181615]">#{{ order.orderNumber }}</td>
            <td class="px-5 py-4">
              <p class="font-medium text-[#181615]">
                {{ order.customerName }}
                <span v-if="order.userId === 'guest'" class="text-xs font-normal text-[#625D58]">· زائر</span>
              </p>
              <p class="text-xs text-[#625D58]">{{ order.phone }}</p>
            </td>
            <td class="px-5 py-4 text-[#625D58]">
              <p>{{ order.city }}</p>
              <p v-if="order.paymentDetails" class="text-xs text-[#625D58]">{{ order.paymentDetails }}</p>
            </td>
            <td class="font-mono-num px-5 py-4 font-semibold text-[#181615]">
              {{ prefs.formatPrice(order.total) }}
              <span v-if="order.couponCode" class="block text-xs font-normal text-[#7A2E3A]">
                كوبون: {{ order.couponCode }}
              </span>
            </td>
            <td class="px-5 py-4">
              <select
                :value="order.status"
                @change="updateOrderStatus(order, $event.target.value)"
                aria-label="تحديث حالة الطلب"
                class="h-9 rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-3 text-xs font-semibold text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
              >
                <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- Products Table -->
    <section
      v-else-if="activeTab === 'products'"
      class="mt-6 overflow-x-auto rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white"
    >
      <table class="w-full text-right text-sm">
        <thead class="border-b border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] text-xs font-semibold text-[#625D58]">
          <tr>
            <th class="px-5 py-3.5">المنتج</th>
            <th class="px-5 py-3.5">الفئة</th>
            <th class="px-5 py-3.5">السعر</th>
            <th class="px-5 py-3.5">المخزون</th>
            <th class="px-5 py-3.5">إجراءات</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[rgba(24,22,21,0.07)]">
          <tr v-for="product in productsStore.products" :key="product.id">
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <img
                  v-if="product.imageUrl"
                  :src="product.imageUrl"
                  :alt="product.name"
                  referrerPolicy="no-referrer"
                  class="h-10 w-10 shrink-0 rounded-lg border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] object-cover"
                />
                <div>
                  <p class="font-semibold text-[#181615]">{{ product.name }}</p>
                  <p class="font-mono-num text-xs text-[#625D58]">{{ product.sku }} · {{ product.volume }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-4 text-[#625D58]">{{ product.category }}</td>
            <td class="font-mono-num px-5 py-4 font-semibold text-[#181615]">{{ prefs.formatPrice(product.price) }}</td>
            <td class="font-mono-num px-5 py-4" :class="product.stock <= 5 ? 'font-bold text-[#7A2E3A]' : 'text-[#181615]'">
              {{ product.stock }}
            </td>
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  @click="openEditProduct(product)"
                  class="text-xs font-semibold text-[#181615] hover:text-[#7A2E3A]"
                >
                  تعديل
                </button>
                <button
                  type="button"
                  @click="removeProduct(product)"
                  class="text-[#625D58] hover:text-[#7A2E3A]"
                  aria-label="حذف المنتج"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- Offers & Coupons Management -->
    <section v-else class="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Create Coupon & Create Promo Forms -->
      <div class="space-y-6 lg:col-span-5">
        <form
          @submit.prevent="createCoupon"
          class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6"
        >
          <h2 class="text-base font-bold text-[#181615]">إنشاء كوبون خصم جديد</h2>
          <div class="mt-4 space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">كود الكوبون</label>
                <input
                  v-model="cpnCode"
                  type="text"
                  required
                  placeholder="SPRING25"
                  class="font-mono-num mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm uppercase focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">نوع الخصم</label>
                <select
                  v-model="cpnType"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                >
                  <option value="percent">نسبة مئوية (%)</option>
                  <option value="fixed">مبلغ ثابت (₪)</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">وصف العرض</label>
              <input
                v-model="cpnTitle"
                type="text"
                required
                placeholder="خصم 25% على مستحضرات العناية"
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div class="grid grid-cols-3 gap-2.5">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">القيمة</label>
                <input
                  v-model.number="cpnValue"
                  type="number"
                  min="1"
                  required
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الحد الأدنى</label>
                <input
                  v-model.number="cpnMinOrder"
                  type="number"
                  min="0"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الفئة</label>
                <select
                  v-model="cpnCategory"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-2 text-xs focus:border-[#7A2E3A] focus:outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="مكياج الوجه">مكياج الوجه</option>
                  <option value="مكياج العيون">مكياج العيون</option>
                  <option value="الشفاه">الشفاه</option>
                  <option value="السيروم">السيروم</option>
                  <option value="المرطبات">المرطبات</option>
                  <option value="العناية بالعين">العناية بالعين</option>
                  <option value="التنظيف والماسكات">التنظيف والماسكات</option>
                  <option value="الحماية من الشمس">الحماية من الشمس</option>
                  <option value="العطور والانتعاش">العطور والانتعاش</option>
                  <option value="العناية بالشعر والأظافر">العناية بالشعر والأظافر</option>
                  <option value="أدوات التجميل">أدوات التجميل</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              :disabled="savingCoupon"
              class="w-full min-h-[40px] rounded-lg bg-[#7A2E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61232D]"
            >
              {{ savingCoupon ? 'جاري الإنشاء...' : 'إضافة الكوبون' }}
            </button>
          </div>
        </form>

        <form
          @submit.prevent="createPromotion"
          class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6"
        >
          <h2 class="text-base font-bold text-[#181615]">نشر إعلان عرض جديد</h2>
          <div class="mt-4 space-y-3">
            <div>
              <label class="block text-xs font-semibold text-[#181615]">عنوان الإعلان</label>
              <input
                v-model="promoHeadline"
                type="text"
                required
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الخصم المعروض</label>
                <input
                  v-model="promoDiscountLabel"
                  type="text"
                  required
                  placeholder="خصم 20%"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الكوبون المرتبط</label>
                <input
                  v-model="promoCouponCode"
                  type="text"
                  placeholder="GLOW20"
                  class="font-mono-num mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm uppercase focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#181615]">تفاصيل العرض</label>
              <textarea
                v-model="promoDesc"
                rows="2"
                required
                class="mt-1 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] p-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              :disabled="savingPromo"
              class="w-full min-h-[40px] rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
            >
              {{ savingPromo ? 'جاري النشر...' : 'نشر الإعلان' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Existing Coupons & Ads List -->
      <div class="space-y-6 lg:col-span-7">
        <div class="overflow-x-auto rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white">
          <div class="border-b border-[rgba(24,22,21,0.08)] px-5 py-4">
            <h2 class="text-base font-bold text-[#181615]">الكوبونات الحالية</h2>
          </div>
          <table class="w-full text-right text-sm">
            <thead class="bg-[#F3F1ED] text-xs font-semibold text-[#625D58]">
              <tr>
                <th class="px-4 py-3">الكود</th>
                <th class="px-4 py-3">الخصم</th>
                <th class="px-4 py-3">الاستخدام</th>
                <th class="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[rgba(24,22,21,0.07)]">
              <tr v-for="c in coupons" :key="c.id">
                <td class="px-4 py-3.5">
                  <span class="font-mono-num font-bold text-[#7A2E3A]">{{ c.code }}</span>
                  <p class="text-xs text-[#625D58]">{{ c.category }}</p>
                </td>
                <td class="font-mono-num px-4 py-3.5 text-xs font-semibold text-[#181615]">
                  {{ c.discountType === 'percent' ? `${c.discountValue}%` : prefs.formatPrice(c.discountValue) }}
                </td>
                <td class="font-mono-num px-4 py-3.5 text-xs text-[#625D58]">{{ c.usageCount }}</td>
                <td class="px-4 py-3.5">
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      @click="toggleCoupon(c)"
                      class="text-xs font-semibold underline"
                      :class="c.active ? 'text-[#181615]' : 'text-[#7A2E3A]'"
                    >
                      {{ c.active ? 'مفعل (إيقاف)' : 'معطل (تفعيل)' }}
                    </button>
                    <button
                      type="button"
                      @click="deleteCoupon(c)"
                      class="text-[#625D58] hover:text-[#7A2E3A]"
                      aria-label="حذف الكوبون"
                    >
                      <Trash2 class="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
          <h2 class="text-base font-bold text-[#181615]">الإعلانات المنشورة ({{ promotions.length }})</h2>
          <ul class="mt-3 divide-y divide-[rgba(24,22,21,0.07)]">
            <li v-for="p in promotions" :key="p.id" class="flex items-center justify-between gap-4 py-3 text-sm">
              <div>
                <p class="font-semibold text-[#181615]">{{ p.headline }}</p>
                <p class="text-xs text-[#625D58]">{{ p.discountLabel }} · كود: {{ p.couponCode || 'بدون كود' }}</p>
              </div>
              <button
                type="button"
                @click="deletePromotion(p)"
                class="text-[#625D58] hover:text-[#7A2E3A]"
                aria-label="حذف الإعلان"
              >
                <Trash2 class="h-4 w-4" />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Create / Edit Product Modal -->
    <Teleport to="body">
      <div v-if="showProductModal" class="fixed inset-0 z-50 flex items-center justify-center bg-[#181615]/45 p-4">
        <form
          @submit.prevent="saveProduct"
          class="w-full max-w-lg rounded-2xl border border-[rgba(24,22,21,0.12)] bg-white p-6 sm:p-7"
        >
          <h2 class="text-lg font-bold text-[#181615]">
            {{ editingId ? 'تعديل بيانات المستحضر' : 'إضافة مستحضر جديد' }}
          </h2>

          <div class="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-[#181615]">اسم المستحضر</label>
              <input
                v-model="formName"
                type="text"
                required
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">الاسم اللاتيني المختصر</label>
              <input
                v-model="formSubtitle"
                type="text"
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">الفئة</label>
              <select
                v-model="formCategory"
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              >
                <option value="مكياج الوجه">مكياج الوجه</option>
                <option value="مكياج العيون">مكياج العيون</option>
                <option value="الشفاه">الشفاه</option>
                <option value="السيروم">السيروم</option>
                <option value="المرطبات">المرطبات</option>
                <option value="العناية بالعين">العناية بالعين</option>
                <option value="التنظيف والماسكات">التنظيف والماسكات</option>
                <option value="الحماية من الشمس">الحماية من الشمس</option>
                <option value="العطور والانتعاش">العطور والانتعاش</option>
                <option value="العناية بالشعر والأظافر">العناية بالشعر والأظافر</option>
                <option value="أدوات التجميل">أدوات التجميل</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">السعر الأساسي (₪)</label>
              <input
                v-model.number="formPrice"
                type="number"
                min="1"
                required
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">الكمية في المخزون</label>
              <input
                v-model.number="formStock"
                type="number"
                min="0"
                required
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">الحجم / الوزن</label>
              <input
                v-model="formVolume"
                type="text"
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">وسم مختصر</label>
              <input
                v-model="formBadge"
                type="text"
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-[#181615]">صورة المستحضر (استوديو أوريليا)</label>
              <div class="mt-1 flex items-center gap-3">
                <img
                  :src="formImageUrl || '/src/assets/images/hero_cosmetics_atelier_1797450125862.jpg'"
                  alt="معاينة صورة المستحضر"
                  referrerPolicy="no-referrer"
                  class="h-10 w-10 shrink-0 rounded-lg border border-[rgba(24,22,21,0.12)] bg-[#F3F1ED] object-cover"
                />
                <select
                  v-model="formImageUrl"
                  class="h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                >
                  <option v-for="opt in studioImageOptions" :key="opt.value || 'auto'" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-[#181615]">الوصف</label>
              <textarea
                v-model="formDescription"
                rows="3"
                class="mt-1 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] p-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              @click="showProductModal = false"
              class="rounded-lg border border-[rgba(24,22,21,0.16)] px-4 py-2 text-xs font-semibold text-[#181615]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              :disabled="savingProduct"
              class="rounded-lg bg-[#7A2E3A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#61232D]"
            >
              {{ savingProduct ? 'جاري الحفظ...' : 'حفظ المنتج' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </main>
</template>
