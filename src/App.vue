<script setup>
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import AnnouncementBar from '@/src/components/AnnouncementBar.vue';
import AppFooter from '@/src/components/AppFooter.vue';
import AppHeader from '@/src/components/AppHeader.vue';
import BeautyAssistantWidget from '@/src/components/BeautyAssistantWidget.vue';
import CartDrawer from '@/src/components/CartDrawer.vue';
import ToastNotice from '@/src/components/ToastNotice.vue';
import { useAuthStore } from '@/src/stores/auth.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';

const auth = useAuthStore();
const prefs = usePreferencesStore();
const productsStore = useProductsStore();

onMounted(() => {
  prefs.applyDocumentLocale();
  auth.fetchSetupStatus();
  productsStore.fetchProducts();
});
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#FAF9F7] text-[#181615]">
    <AnnouncementBar />
    <AppHeader />
    <div class="flex-1">
      <RouterView />
    </div>
    <AppFooter />
    <CartDrawer />
    <BeautyAssistantWidget />
    <ToastNotice />
  </div>
</template>
