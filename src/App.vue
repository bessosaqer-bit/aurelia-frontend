<script setup>
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import AppFooter from '@/src/components/AppFooter.vue';
import AppHeader from '@/src/components/AppHeader.vue';
import CartDrawer from '@/src/components/CartDrawer.vue';
import ToastNotice from '@/src/components/ToastNotice.vue';
import { useAuthStore } from '@/src/stores/auth.js';
import { useProductsStore } from '@/src/stores/products.js';

const auth = useAuthStore();
const productsStore = useProductsStore();

onMounted(() => {
  auth.fetchSetupStatus();
  productsStore.fetchProducts();
});
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#FAF9F7] text-[#181615]">
    <AppHeader />
    <div class="flex-1">
      <RouterView />
    </div>
    <AppFooter />
    <CartDrawer />
    <ToastNotice />
  </div>
</template>
