import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, getApiErrorMessage, registerTokenProvider } from '@/src/services/api.js';

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const token = ref(null);
  const adminClaimed = ref(true);
  const passcodeConfigured = ref(false);
  const setupLoaded = ref(false);
  const setupError = ref(null);
  const loading = ref(false);

  registerTokenProvider(() => token.value);

  const isAuthenticated = computed(() => Boolean(user.value && token.value));
  const role = computed(() => user.value?.role ?? 'guest');
  const isGuest = computed(() => !isAuthenticated.value);
  const isCustomer = computed(() => role.value === 'customer');
  const isManager = computed(() => role.value === 'manager' || role.value === 'admin');
  const isAdmin = computed(() => role.value === 'admin');

  const roleLabel = computed(() => {
    if (!isAuthenticated.value) return 'زائر';
    if (user.value?.role === 'admin') return 'أدمن (مدير عام)';
    if (user.value?.role === 'manager') return 'مدير متجر';
    return 'مستخدم عادي (عميل)';
  });

  async function fetchSetupStatus() {
    setupError.value = null;
    try {
      const { data } = await api.get('/auth/setup-status');
      if (typeof data?.adminClaimed !== 'boolean' || typeof data?.passcodeConfigured !== 'boolean') {
        throw new Error('استجابة غير صالحة من خادم الباك إند.');
      }
      adminClaimed.value = data.adminClaimed;
      passcodeConfigured.value = data.passcodeConfigured;
    } catch (err) {
      setupError.value = getApiErrorMessage(
        err,
        'تعذر الاتصال بخادم الباك إند للتحقق من حالة تفعيل الأدمن الأول.'
      );
    } finally {
      setupLoaded.value = true;
    }
  }

  async function login(email, password) {
    loading.value = true;
    try {
      const { data } = await api.post('/auth/login', { email, password });
      token.value = data.token;
      user.value = data.user;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    } finally {
      loading.value = false;
    }
  }

  async function register(payload) {
    loading.value = true;
    try {
      const { data } = await api.post('/auth/register', payload);
      token.value = data.token;
      user.value = data.user;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    } finally {
      loading.value = false;
    }
  }

  async function bootstrapAdmin(payload) {
    loading.value = true;
    try {
      const { data } = await api.post('/auth/bootstrap-admin', payload);
      token.value = data.token;
      user.value = data.user;
      adminClaimed.value = true;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    } finally {
      loading.value = false;
    }
  }

  async function loginWithAdminPasscode(passcode) {
    loading.value = true;
    try {
      const { data } = await api.post('/auth/admin-passcode', { passcode });
      token.value = data.token;
      user.value = data.user;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile(payload) {
    loading.value = true;
    try {
      const { data } = await api.put('/profile', payload);
      user.value = data.user;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    } finally {
      loading.value = false;
    }
  }

  async function updatePassword(currentPassword, newPassword) {
    loading.value = true;
    try {
      await api.put('/profile/password', { currentPassword, newPassword });
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    } finally {
      loading.value = false;
    }
  }

  function isWishlisted(productId) {
    return Boolean(user.value?.wishlist?.includes(productId));
  }

  async function toggleWishlist(productId) {
    if (!isAuthenticated.value) {
      throw new Error('يرجى تسجيل الدخول لحفظ المستحضرات في قائمة المفضلة.');
    }
    try {
      const { data } = await api.put('/profile/wishlist', { productId });
      user.value = data.user;
      return data.saved;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  function logout() {
    user.value = null;
    token.value = null;
  }

  return {
    user,
    token,
    adminClaimed,
    passcodeConfigured,
    setupLoaded,
    setupError,
    loading,
    isAuthenticated,
    role,
    isGuest,
    isCustomer,
    isManager,
    isAdmin,
    roleLabel,
    fetchSetupStatus,
    login,
    register,
    bootstrapAdmin,
    loginWithAdminPasscode,
    updateProfile,
    updatePassword,
    isWishlisted,
    toggleWishlist,
    logout,
  };
});
