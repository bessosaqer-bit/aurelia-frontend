<script setup>
import { Globe } from 'lucide-vue-next';
import { RouterLink } from 'vue-router';
import BrandLogo from '@/src/components/BrandLogo.vue';
import SocialBrandIcon from '@/src/components/SocialBrandIcon.vue';
import { useAuthStore } from '@/src/stores/auth.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';

const auth = useAuthStore();
const prefs = usePreferencesStore();

const socialLinks = [
  { platform: 'instagram', label: 'Instagram', href: 'https://instagram.com' },
  { platform: 'tiktok', label: 'TikTok', href: 'https://tiktok.com' },
  { platform: 'snapchat', label: 'Snapchat', href: 'https://snapchat.com' },
  { platform: 'x', label: 'X', href: 'https://x.com' },
  { platform: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/970594118960' },
];
</script>

<template>
  <footer class="mt-20 border-t border-[rgba(24,22,21,0.09)] bg-[#F3F1ED]">
    <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-4">
        <div class="md:col-span-2">
          <BrandLogo :wordmark="prefs.t('brandName')" :submark="prefs.t('brandSub')" size="lg" />
          <p class="mt-3 max-w-md text-sm leading-relaxed text-[#625D58]">
            {{ prefs.t('footerTagline') }}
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
            {{ prefs.t('footerAddressLabel') }}
            <span class="font-mono-num font-semibold text-[#181615]" dir="ltr">0594118960</span>
          </p>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-[#181615]">{{ prefs.t('footerStoreLinks') }}</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#625D58]">
            <li>
              <RouterLink to="/shop" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerAllProducts') }}</RouterLink>
            </li>
            <li>
              <RouterLink to="/skin-analyzer" class="hover:text-[#7A2E3A] font-medium text-[#7A2E3A] transition-colors">{{ prefs.t('trySkinAnalyzer') }}</RouterLink>
            </li>
            <li>
              <RouterLink to="/virtual-try-on" class="hover:text-[#181615] transition-colors">{{ prefs.t('virtualTryOnTitle') }}</RouterLink>
            </li>
            <li>
              <RouterLink to="/beauty-advisor" class="hover:text-[#181615] transition-colors">{{ prefs.t('beautyAdvisorTitle') }}</RouterLink>
            </li>
            <li>
              <RouterLink to="/notifications" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerNotifications') }}</RouterLink>
            </li>
            <li>
              <RouterLink to="/profile" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerProfile') }}</RouterLink>
            </li>
            <li>
              <RouterLink to="/checkout" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerCheckout') }}</RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-[#181615]">{{ prefs.t('footerOffersLinks') }}</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#625D58]">
            <li>
              <RouterLink to="/about" class="hover:text-[#181615] transition-colors">
                {{ prefs.t('navAbout') }}
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/offers" class="hover:text-[#181615] transition-colors">
                {{ prefs.t('offersCoupons') }}
              </RouterLink>
            </li>
            <li v-if="auth.isManager">
              <RouterLink to="/manager" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerManager') }}</RouterLink>
            </li>
            <li v-if="auth.isAdmin">
              <RouterLink to="/admin" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerAdmin') }}</RouterLink>
            </li>
            <li v-if="!auth.isAuthenticated">
              <RouterLink to="/login" class="hover:text-[#181615] transition-colors">{{ prefs.t('footerLogin') }}</RouterLink>
            </li>
          </ul>

          <div class="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              @click="prefs.toggleCurrency()"
              class="inline-flex items-center gap-1 rounded-md border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-semibold text-[#181615] transition-colors hover:border-[#7A2E3A]"
              :aria-label="prefs.t('switchCurrency')"
            >
              <span class="font-mono-num">{{ prefs.currency === 'ILS' ? '₪ ILS' : '$ USD' }}</span>
            </button>
            <button
              type="button"
              @click="prefs.toggleLang()"
              class="inline-flex items-center gap-1.5 rounded-md border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-semibold text-[#181615] transition-colors hover:border-[#7A2E3A]"
              :aria-label="prefs.t('switchLang')"
            >
              <Globe class="h-3.5 w-3.5 text-[#7A2E3A]" aria-hidden="true" />
              <span>{{ prefs.lang === 'ar' ? 'EN' : 'عربي' }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[rgba(24,22,21,0.08)] pt-6 text-xs text-[#625D58] sm:flex-row sm:items-center">
        <p>{{ prefs.t('footerRights') }}</p>
        <p>{{ prefs.t('footerShippingNote', { amount: prefs.formatPrice(350) }) }}</p>
      </div>
    </div>
  </footer>
</template>
