import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/src/stores/auth.js';
import AboutView from '@/src/views/AboutView.vue';
import AdminDashboardView from '@/src/views/AdminDashboardView.vue';
import AuthView from '@/src/views/AuthView.vue';
import BeautyAdvisorView from '@/src/views/BeautyAdvisorView.vue';
import CheckoutView from '@/src/views/CheckoutView.vue';
import DashboardView from '@/src/views/DashboardView.vue';
import HomeView from '@/src/views/HomeView.vue';
import ManagerDashboardView from '@/src/views/ManagerDashboardView.vue';
import NotificationsView from '@/src/views/NotificationsView.vue';
import OffersView from '@/src/views/OffersView.vue';
import ProductDetailView from '@/src/views/ProductDetailView.vue';
import ProfileView from '@/src/views/ProfileView.vue';
import ShopView from '@/src/views/ShopView.vue';
import SkinAnalyzerView from '@/src/views/SkinAnalyzerView.vue';
import VirtualTryOnView from '@/src/views/VirtualTryOnView.vue';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/shop', name: 'shop', component: ShopView },
    { path: '/offers', name: 'offers', component: OffersView },
    { path: '/skin-analyzer', name: 'skin-analyzer', component: SkinAnalyzerView },
    { path: '/virtual-try-on', name: 'virtual-try-on', component: VirtualTryOnView },
    { path: '/beauty-advisor', name: 'beauty-advisor', component: BeautyAdvisorView },
    { path: '/about', name: 'about', component: AboutView },
    { path: '/product/:id', name: 'product-detail', component: ProductDetailView },
    { path: '/checkout', name: 'checkout', component: CheckoutView },
    { path: '/login', name: 'login', component: AuthView },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true },
    },
    {
      path: '/notifications',
      name: 'notifications',
      component: NotificationsView,
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true, roles: ['manager', 'admin'] },
    },
    {
      path: '/manager',
      name: 'manager',
      component: ManagerDashboardView,
      meta: { requiresAuth: true, roles: ['manager', 'admin'] },
    },
    {
      path: '/admin',
      name: 'admin',
      component: AdminDashboardView,
      meta: { requiresAuth: true, roles: ['admin'] },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  const allowedRoles = to.meta.roles;
  if (allowedRoles && (!auth.user || !allowedRoles.includes(auth.user.role))) {
    return { name: 'home' };
  }
  return true;
});

export default router;
