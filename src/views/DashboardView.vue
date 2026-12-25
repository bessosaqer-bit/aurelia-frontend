<script setup>
import {
  ArrowUpLeft,
  Download,
  LayoutDashboard,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Tag,
  Users,
} from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useAuthStore } from '@/src/stores/auth.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const auth = useAuthStore();
const prefs = usePreferencesStore();
const productsStore = useProductsStore();
const notificationsStore = useNotificationsStore();
const toast = useToastStore();

const loading = ref(true);
const loadError = ref(null);
const refreshing = ref(false);

const orders = ref([]);
const coupons = ref([]);
const promotions = ref([]);
const users = ref([]);
const activity = ref([]);

const period = ref('30d');
const insightTab = ref('top-products');
const searchQuery = ref('');
const statusFilter = ref('all');
const hoveredBarIndex = ref(null);

const statusOptions = [
  { value: 'pending', label: 'قيد المراجعة', barColor: '#9C7A4C' },
  { value: 'processing', label: 'قيد التجهيز', barColor: '#7A2E3A' },
  { value: 'shipped', label: 'تم الشحن', barColor: '#4A4642' },
  { value: 'delivered', label: 'تم التوصيل', barColor: '#16A34A' },
  { value: 'cancelled', label: 'ملغي', barColor: '#DC2626' },
];

const statusLabelMap = {
  pending: 'قيد المراجعة',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

const roleLabelMap = {
  customer: 'عملاء',
  manager: 'مدراء',
  admin: 'أدمن',
};

async function fetchDashboard(isManual = false) {
  if (isManual) {
    refreshing.value = true;
  } else {
    loading.value = true;
  }
  loadError.value = null;

  try {
    const requests = [
      api.get('/orders'),
      productsStore.fetchProducts(),
      api.get('/manage/offers'),
    ];
    if (auth.isAdmin) {
      requests.push(api.get('/admin/users'));
      requests.push(api.get('/admin/activity'));
    }

    const results = await Promise.all(requests);
    orders.value = Array.isArray(results[0]?.data?.orders) ? results[0].data.orders : [];
    coupons.value = Array.isArray(results[2]?.data?.coupons) ? results[2].data.coupons : [];
    promotions.value = Array.isArray(results[2]?.data?.promotions) ? results[2].data.promotions : [];

    if (auth.isAdmin) {
      users.value = Array.isArray(results[3]?.data?.users) ? results[3].data.users : [];
      activity.value = Array.isArray(results[4]?.data?.activity) ? results[4].data.activity : [];
    }
  } catch (err) {
    loadError.value = getApiErrorMessage(err, 'تعذر تحميل بيانات لوحة التحكم.');
    toast.show(loadError.value, 'error');
  } finally {
    loading.value = false;
    refreshing.value = false;
  }
}

onMounted(() => {
  fetchDashboard();
});

const periodOrders = computed(() => {
  if (period.value === 'all') return orders.value;
  const days = period.value === '7d' ? 7 : 30;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return orders.value.filter((o) => {
    const time = Date.parse(o.createdAt);
    return Number.isFinite(time) ? time >= cutoff : true;
  });
});

const activePeriodOrders = computed(() =>
  periodOrders.value.filter((o) => o.status !== 'cancelled')
);

const totalRevenue = computed(() =>
  activePeriodOrders.value.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
);

const averageOrderValue = computed(() => {
  if (activePeriodOrders.value.length === 0) return 0;
  return Math.round(totalRevenue.value / activePeriodOrders.value.length);
});

const pendingCount = computed(() =>
  periodOrders.value.filter((o) => o.status === 'pending' || o.status === 'processing').length
);

const lowStockProducts = computed(() =>
  productsStore.products
    .filter((p) => Number(p.stock) <= 5)
    .slice()
    .sort((a, b) => Number(a.stock) - Number(b.stock))
);

const outOfStockCount = computed(() =>
  productsStore.products.filter((p) => Number(p.stock) === 0).length
);

const activeCouponsCount = computed(() =>
  coupons.value.filter((c) => Boolean(c.active)).length
);

// Daily revenue chart data (last 7 or 14 buckets depending on period)
const chartSeries = computed(() => {
  const bucketCount = period.value === '7d' ? 7 : 10;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (period.value === 'all' && activePeriodOrders.value.length > 0) {
    const byDate = new Map();
    for (const order of activePeriodOrders.value) {
      const d = new Date(order.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const existing = byDate.get(key) || {
        key,
        label: d.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
        revenue: 0,
        count: 0,
      };
      existing.revenue += Number(order.total) || 0;
      existing.count += 1;
      byDate.set(key, existing);
    }
    return Array.from(byDate.values()).sort((a, b) => a.key.localeCompare(b.key)).slice(-12);
  }

  const days = period.value === '7d' ? 7 : 30;
  const stepDays = days / bucketCount;
  const buckets = [];
  for (let i = bucketCount - 1; i >= 0; i -= 1) {
    const end = new Date(today.getTime() - i * stepDays * 86400000 + 86399999);
    const start = new Date(today.getTime() - (i + 1) * stepDays * 86400000 + 86400000);
    buckets.push({
      key: `${i}`,
      label: end.toLocaleDateString('ar-SA', { month: 'numeric', day: 'numeric' }),
      startMs: start.getTime(),
      endMs: end.getTime(),
      revenue: 0,
      count: 0,
    });
  }

  for (const order of activePeriodOrders.value) {
    const ms = Date.parse(order.createdAt);
    if (!Number.isFinite(ms)) continue;
    const target = buckets.find((b) => ms >= b.startMs && ms <= b.endMs);
    if (target) {
      target.revenue += Number(order.total) || 0;
      target.count += 1;
    }
  }
  return buckets;
});

const maxChartRevenue = computed(() => {
  const maxVal = Math.max(...chartSeries.value.map((b) => b.revenue), 0);
  return maxVal > 0 ? maxVal : 1;
});

const hoveredBucket = computed(() => {
  if (hoveredBarIndex.value === null) return null;
  return chartSeries.value[hoveredBarIndex.value] || null;
});

const statusBreakdown = computed(() => {
  const total = periodOrders.value.length;
  return statusOptions.map((opt) => {
    const count = periodOrders.value.filter((o) => o.status === opt.value).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return {
      ...opt,
      count,
      pct,
    };
  });
});

const topProducts = computed(() => {
  const map = new Map();
  for (const order of activePeriodOrders.value) {
    for (const item of order.items || []) {
      const id = item.productId || item.name;
      const prev = map.get(id) || {
        id,
        name: item.name,
        quantity: 0,
        revenue: 0,
      };
      const qty = Number(item.quantity) || 1;
      prev.quantity += qty;
      prev.revenue += (Number(item.price) || 0) * qty;
      map.set(id, prev);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);
});

const categoryInventory = computed(() => {
  const map = new Map();
  for (const product of productsStore.products) {
    const cat = product.category || 'غير مصنف';
    const prev = map.get(cat) || { name: cat, count: 0, units: 0, value: 0 };
    const stock = Number(product.stock) || 0;
    prev.count += 1;
    prev.units += stock;
    prev.value += stock * (Number(product.price) || 0);
    map.set(cat, prev);
  }
  return Array.from(map.values())
    .sort((a, b) => b.value - a.value)
    .slice(0, 7);
});

const filteredOrders = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return periodOrders.value.filter((o) => {
    if (statusFilter.value !== 'all' && o.status !== statusFilter.value) return false;
    if (!q) return true;
    const orderNum = String(o.orderNumber || '').toLowerCase();
    const customer = String(o.customerName || '').toLowerCase();
    const city = String(o.city || '').toLowerCase();
    return orderNum.includes(q) || customer.includes(q) || city.includes(q);
  });
});

const userRoleSummary = computed(() => {
  const counts = { customer: 0, manager: 0, admin: 0 };
  for (const u of users.value) {
    if (u.role === 'admin') counts.admin += 1;
    else if (u.role === 'manager') counts.manager += 1;
    else counts.customer += 1;
  }
  return counts;
});

function formatCurrency(val) {
  return prefs.formatNumberOnly(val);
}

function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function updateOrderStatus(order, nextStatus) {
  try {
    const { data } = await api.patch(`/orders/${order.id}/status`, { status: nextStatus });
    const idx = orders.value.findIndex((o) => o.id === order.id);
    if (idx !== -1) {
      orders.value[idx] = data.order;
    }
    await notificationsStore.fetchNotifications();
    toast.show(`تم تحديث حالة الطلب #${order.orderNumber} إلى "${statusLabelMap[nextStatus]}".`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

function exportOrdersCsv() {
  const rows = filteredOrders.value;
  if (rows.length === 0) {
    toast.show('لا توجد طلبات لتصديرها في النطاق الحالي.', 'error');
    return;
  }

  const header = ['رقم الطلب', 'العميل', 'المدينة', 'الحالة', `المجموع (${prefs.currency})`, 'الكوبون', 'التاريخ'];
  const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    header.map(csvEscape).join(','),
    ...rows.map((o) =>
      [
        o.orderNumber,
        o.customerName,
        o.city,
        statusLabelMap[o.status] || o.status,
        prefs.formatNumberOnly(o.total),
        o.couponCode || '',
        o.createdAt,
      ]
        .map(csvEscape)
        .join(',')
    ),
  ];

  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `aurelia-orders-${period.value}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toast.show('تم تنزيل ملف الطلبات (CSV).');
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-start lg:gap-8">
    <!-- Sidebar Navigation (240px desktop) -->
    <aside class="w-full shrink-0 lg:sticky lg:top-24 lg:w-60">
      <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-3">
        <p class="px-3 pb-2 pt-1 text-xs font-semibold text-[#625D58]">مساحة الإدارة</p>
        <nav class="flex gap-1 overflow-x-auto lg:flex-col">
          <RouterLink
            to="/dashboard"
            class="flex min-h-[40px] items-center gap-2.5 rounded-lg bg-[#F3F1ED] px-3 py-2 text-sm font-semibold text-[#181615] whitespace-nowrap shrink-0"
          >
            <LayoutDashboard class="h-4 w-4 text-[#7A2E3A]" aria-hidden="true" />
            <span>نظرة عامة</span>
          </RouterLink>
          <RouterLink
            to="/manager"
            class="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#625D58] transition-colors hover:bg-[#F3F1ED] hover:text-[#181615] whitespace-nowrap shrink-0"
          >
            <ShoppingBag class="h-4 w-4" aria-hidden="true" />
            <span>الطلبات والمنتجات</span>
          </RouterLink>
          <RouterLink
            v-if="auth.isAdmin"
            to="/admin"
            class="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#625D58] transition-colors hover:bg-[#F3F1ED] hover:text-[#181615] whitespace-nowrap shrink-0"
          >
            <Users class="h-4 w-4" aria-hidden="true" />
            <span>المستخدمون والإشعارات</span>
          </RouterLink>
          <RouterLink
            to="/offers"
            class="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#625D58] transition-colors hover:bg-[#F3F1ED] hover:text-[#181615] whitespace-nowrap shrink-0"
          >
            <Tag class="h-4 w-4" aria-hidden="true" />
            <span>العروض العامة</span>
          </RouterLink>
          <RouterLink
            to="/shop"
            class="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#625D58] transition-colors hover:bg-[#F3F1ED] hover:text-[#181615] whitespace-nowrap shrink-0"
          >
            <Package class="h-4 w-4" aria-hidden="true" />
            <span>معاينة المتجر</span>
          </RouterLink>
        </nav>

        <div class="mt-4 hidden border-t border-[rgba(24,22,21,0.08)] px-3 pt-3 text-xs text-[#625D58] lg:block">
          <p class="font-semibold text-[#181615]">{{ auth.user?.name }}</p>
          <p class="mt-0.5">{{ auth.roleLabel }}</p>
          <div class="mt-3 flex items-center justify-between border-t border-[rgba(24,22,21,0.07)] pt-2.5">
            <span>الكوبونات النشطة</span>
            <span class="font-mono-num font-semibold text-[#181615]">{{ activeCouponsCount }}</span>
          </div>
          <div class="mt-1.5 flex items-center justify-between">
            <span>إعلانات العروض</span>
            <span class="font-mono-num font-semibold text-[#181615]">{{ promotions.length }}</span>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content Viewport -->
    <main class="min-w-0 flex-1 space-y-6">
      <!-- Top Breadcrumb + Controls -->
      <header class="flex flex-col justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-5 sm:flex-row sm:items-end">
        <div>
          <p class="flex items-center gap-2 text-xs text-[#625D58]">
            <span>أوريليا</span>
            <span aria-hidden="true">/</span>
            <span>لوحة التحكم</span>
            <span aria-hidden="true">/</span>
            <span class="font-semibold text-[#7A2E3A]">نظرة عامة</span>
          </p>
          <h1 class="mt-1.5 text-2xl font-bold text-[#181615] sm:text-3xl">تحليلات المتجر والعمليات</h1>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Segmented Period Filter -->
          <div class="inline-flex items-center gap-1 rounded-lg bg-[#F3F1ED] p-1" role="group" aria-label="الفترة الزمنية">
            <button
              type="button"
              @click="period = '7d'"
              class="min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              :class="period === '7d' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
            >
              7 أيام
            </button>
            <button
              type="button"
              @click="period = '30d'"
              class="min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              :class="period === '30d' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
            >
              30 يوماً
            </button>
            <button
              type="button"
              @click="period = 'all'"
              class="min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              :class="period === 'all' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
            >
              الكل
            </button>
          </div>

          <button
            type="button"
            @click="fetchDashboard(true)"
            :disabled="refreshing"
            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3.5 py-2 text-xs font-semibold text-[#181615] transition-colors hover:bg-[#F3F1ED] whitespace-nowrap shrink-0"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="refreshing ? 'animate-spin' : ''" aria-hidden="true" />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            @click="exportOrdersCsv"
            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7A2E3A] whitespace-nowrap shrink-0"
          >
            <Download class="h-3.5 w-3.5" aria-hidden="true" />
            <span>تصدير CSV</span>
          </button>
        </div>
      </header>

      <!-- Error State -->
      <div
        v-if="loadError"
        class="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#DC2626]/25 bg-white p-5 sm:flex-row sm:items-center"
      >
        <p class="text-sm font-medium text-[#DC2626]">{{ loadError }}</p>
        <button
          type="button"
          @click="fetchDashboard(true)"
          class="min-h-[38px] rounded-lg bg-[#7A2E3A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#61232D] whitespace-nowrap shrink-0"
        >
          إعادة المحاولة
        </button>
      </div>

      <!-- 4-Column KPI Strip -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
          <p class="text-xs text-[#625D58]">إجمالي المبيعات</p>
          <div v-if="loading" class="mt-3 h-7 w-28 animate-pulse rounded bg-[#F3F1ED]"></div>
          <template v-else>
            <p class="font-mono-num mt-2 text-2xl font-bold text-[#181615]">
              {{ formatCurrency(totalRevenue) }}
              <span class="text-xs font-normal text-[#625D58]">{{ prefs.currencyUnitLabel }}</span>
            </p>
            <p class="mt-1.5 text-xs text-[#625D58]">
              {{ activePeriodOrders.length }} طلب نشط ومكتمل
            </p>
          </template>
        </div>

        <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
          <p class="text-xs text-[#625D58]">إجمالي الطلبات</p>
          <div v-if="loading" class="mt-3 h-7 w-16 animate-pulse rounded bg-[#F3F1ED]"></div>
          <template v-else>
            <p class="font-mono-num mt-2 text-2xl font-bold text-[#181615]">
              {{ periodOrders.length }}
            </p>
            <p class="mt-1.5 text-xs text-[#7A2E3A]">
              {{ pendingCount }} طلب قيد المراجعة والتجهيز
            </p>
          </template>
        </div>

        <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
          <p class="text-xs text-[#625D58]">متوسط قيمة الطلب</p>
          <div v-if="loading" class="mt-3 h-7 w-24 animate-pulse rounded bg-[#F3F1ED]"></div>
          <template v-else>
            <p class="font-mono-num mt-2 text-2xl font-bold text-[#181615]">
              {{ formatCurrency(averageOrderValue) }}
              <span class="text-xs font-normal text-[#625D58]">{{ prefs.currencyUnitLabel }}</span>
            </p>
            <p class="mt-1.5 text-xs text-[#625D58]">
              دون احتساب الطلبات الملغاة
            </p>
          </template>
        </div>

        <div class="rounded-xl border border-[rgba(24,22,21,0.09)] bg-white p-5">
          <p class="text-xs text-[#625D58]">تنبيهات المخزون المنخفض</p>
          <div v-if="loading" class="mt-3 h-7 w-16 animate-pulse rounded bg-[#F3F1ED]"></div>
          <template v-else>
            <p
              class="font-mono-num mt-2 text-2xl font-bold"
              :class="lowStockProducts.length > 0 ? 'text-[#D97706]' : 'text-[#16A34A]'"
            >
              {{ lowStockProducts.length }}
            </p>
            <p class="mt-1.5 text-xs text-[#625D58]">
              {{ outOfStockCount > 0 ? `${outOfStockCount} منتج نفد مخزونه` : 'كمية ≤ 5 وحدات' }}
            </p>
          </template>
        </div>
      </section>

      <!-- Charts Row: Revenue Bars + Order Status Breakdown -->
      <section class="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div class="flex flex-col rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 xl:col-span-8">
          <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(24,22,21,0.07)] pb-4">
            <div>
              <h2 class="text-base font-bold text-[#181615]">تطور المبيعات</h2>
              <p class="mt-0.5 text-xs text-[#625D58]">
                إجمالي الإيرادات اليومية للطلبات غير الملغاة ({{ prefs.currencyUnitLabel }})
              </p>
            </div>
            <div v-if="hoveredBucket" class="text-xs text-[#181615]">
              <span>{{ hoveredBucket.label }}</span>
              <span class="mx-1.5 text-[#625D58]" aria-hidden="true">·</span>
              <span class="font-mono-num font-bold text-[#7A2E3A]">{{ prefs.formatPrice(hoveredBucket.revenue) }}</span>
              <span class="mx-1.5 text-[#625D58]" aria-hidden="true">·</span>
              <span class="font-mono-num text-[#625D58]">{{ hoveredBucket.count }} طلب</span>
            </div>
          </div>

          <div v-if="loading" class="mt-6 h-56 animate-pulse rounded-xl bg-[#F3F1ED]"></div>
          <div
            v-else-if="activePeriodOrders.length === 0"
            class="mt-6 flex h-56 flex-col items-center justify-center rounded-xl bg-[#FAF9F7] px-4 text-center"
          >
            <p class="text-sm font-semibold text-[#181615]">لا توجد مبيعات في هذه الفترة بعد</p>
            <p class="mt-1 text-xs text-[#625D58]">ستظهر الأعمدة البيانية تلقائياً بمجرد تسجيل أول طلب غير ملغي.</p>
          </div>
          <div v-else class="mt-6 flex flex-1 flex-col justify-end">
            <svg
              viewBox="0 0 640 210"
              class="h-56 w-full overflow-visible"
              role="img"
              aria-label="رسم بياني للمبيعات"
            >
              <!-- Horizontal reference lines -->
              <line x1="0" y1="20" x2="640" y2="20" stroke="rgba(24,22,21,0.07)" stroke-dasharray="3 3" />
              <line x1="0" y1="95" x2="640" y2="95" stroke="rgba(24,22,21,0.07)" stroke-dasharray="3 3" />
              <line x1="0" y1="170" x2="640" y2="170" stroke="rgba(24,22,21,0.14)" />

              <g
                v-for="(bucket, idx) in chartSeries"
                :key="bucket.key"
                @mouseenter="hoveredBarIndex = idx"
                @mouseleave="hoveredBarIndex = null"
                class="cursor-pointer"
              >
                <rect
                  :x="idx * (640 / chartSeries.length) + (640 / chartSeries.length) * 0.2"
                  :y="bucket.revenue > 0 ? 170 - Math.max((bucket.revenue / maxChartRevenue) * 142, 6) : 168"
                  :width="Math.max((640 / chartSeries.length) * 0.6, 12)"
                  :height="bucket.revenue > 0 ? Math.max((bucket.revenue / maxChartRevenue) * 142, 6) : 2"
                  rx="4"
                  :fill="hoveredBarIndex === idx ? '#7A2E3A' : bucket.revenue > 0 ? '#9C7A4C' : 'rgba(24,22,21,0.10)'"
                  class="transition-opacity duration-150"
                />
                <text
                  :x="idx * (640 / chartSeries.length) + (640 / chartSeries.length) / 2"
                  y="194"
                  text-anchor="middle"
                  fill="#625D58"
                  font-size="11"
                  font-family="IBM Plex Sans Arabic, sans-serif"
                >
                  {{ bucket.label }}
                </text>
              </g>
            </svg>
          </div>
        </div>

        <div class="flex flex-col rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 xl:col-span-4">
          <div class="border-b border-[rgba(24,22,21,0.07)] pb-4">
            <h2 class="text-base font-bold text-[#181615]">توزيع حالات الطلبات</h2>
            <p class="mt-0.5 text-xs text-[#625D58]">
              نسبة كل حالة من إجمالي {{ periodOrders.length }} طلب
            </p>
          </div>

          <div v-if="loading" class="mt-5 space-y-4">
            <div v-for="n in 5" :key="n" class="h-6 animate-pulse rounded bg-[#F3F1ED]"></div>
          </div>
          <ul v-else class="mt-5 flex-1 space-y-4">
            <li v-for="row in statusBreakdown" :key="row.value">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-[#181615]">{{ row.label }}</span>
                <span class="font-mono-num text-[#625D58]">
                  {{ row.count }} ({{ row.pct }}%)
                </span>
              </div>
              <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F3F1ED]">
                <div
                  class="h-full rounded-full transition-all duration-200"
                  :style="{ width: `${row.pct}%`, backgroundColor: row.barColor }"
                ></div>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <!-- Operations Row: Top Products / Category Inventory + Low Stock Alerts -->
      <section class="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <!-- Toggleable Product / Category Breakdown -->
        <div class="flex flex-col rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 xl:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(24,22,21,0.07)] pb-4">
            <h2 class="text-base font-bold text-[#181615]">أداء الكتالوج والتصنيفات</h2>
            <div class="inline-flex gap-1 rounded-lg bg-[#F3F1ED] p-1">
              <button
                type="button"
                @click="insightTab = 'top-products'"
                class="min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                :class="insightTab === 'top-products' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
              >
                الأكثر مبيعاً
              </button>
              <button
                type="button"
                @click="insightTab = 'categories'"
                class="min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                :class="insightTab === 'categories' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
              >
                المخزون بالتصنيف
              </button>
            </div>
          </div>

          <div v-if="loading" class="mt-4 space-y-3">
            <div v-for="n in 4" :key="n" class="h-9 animate-pulse rounded bg-[#F3F1ED]"></div>
          </div>

          <!-- Top Products Table -->
          <div v-else-if="insightTab === 'top-products'" class="mt-3 overflow-x-auto">
            <div
              v-if="topProducts.length === 0"
              class="rounded-xl bg-[#FAF9F7] px-4 py-10 text-center text-xs text-[#625D58]"
            >
              لا توجد مبيعات منتجات مسجلة في هذه الفترة.
            </div>
            <table v-else class="w-full text-right text-sm">
              <thead class="text-xs font-semibold text-[#625D58]">
                <tr class="border-b border-[rgba(24,22,21,0.07)]">
                  <th class="py-2.5 pl-4">المنتج</th>
                  <th class="py-2.5 px-3">الكمية المباعة</th>
                  <th class="py-2.5 pr-3 text-left">الإيراد</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[rgba(24,22,21,0.06)]">
                <tr v-for="item in topProducts" :key="item.id" class="h-11">
                  <td class="max-w-[240px] truncate py-2 pl-4 font-medium text-[#181615]">{{ item.name }}</td>
                  <td class="font-mono-num py-2 px-3 text-[#625D58]">{{ item.quantity }}</td>
                  <td class="font-mono-num py-2 pr-3 text-left font-semibold text-[#181615]">
                    {{ prefs.formatPrice(item.revenue) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Category Inventory Table -->
          <div v-else class="mt-3 overflow-x-auto">
            <table class="w-full text-right text-sm">
              <thead class="text-xs font-semibold text-[#625D58]">
                <tr class="border-b border-[rgba(24,22,21,0.07)]">
                  <th class="py-2.5 pl-4">التصنيف</th>
                  <th class="py-2.5 px-3">المنتجات</th>
                  <th class="py-2.5 px-3">إجمالي القطع</th>
                  <th class="py-2.5 pr-3 text-left">قيمة المخزون</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[rgba(24,22,21,0.06)]">
                <tr v-for="cat in categoryInventory" :key="cat.name" class="h-11">
                  <td class="py-2 pl-4 font-medium text-[#181615]">{{ cat.name }}</td>
                  <td class="font-mono-num py-2 px-3 text-[#625D58]">{{ cat.count }}</td>
                  <td class="font-mono-num py-2 px-3 text-[#625D58]">{{ cat.units }}</td>
                  <td class="font-mono-num py-2 pr-3 text-left font-semibold text-[#181615]">
                    {{ prefs.formatPrice(cat.value) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Low Stock Alerts -->
        <div class="flex flex-col rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 xl:col-span-5">
          <div class="flex items-center justify-between gap-2 border-b border-[rgba(24,22,21,0.07)] pb-4">
            <h2 class="text-base font-bold text-[#181615]">تنبيهات إعادة التوفير</h2>
            <RouterLink
              to="/manager"
              class="inline-flex items-center gap-1 text-xs font-semibold text-[#7A2E3A] hover:underline whitespace-nowrap shrink-0"
            >
              <span>تعديل المخزون</span>
              <ArrowUpLeft class="h-3.5 w-3.5" aria-hidden="true" />
            </RouterLink>
          </div>

          <div v-if="loading" class="mt-4 space-y-3">
            <div v-for="n in 4" :key="n" class="h-10 animate-pulse rounded bg-[#F3F1ED]"></div>
          </div>
          <div
            v-else-if="lowStockProducts.length === 0"
            class="mt-4 flex flex-1 flex-col items-center justify-center rounded-xl bg-[#FAF9F7] px-4 py-8 text-center"
          >
            <p class="text-sm font-semibold text-[#16A34A]">المخزون في مستوى جيد</p>
            <p class="mt-1 text-xs text-[#625D58]">جميع المنتجات المتاحة تتجاوز 5 وحدات.</p>
          </div>
          <ul v-else class="mt-2 divide-y divide-[rgba(24,22,21,0.06)]">
            <li
              v-for="prod in lowStockProducts.slice(0, 6)"
              :key="prod.id"
              class="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div class="min-w-0">
                <p class="truncate font-medium text-[#181615]">{{ prod.name }}</p>
                <p class="mt-0.5 text-xs text-[#625D58]">
                  <span class="font-mono-num">{{ prod.sku }}</span>
                  <span class="mx-1.5" aria-hidden="true">·</span>
                  <span>{{ prod.category }}</span>
                </p>
              </div>
              <div class="shrink-0 text-left">
                <p
                  class="font-mono-num text-xs font-bold"
                  :class="Number(prod.stock) === 0 ? 'text-[#DC2626]' : 'text-[#D97706]'"
                >
                  {{ Number(prod.stock) === 0 ? 'نفد المخزون' : `متبقي ${prod.stock}` }}
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <!-- Recent Orders Table with Search & Inline Status Selector -->
      <section class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white">
        <div class="flex flex-col justify-between gap-3 border-b border-[rgba(24,22,21,0.08)] px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-base font-bold text-[#181615]">أحدث الطلبات ({{ filteredOrders.length }})</h2>
            <p class="mt-0.5 text-xs text-[#625D58]">يمكنك تحديث حالة أي طلب مباشرة من الجدول.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="relative">
              <Search
                class="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#625D58]"
                aria-hidden="true"
              />
              <input
                v-model="searchQuery"
                type="search"
                placeholder="بحث برقم الطلب أو العميل..."
                class="h-9 w-56 rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] pl-3 pr-9 text-xs text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <select
              v-model="statusFilter"
              aria-label="تصفية حسب حالة الطلب"
              class="h-9 rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-xs font-medium text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
            >
              <option value="all">جميع الحالات</option>
              <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>

        <div v-if="loading" class="p-6 space-y-3">
          <div v-for="n in 4" :key="n" class="h-10 animate-pulse rounded bg-[#F3F1ED]"></div>
        </div>
        <div v-else-if="filteredOrders.length === 0" class="px-6 py-12 text-center">
          <p class="text-sm font-semibold text-[#181615]">لا توجد طلبات مطابقة</p>
          <p class="mt-1 text-xs text-[#625D58]">جرّب تغيير عبارة البحث أو الفترة الزمنية المحددة.</p>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#F3F1ED] text-xs font-semibold text-[#625D58]">
              <tr>
                <th class="px-5 py-3">رقم الطلب</th>
                <th class="px-5 py-3">العميل</th>
                <th class="px-5 py-3">المدينة</th>
                <th class="px-5 py-3">التاريخ</th>
                <th class="px-5 py-3">المجموع</th>
                <th class="px-5 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[rgba(24,22,21,0.06)]">
              <tr
                v-for="order in filteredOrders.slice(0, 12)"
                :key="order.id"
                class="h-11 transition-colors hover:bg-[#FAF9F7]"
              >
                <td class="font-mono-num px-5 py-2.5 font-semibold text-[#181615]">#{{ order.orderNumber }}</td>
                <td class="px-5 py-2.5 text-[#181615]">
                  <span>{{ order.customerName }}</span>
                  <span v-if="order.userId === 'guest'" class="mr-1 text-xs text-[#625D58]">· زائر</span>
                </td>
                <td class="px-5 py-2.5 text-[#625D58]">{{ order.city }}</td>
                <td class="font-mono-num px-5 py-2.5 text-xs text-[#625D58]">{{ formatDate(order.createdAt) }}</td>
                <td class="font-mono-num px-5 py-2.5 font-semibold text-[#181615]">
                  {{ prefs.formatPrice(order.total) }}
                </td>
                <td class="px-5 py-2.5">
                  <select
                    :value="order.status"
                    @change="updateOrderStatus(order, $event.target.value)"
                    aria-label="تحديث حالة الطلب"
                    class="h-8 rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-2 text-xs font-semibold text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
                  >
                    <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Admin-Only Summary Panel -->
      <section v-if="auth.isAdmin && !loading" class="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 xl:col-span-5">
          <div class="flex items-center justify-between gap-2 border-b border-[rgba(24,22,21,0.07)] pb-3.5">
            <h2 class="text-base font-bold text-[#181615]">ملخص المستخدمين</h2>
            <RouterLink
              to="/admin"
              class="inline-flex items-center gap-1 text-xs font-semibold text-[#7A2E3A] hover:underline whitespace-nowrap shrink-0"
            >
              <span>إدارة الحسابات</span>
              <ArrowUpLeft class="h-3.5 w-3.5" aria-hidden="true" />
            </RouterLink>
          </div>
          <div class="mt-4 grid grid-cols-3 divide-x divide-x-reverse divide-[rgba(24,22,21,0.08)] text-center">
            <div>
              <p class="font-mono-num text-xl font-bold text-[#181615]">{{ userRoleSummary.customer }}</p>
              <p class="mt-1 text-xs text-[#625D58]">{{ roleLabelMap.customer }}</p>
            </div>
            <div>
              <p class="font-mono-num text-xl font-bold text-[#181615]">{{ userRoleSummary.manager }}</p>
              <p class="mt-1 text-xs text-[#625D58]">{{ roleLabelMap.manager }}</p>
            </div>
            <div>
              <p class="font-mono-num text-xl font-bold text-[#7A2E3A]">{{ userRoleSummary.admin }}</p>
              <p class="mt-1 text-xs text-[#625D58]">{{ roleLabelMap.admin }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 xl:col-span-7">
          <div class="flex items-center justify-between gap-2 border-b border-[rgba(24,22,21,0.07)] pb-3.5">
            <h2 class="text-base font-bold text-[#181615]">آخر نشاطات النظام</h2>
            <span class="text-xs text-[#625D58]">آخر 5 إجراءات</span>
          </div>
          <p v-if="activity.length === 0" class="mt-4 text-xs text-[#625D58]">لا توجد نشاطات مسجلة بعد.</p>
          <ul v-else class="mt-2 divide-y divide-[rgba(24,22,21,0.06)] text-xs">
            <li v-for="entry in activity.slice(0, 5)" :key="entry.id" class="flex items-start justify-between gap-3 py-2.5">
              <div class="min-w-0">
                <span class="font-semibold text-[#181615]">{{ entry.actorName }}</span>
                <span class="mx-1.5 text-[#625D58]" aria-hidden="true">·</span>
                <span class="text-[#625D58]">{{ entry.action }}</span>
              </div>
              <span class="font-mono-num shrink-0 text-[#625D58]">
                {{ new Date(entry.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) }}
              </span>
            </li>
          </ul>
        </div>
      </section>
    </main>
  </div>
</template>
