<script setup>
import { Globe, Menu, ShoppingBag, X } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import BrandLogo from '@/src/components/BrandLogo.vue';
import { useAuthStore } from '@/src/stores/auth.js';
import { useCartStore } from '@/src/stores/cart.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';

const route = useRoute();
const auth = useAuthStore();
const cart = useCartStore();
const notifications = useNotificationsStore();
const prefs = usePreferencesStore();

const mobileOpen = ref(false);

const workspaceLink = computed(() => {
  if (auth.isAdmin || auth.isManager) return { to: '/dashboard', label: prefs.t('navDashboard') };
  return { to: '/offers', label: prefs.t('navOffers') };
});

const accountLink = computed(() => {
  if (auth.isAuthenticated) return { to: '/profile', label: prefs.t('navProfile') };
  return { to: '/login', label: prefs.t('navLogin') };
});

const notificationsLabel = computed(() => {
  if (auth.isAuthenticated && notifications.unreadCount > 0) {
    return `${prefs.t('navNotifications')} (${notifications.unreadCount})`;
  }
  return prefs.t('navNotifications');
});

function isActive(path) {
  if (path === '/') return route.path === '/';
  if (path === '/dashboard') {
    return route.path.startsWith('/dashboard') || route.path.startsWith('/manager') || route.path.startsWith('/admin');
  }
  return route.path.startsWith(path);
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-[rgba(24,22,21,0.09)] bg-[#FAF9F7]/95 backdrop-blur-sm">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
      <!-- Zone 1: Brand Logo -->
      <RouterLink
        to="/"
        class="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A] rounded"
      >
        <BrandLogo :wordmark="prefs.t('brandName')" :submark="prefs.t('brandSub')" />
      </RouterLink>

      <!-- Zone 2: concise single-line nav links -->
      <nav class="hidden lg:flex items-center gap-4 text-[13px] font-medium text-[#625D58]">
        <RouterLink
          to="/"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ prefs.t('navHome') }}
        </RouterLink>

        <RouterLink
          to="/shop"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/shop') || isActive('/product')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ prefs.t('navShop') }}
        </RouterLink>

        <RouterLink
          to="/skin-analyzer"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/skin-analyzer')
              ? 'border-[#7A2E3A] text-[#7A2E3A]'
              : 'border-transparent text-[#7A2E3A]/90 hover:border-[#7A2E3A]/40 hover:text-[#7A2E3A]'
          "
        >
          {{ prefs.t('navSkinAi') }}
        </RouterLink>

        <RouterLink
          to="/virtual-try-on"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/virtual-try-on')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ prefs.t('navTryOn') }}
        </RouterLink>

        <RouterLink
          to="/beauty-advisor"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/beauty-advisor')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ prefs.t('navAdvisor') }}
        </RouterLink>

        <RouterLink
          to="/about"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/about')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ prefs.t('navAbout') }}
        </RouterLink>

        <RouterLink
          to="/notifications"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/notifications')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ notificationsLabel }}
        </RouterLink>

        <RouterLink
          :to="workspaceLink.to"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive(workspaceLink.to)
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ workspaceLink.label }}
        </RouterLink>

        <RouterLink
          :to="accountLink.to"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive(accountLink.to)
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          {{ accountLink.label }}
        </RouterLink>
      </nav>

      <!-- Zone 3: 1 primary action -->
      <div class="flex items-center gap-3 shrink-0">
        <button
          type="button"
          @click="cart.openDrawer()"
          class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#61232D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A] focus-visible:ring-offset-2"
        >
          <ShoppingBag class="h-4 w-4" aria-hidden="true" />
          <span>{{ prefs.t('bag') }}</span>
          <span class="font-mono-num">({{ cart.itemCount }})</span>
        </button>

        <button
          type="button"
          @click="mobileOpen = !mobileOpen"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[rgba(24,22,21,0.12)] text-[#181615] lg:hidden"
          :aria-expanded="mobileOpen"
          :aria-label="prefs.t('navMenu')"
        >
          <X v-if="mobileOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Panel -->
    <div
      v-if="mobileOpen"
      class="border-t border-[rgba(24,22,21,0.09)] bg-[#FAF9F7] px-4 py-4 lg:hidden"
    >
      <nav class="flex flex-col gap-2 text-sm font-medium text-[#181615]">
        <RouterLink to="/" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          {{ prefs.t('navHome') }}
        </RouterLink>
        <RouterLink to="/shop" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          {{ prefs.t('navShop') }}
        </RouterLink>
        <RouterLink to="/skin-analyzer" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 font-semibold text-[#7A2E3A] hover:bg-[#F3F1ED]">
          {{ prefs.t('trySkinAnalyzer') }}
        </RouterLink>
        <RouterLink to="/virtual-try-on" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          {{ prefs.t('virtualTryOnTitle') }}
        </RouterLink>
        <RouterLink to="/beauty-advisor" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          {{ prefs.t('beautyAdvisorTitle') }}
        </RouterLink>
        <RouterLink to="/about" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          {{ prefs.t('navAbout') }}
        </RouterLink>
        <RouterLink to="/notifications" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          {{ notificationsLabel }}
        </RouterLink>
        <RouterLink
          :to="workspaceLink.to"
          @click="mobileOpen = false"
          class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]"
        >
          {{ workspaceLink.label }}
        </RouterLink>
        <RouterLink
          :to="accountLink.to"
          @click="mobileOpen = false"
          class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]"
        >
          {{ accountLink.label }}
        </RouterLink>

        <!-- Fallback currency & language controls when announcement bar is dismissed -->
        <div class="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(24,22,21,0.08)] pt-3">
          <div class="inline-flex items-center rounded-md border border-[rgba(24,22,21,0.14)] bg-white p-0.5 text-xs font-semibold">
            <button
              type="button"
              @click="prefs.setCurrency('ILS')"
              class="rounded px-2.5 py-1.5 transition-colors"
              :class="prefs.currency === 'ILS' ? 'bg-[#181615] text-white' : 'text-[#625D58]'"
            >
              ₪ ILS
            </button>
            <button
              type="button"
              @click="prefs.setCurrency('USD')"
              class="rounded px-2.5 py-1.5 transition-colors"
              :class="prefs.currency === 'USD' ? 'bg-[#181615] text-white' : 'text-[#625D58]'"
            >
              $ USD
            </button>
          </div>

          <button
            type="button"
            @click="prefs.toggleLang()"
            class="inline-flex items-center gap-1.5 rounded-md border border-[rgba(24,22,21,0.14)] bg-white px-3 py-1.5 text-xs font-semibold text-[#181615]"
          >
            <Globe class="h-3.5 w-3.5 text-[#7A2E3A]" aria-hidden="true" />
            <span>{{ prefs.lang === 'ar' ? 'English' : 'العربية' }}</span>
          </button>
        </div>
      </nav>
    </div>
  </header>
</template>
