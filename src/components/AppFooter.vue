<script setup>
import { RouterLink } from 'vue-router';
import SocialBrandIcon from '@/src/components/SocialBrandIcon.vue';
import { useAuthStore } from '@/src/stores/auth.js';

const auth = useAuthStore();

const socialLinks = [
  { platform: 'instagram', label: 'إنستغرام', href: 'https://instagram.com' },
  { platform: 'tiktok', label: 'تيك توك', href: 'https://tiktok.com' },
  { platform: 'snapchat', label: 'سناب شات', href: 'https://snapchat.com' },
  { platform: 'x', label: 'منصة إكس', href: 'https://x.com' },
  { platform: 'whatsapp', label: 'واتساب', href: 'https://wa.me/970594118960' },
];
</script>

<template>
  <footer class="mt-20 border-t border-[rgba(24,22,21,0.09)] bg-[#F3F1ED]">
    <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-4">
        <div class="md:col-span-2">
          <p class="text-xl font-bold text-[#181615]">أوريليا</p>
          <p class="mt-3 max-w-md text-sm leading-relaxed text-[#625D58]">
            دار مستحضرات تجميل وعناية نباتية فاخرة. تركيبات نقية مختبرة جلدياً ومصممة لإبراز نضارة البشرة الطبيعية بتوازن هادئ.
          </p>
          <div class="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              v-for="item in socialLinks"
              :key="item.platform"
              :href="item.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="item.label"
              :title="item.label"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] text-[#181615] transition-colors hover:border-[#7A2E3A] hover:bg-white hover:text-[#7A2E3A]"
            >
              <SocialBrandIcon :platform="item.platform" class="h-4.5 w-4.5" />
            </a>
          </div>
          <p class="mt-4 text-xs text-[#625D58]">
            المقر الرئيسي: قطاع غزة · خانيونس، عمارة جاسر مقابل مطعم حسني · هاتف:
            <span class="font-mono-num font-semibold text-[#181615]" dir="ltr">0594118960</span>
          </p>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-[#181615]">روابط المتجر</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#625D58]">
            <li>
              <RouterLink to="/shop" class="hover:text-[#181615] transition-colors">جميع المستحضرات</RouterLink>
            </li>
            <li>
              <RouterLink to="/notifications" class="hover:text-[#181615] transition-colors">مركز الإشعارات</RouterLink>
            </li>
            <li>
              <RouterLink to="/profile" class="hover:text-[#181615] transition-colors">الحساب الشخصي</RouterLink>
            </li>
            <li>
              <RouterLink to="/checkout" class="hover:text-[#181615] transition-colors">إتمام الطلب</RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-[#181615]">العروض والإدارة</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#625D58]">
            <li>
              <RouterLink to="/about" class="hover:text-[#181615] transition-colors">
                من نحن
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/offers" class="hover:text-[#181615] transition-colors">
                الإعلانات والعروض والكوبونات
              </RouterLink>
            </li>
            <li v-if="auth.isManager">
              <RouterLink to="/manager" class="hover:text-[#181615] transition-colors">لوحة المدير</RouterLink>
            </li>
            <li v-if="auth.isAdmin">
              <RouterLink to="/admin" class="hover:text-[#181615] transition-colors">لوحة الأدمن</RouterLink>
            </li>
            <li v-if="!auth.isAuthenticated">
              <RouterLink to="/login" class="hover:text-[#181615] transition-colors">تسجيل الدخول</RouterLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[rgba(24,22,21,0.08)] pt-6 text-xs text-[#625D58] sm:flex-row sm:items-center">
        <p>© 2026 أوريليا لمستحضرات التجميل. جميع الحقوق محفوظة.</p>
        <p>شحن مجاني للطلبات بقيمة 350 ر.س فأكثر · الدفع عند الاستلام أو بالبطاقة</p>
      </div>
    </div>
  </footer>
</template>
