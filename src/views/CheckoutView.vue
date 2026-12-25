<script setup>
import { CheckCircle2 } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useAuthStore } from '@/src/stores/auth.js';
import { useCartStore } from '@/src/stores/cart.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const auth = useAuthStore();
const cart = useCartStore();
const notifications = useNotificationsStore();
const prefs = usePreferencesStore();
const productsStore = useProductsStore();
const toast = useToastStore();

const customerName = ref('');
const customerEmail = ref('');
const phone = ref('');
const city = ref('الرياض');
const address = ref('');
const paymentMethod = ref('cod');
const walletPhone = ref('');
const paypalEmail = ref('');
const bankPhone = ref('');
const bankReference = ref('');

const couponCodeInput = ref('');
const applyingCoupon = ref(false);
const submitting = ref(false);
const error = ref(null);
const confirmedOrder = ref(null);

const paymentOptions = [
  { value: 'cod', label: 'الدفع عند الاستلام', note: 'نقداً أو شبكة عند المندوب' },
  { value: 'card', label: 'بطاقة مدى / ائتمانية', note: 'فيزا أو ماستركارد أو مدى' },
  { value: 'jawali_pay', label: 'محفظة جوال باي', note: 'خصم فوري عبر رقم المحفظة' },
  { value: 'paypal', label: 'باي بال (PayPal)', note: 'الدفع بحساب PayPal' },
  { value: 'bank_transfer', label: 'حساب بنكي (تحويل)', note: 'تحويل مباشر لحساب المتجر' },
];

const paymentMethodLabels = {
  cod: 'الدفع عند الاستلام',
  card: 'بطاقة مدى / ائتمانية',
  jawali_pay: 'محفظة جوال باي',
  paypal: 'باي بال (PayPal)',
  bank_transfer: 'حساب بنكي (تحويل)',
};

onMounted(() => {
  if (auth.user) {
    customerName.value = auth.user.name;
    customerEmail.value = auth.user.email || '';
    phone.value = auth.user.phone || '';
    city.value = auth.user.city || 'الرياض';
    address.value = auth.user.address || '';
  }
});

async function handleApplyCoupon() {
  if (!couponCodeInput.value.trim()) return;
  applyingCoupon.value = true;
  try {
    const applied = await cart.applyCoupon(couponCodeInput.value);
    couponCodeInput.value = '';
    toast.show(`تم تفعيل الكوبون ${applied.code} — خصم ${prefs.formatPrice(applied.discountAmount)}.`);
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'كود الخصم غير صالح.', 'error');
  } finally {
    applyingCoupon.value = false;
  }
}

async function submitOrder() {
  error.value = null;
  submitting.value = true;
  try {
    const payload = {
      customerName: customerName.value,
      customerEmail: customerEmail.value,
      phone: phone.value,
      city: city.value,
      address: address.value,
      paymentMethod: paymentMethod.value,
      walletPhone: paymentMethod.value === 'jawali_pay' ? walletPhone.value : '',
      paypalEmail: paymentMethod.value === 'paypal' ? paypalEmail.value : '',
      bankPhone: paymentMethod.value === 'bank_transfer' ? bankPhone.value : '',
      bankReference: paymentMethod.value === 'bank_transfer' ? bankReference.value : '',
      couponCode: cart.appliedCoupon?.code || '',
      items: cart.items.map((line) => ({
        productId: line.product.id,
        quantity: line.quantity,
      })),
    };
    const { data } = await api.post('/orders', payload);
    confirmedOrder.value = data.order;
    cart.clear();
    if (auth.isAuthenticated) {
      await Promise.all([notifications.fetchNotifications(), productsStore.fetchProducts()]);
    } else {
      await productsStore.fetchProducts();
    }
  } catch (err) {
    error.value = getApiErrorMessage(err);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main class="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <!-- Confirmed Receipt View -->
    <section
      v-if="confirmedOrder"
      class="mx-auto max-w-2xl rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-8 sm:p-10"
    >
      <div class="flex items-center gap-3 text-[#7A2E3A]">
        <CheckCircle2 class="h-7 w-7" aria-hidden="true" />
        <span class="text-sm font-semibold">تم تأكيد استلام الطلب بنجاح</span>
      </div>

      <h1 class="mt-3 text-2xl font-bold text-[#181615]">
        الطلب <span class="font-mono-num">#{{ confirmedOrder.orderNumber }}</span> — قيد المراجعة
      </h1>
      <p class="mt-2 text-sm text-[#625D58]">
        {{
          auth.isAuthenticated
            ? 'تم إرسال إشعار التأكيد إلى مركز الإشعارات الخاص بك، ويمكنك متابعة مراحل التجهيز والشحن من صفحة حسابك.'
            : `تم تسجيل طلبك المباشر باسم ${confirmedOrder.customerName}. يرجى الاحتفاظ برقم الطلب #${confirmedOrder.orderNumber} للمتابعة عند التوصيل.`
        }}
      </p>

      <div class="mt-6 divide-y divide-[rgba(24,22,21,0.08)] rounded-xl bg-[#F3F1ED] p-5 text-sm">
        <div v-for="item in confirmedOrder.items" :key="item.productId" class="flex justify-between py-2.5">
          <span class="text-[#181615]">
            {{ item.name }} <span class="font-mono-num text-[#625D58]">× {{ item.quantity }}</span>
          </span>
          <span class="font-mono-num font-semibold text-[#181615]">{{ prefs.formatPrice(item.price * item.quantity) }}</span>
        </div>
        <div v-if="confirmedOrder.discountAmount > 0" class="flex justify-between py-2.5 text-[#7A2E3A]">
          <span>خصم الكوبون ({{ confirmedOrder.couponCode }})</span>
          <span class="font-mono-num font-semibold">- {{ prefs.formatPrice(confirmedOrder.discountAmount) }}</span>
        </div>
        <div class="flex flex-wrap justify-between gap-2 py-2.5 text-xs text-[#625D58]">
          <span>طريقة الدفع</span>
          <span class="font-semibold text-[#181615]">
            {{ confirmedOrder.paymentDetails || paymentMethodLabels[confirmedOrder.paymentMethod] }}
          </span>
        </div>
        <div class="flex justify-between pt-3 font-bold text-[#181615]">
          <span>الإجمالي النهائي</span>
          <span class="font-mono-num">{{ prefs.formatPrice(confirmedOrder.total) }}</span>
        </div>
      </div>

      <div class="mt-7 flex flex-wrap gap-3">
        <RouterLink
          v-if="auth.isAuthenticated"
          to="/profile"
          class="rounded-lg bg-[#7A2E3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#61232D]"
        >
          متابعة طلباتي
        </RouterLink>
        <RouterLink
          to="/shop"
          class="rounded-lg bg-[#181615] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7A2E3A]"
        >
          مواصلة التسوق
        </RouterLink>
        <RouterLink
          v-if="!auth.isAuthenticated"
          to="/login"
          class="rounded-lg border border-[rgba(24,22,21,0.15)] bg-white px-5 py-2.5 text-sm font-medium text-[#181615] hover:bg-[#F3F1ED]"
        >
          إنشاء حساب اختياري
        </RouterLink>
      </div>
    </section>

    <!-- Empty Bag Guard -->
    <section
      v-else-if="cart.items.length === 0"
      class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-12 text-center"
    >
      <h1 class="text-xl font-bold text-[#181615]">حقيبة التسوق فارغة</h1>
      <p class="mt-2 text-sm text-[#625D58]">أضيفي مستحضراتك المختارة قبل الانتقال إلى صفحة إتمام الطلب.</p>
      <RouterLink
        to="/shop"
        class="mt-6 inline-block rounded-lg bg-[#181615] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#7A2E3A]"
      >
        الذهاب للمتجر
      </RouterLink>
    </section>

    <!-- Direct Guest or Member Checkout Form & Summary -->
    <div v-else class="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        @submit.prevent="submitOrder"
        class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-7 sm:p-8 lg:col-span-7"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-bold text-[#181615]">بيانات التوصيل والدفع</h1>
            <p class="mt-1 text-sm text-[#625D58]">
              شراء مباشر دون الحاجة لتسجيل حساب · شحن مجاني فوق {{ prefs.formatPrice(350) }}
            </p>
          </div>
          <RouterLink
            v-if="!auth.isAuthenticated"
            to="/login?redirect=/checkout"
            class="text-xs font-semibold text-[#7A2E3A] hover:underline whitespace-nowrap shrink-0"
          >
            لديك حساب؟ تسجيل الدخول
          </RouterLink>
        </div>

        <div v-if="error" class="mt-4 rounded-lg border border-[#7A2E3A]/30 bg-[#FAF9F7] p-3 text-sm text-[#7A2E3A]">
          {{ error }}
        </div>

        <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-[#181615]">الاسم الكامل</label>
            <input
              v-model="customerName"
              type="text"
              required
              placeholder="الاسم الثلاثي"
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#181615]">رقم الجوال</label>
            <input
              v-model="phone"
              type="tel"
              required
              placeholder="05XXXXXXXX"
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#181615]">المدينة</label>
            <input
              v-model="city"
              type="text"
              required
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>

          <div v-if="!auth.isAuthenticated" class="sm:col-span-2">
            <label class="block text-xs font-semibold text-[#181615]">البريد الإلكتروني (اختياري)</label>
            <input
              v-model="customerEmail"
              type="email"
              placeholder="name@example.com"
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>

          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-[#181615]">العنوان التفصيلي</label>
            <input
              v-model="address"
              type="text"
              required
              placeholder="الحي، اسم الشارع، رقم المبنى"
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
        </div>

        <!-- Payment Methods -->
        <div class="mt-6">
          <p class="text-xs font-semibold text-[#181615]">وسيلة الدفع</p>
          <div class="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label
              v-for="opt in paymentOptions"
              :key="opt.value"
              class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm transition-colors"
              :class="
                paymentMethod === opt.value
                  ? 'border-[#7A2E3A] bg-[#FAF9F7]'
                  : 'border-[rgba(24,22,21,0.12)] hover:border-[rgba(24,22,21,0.28)]'
              "
            >
              <div>
                <p class="font-semibold text-[#181615]">{{ opt.label }}</p>
                <p class="mt-0.5 text-xs text-[#625D58]">{{ opt.note }}</p>
              </div>
              <input v-model="paymentMethod" type="radio" :value="opt.value" class="accent-[#7A2E3A]" />
            </label>
          </div>

          <!-- Contextual Inputs for Wallet / PayPal / Bank Transfer -->
          <div
            v-if="paymentMethod === 'jawali_pay'"
            class="mt-4 rounded-xl border border-[rgba(24,22,21,0.1)] bg-[#FAF9F7] p-4"
          >
            <label class="block text-xs font-semibold text-[#181615]">رقم محفظة جوال باي</label>
            <input
              v-model="walletPhone"
              type="tel"
              required
              placeholder="أدخلي رقم الجوال المرتبط بمحفظة جوال باي"
              class="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
            <p class="mt-2 text-xs text-[#625D58]">
              سيصلك إشعار تأكيد الدفع عبر تطبيق جوال باي فور إرسال الطلب.
            </p>
          </div>

          <div
            v-else-if="paymentMethod === 'paypal'"
            class="mt-4 rounded-xl border border-[rgba(24,22,21,0.1)] bg-[#FAF9F7] p-4"
          >
            <label class="block text-xs font-semibold text-[#181615]">البريد الإلكتروني لحساب PayPal</label>
            <input
              v-model="paypalEmail"
              type="email"
              required
              placeholder="paypal-account@example.com"
              class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
            <p class="mt-2 text-xs text-[#625D58]">
              تأكدي من تطابق البريد الإلكتروني مع حساب PayPal المفعّل لديك لإتمام التحصيل الفوري.
            </p>
          </div>

          <div
            v-else-if="paymentMethod === 'bank_transfer'"
            class="mt-4 rounded-xl border border-[rgba(24,22,21,0.1)] bg-[#FAF9F7] p-4"
          >
            <div class="space-y-1.5 border-b border-[rgba(24,22,21,0.08)] pb-3 text-xs text-[#181615]">
              <p class="font-semibold">بيانات الحساب البنكي — دار أوريليا للتجميل (مصرف الراجحي)</p>
              <p class="text-[#625D58]">
                رقم الآيبان:
                <span class="font-mono-num font-semibold text-[#181615]">SA4480000412608010492011</span>
              </p>
              <p class="text-[#625D58]">
                رقم الهاتف المرتبط بالحساب (التحويل السريع):
                <span class="font-mono-num font-semibold text-[#7A2E3A]">0594118960</span>
              </p>
            </div>
            <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">رقم الهاتف لحسابك البنكي</label>
                <input
                  v-model="bankPhone"
                  type="tel"
                  required
                  placeholder="05XXXXXXXX"
                  class="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">اسم المحوّل أو رقم المرجع</label>
                <input
                  v-model="bankReference"
                  type="text"
                  required
                  placeholder="مثال: سارة العتيبي / #84920"
                  class="mt-1.5 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          :disabled="submitting"
          class="mt-7 w-full min-h-[46px] rounded-lg bg-[#7A2E3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#61232D] disabled:opacity-60"
        >
          {{ submitting ? 'جاري تأكيد الطلب...' : `تأكيد الطلب (${prefs.formatPrice(cart.total)})` }}
        </button>
      </form>

      <!-- Order Summary & Coupon -->
      <aside class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-7 lg:col-span-5">
        <h2 class="text-lg font-bold text-[#181615]">ملخص الطلب</h2>
        <ul class="mt-4 divide-y divide-[rgba(24,22,21,0.08)]">
          <li v-for="line in cart.items" :key="line.product.id" class="flex justify-between py-3 text-sm">
            <div>
              <p class="font-medium text-[#181615]">{{ line.product.name }}</p>
              <p class="text-xs text-[#625D58]">
                الكمية: <span class="font-mono-num">{{ line.quantity }}</span>
              </p>
            </div>
            <span class="font-mono-num font-semibold text-[#181615]">
              {{ prefs.formatPrice(line.product.price * line.quantity) }}
            </span>
          </li>
        </ul>

        <!-- Coupon Box -->
        <form @submit.prevent="handleApplyCoupon" class="mt-5 flex gap-2 border-t border-[rgba(24,22,21,0.1)] pt-4">
          <input
            v-model="couponCodeInput"
            type="text"
            placeholder="أدخلي كود الخصم"
            class="font-mono-num h-10 flex-1 rounded-lg border border-[rgba(24,22,21,0.14)] bg-white px-3 text-xs uppercase text-[#181615] placeholder:normal-case focus:border-[#7A2E3A] focus:outline-none"
          />
          <button
            type="submit"
            :disabled="applyingCoupon"
            class="h-10 rounded-lg bg-[#181615] px-4 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
          >
            تطبيق
          </button>
        </form>

        <div class="mt-4 space-y-2 border-t border-[rgba(24,22,21,0.1)] pt-4 text-sm">
          <div class="flex justify-between text-[#625D58]">
            <span>المجموع الفرعي</span>
            <span class="font-mono-num text-[#181615]">{{ prefs.formatPrice(cart.subtotal) }}</span>
          </div>

          <div v-if="cart.appliedCoupon" class="flex items-center justify-between text-[#7A2E3A]">
            <div class="flex items-center gap-2">
              <span class="font-mono-num text-xs font-semibold">كوبون {{ cart.appliedCoupon.code }}</span>
              <button
                type="button"
                @click="cart.removeCoupon()"
                class="text-xs underline text-[#625D58] hover:text-[#181615]"
              >
                إزالة
              </button>
            </div>
            <span class="font-mono-num font-semibold">- {{ prefs.formatPrice(cart.discountAmount) }}</span>
          </div>

          <div class="flex justify-between text-[#625D58]">
            <span>رسوم التوصيل</span>
            <span class="font-mono-num text-[#181615]">
              {{ cart.shippingFee === 0 ? 'مجاني' : prefs.formatPrice(cart.shippingFee) }}
            </span>
          </div>
          <div class="flex justify-between border-t border-[rgba(24,22,21,0.1)] pt-2 text-base font-bold text-[#181615]">
            <span>الإجمالي النهائي</span>
            <span class="font-mono-num">{{ prefs.formatPrice(cart.total) }}</span>
          </div>
        </div>
      </aside>
    </div>
  </main>
</template>
