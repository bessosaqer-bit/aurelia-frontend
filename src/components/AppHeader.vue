<script setup>
import { Menu, ShoppingBag, X } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { useAuthStore } from '@/src/stores/auth.js';
import { useCartStore } from '@/src/stores/cart.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';

const route = useRoute();
const auth = useAuthStore();
const cart = useCartStore();
const notifications = useNotificationsStore();

const mobileOpen = ref(false);

const workspaceLink = computed(() => {
  if (auth.isAdmin || auth.isManager) return { to: '/dashboard', label: 'لوحة التحكم' };
  return { to: '/offers', label: 'العروض' };
});

const accountLink = computed(() => {
  if (auth.isAuthenticated) return { to: '/profile', label: 'حسابي' };
  return { to: '/login', label: 'دخول' };
});

const notificationsLabel = computed(() => {
  if (auth.isAuthenticated && notifications.unreadCount > 0) {
    return `الإشعارات (${notifications.unreadCount})`;
  }
  return 'الإشعارات';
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
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
      <!-- Zone 1: Single text element wordmark -->
      <RouterLink
        to="/"
        class="text-2xl font-bold tracking-tight text-[#181615] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A]"
      >
        أوريليا
      </RouterLink>

      <!-- Zone 2: concise single-line nav links -->
      <nav class="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#625D58]">
        <RouterLink
          to="/"
          class="py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2"
          :class="
            isActive('/')
              ? 'border-[#7A2E3A] text-[#181615]'
              : 'border-transparent hover:border-[#181615]/30 hover:text-[#181615]'
          "
        >
          الرئيسية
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
          المتجر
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
          من نحن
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
          <span>الحقيبة</span>
          <span class="font-mono-num">({{ cart.itemCount }})</span>
        </button>

        <button
          type="button"
          @click="mobileOpen = !mobileOpen"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[rgba(24,22,21,0.12)] text-[#181615] md:hidden"
          :aria-expanded="mobileOpen"
          aria-label="قائمة التنقل"
        >
          <X v-if="mobileOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Panel -->
    <div
      v-if="mobileOpen"
      class="border-t border-[rgba(24,22,21,0.09)] bg-[#FAF9F7] px-4 py-4 md:hidden"
    >
      <nav class="flex flex-col gap-2 text-sm font-medium text-[#181615]">
        <RouterLink to="/" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          الرئيسية
        </RouterLink>
        <RouterLink to="/shop" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          المتجر
        </RouterLink>
        <RouterLink to="/about" @click="mobileOpen = false" class="rounded-md px-3 py-2.5 hover:bg-[#F3F1ED]">
          من نحن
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
      </nav>
    </div>
  </header>
</template>
