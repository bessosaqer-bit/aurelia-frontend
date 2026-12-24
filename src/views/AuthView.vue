<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/src/stores/auth.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { useToastStore } from '@/src/stores/toast.js';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const notifications = useNotificationsStore();
const toast = useToastStore();

const mode = ref('login');
const error = ref(null);

// Login
const loginEmail = ref('');
const loginPassword = ref('');

// Register (Customer)
const regName = ref('');
const regEmail = ref('');
const regPassword = ref('');
const regPhone = ref('');
const regCity = ref('الرياض');

// First-Run Admin Claim or Passcode
const adminName = ref('');
const adminEmail = ref('');
const adminPassword = ref('');
const adminPasscode = ref('');

onMounted(async () => {
  await auth.fetchSetupStatus();
  if (!auth.adminClaimed && !auth.passcodeConfigured) {
    mode.value = 'login';
  }
});

async function retrySetupStatus() {
  await auth.fetchSetupStatus();
  if (!auth.setupError && !auth.adminClaimed && !auth.passcodeConfigured) {
    mode.value = 'admin-setup';
  }
}

function redirectAfterAuth() {
  const target = typeof route.query.redirect === 'string' ? route.query.redirect : '';
  if (target) {
    router.push(target);
    return;
  }
  if (auth.isAdmin || auth.isManager) {
    router.push('/dashboard');
  } else {
    router.push('/profile');
  }
}

async function handleLogin() {
  error.value = null;
  try {
    await auth.login(loginEmail.value, loginPassword.value);
    await notifications.fetchNotifications();
    toast.show(`مرحباً بك، ${auth.user?.name}`);
    redirectAfterAuth();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'تعذر تسجيل الدخول.';
  }
}

async function handleRegister() {
  error.value = null;
  try {
    await auth.register({
      name: regName.value,
      email: regEmail.value,
      password: regPassword.value,
      phone: regPhone.value,
      city: regCity.value,
    });
    await notifications.fetchNotifications();
    toast.show('تم إنشاء حسابك الشخصي بنجاح.');
    redirectAfterAuth();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'تعذر إنشاء الحساب.';
  }
}

async function handleBootstrapAdmin() {
  error.value = null;
  try {
    await auth.bootstrapAdmin({
      name: adminName.value,
      email: adminEmail.value,
      password: adminPassword.value,
    });
    await notifications.fetchNotifications();
    toast.show('تم تفعيل حساب المدير العام (الأدمن) بنجاح.');
    router.push('/dashboard');
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'تعذر تفعيل حساب الأدمن.';
  }
}

async function handlePasscodeAdmin() {
  error.value = null;
  try {
    await auth.loginWithAdminPasscode(adminPasscode.value);
    await notifications.fetchNotifications();
    toast.show('تم الدخول إلى لوحة التحكم بنجاح.');
    router.push('/dashboard');
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'رمز الدخول غير صحيح.';
  }
}
</script>

<template>
  <main class="mx-auto max-w-xl px-4 py-12 sm:px-6">
    <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-7 sm:p-9">
      <h1 class="text-2xl font-bold text-[#181615]">حسابات أوريليا</h1>
      <p class="mt-1.5 text-sm text-[#625D58]">
        سجّلي الدخول للوصول إلى حسابك الشخصي، أو إنشاء حساب عميل، أو إدارة المتجر حسب صلاحيتك.
      </p>

      <!-- Mode Segmented Switch -->
      <div class="mt-6 flex flex-wrap gap-1 rounded-xl bg-[#F3F1ED] p-1">
        <button
          type="button"
          @click="mode = 'login'; error = null"
          class="flex-1 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
          :class="mode === 'login' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          تسجيل الدخول
        </button>
        <button
          type="button"
          @click="mode = 'register'; error = null"
          class="flex-1 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
          :class="mode === 'register' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          حساب عميل جديد
        </button>
        <button
          v-if="!auth.adminClaimed || auth.passcodeConfigured"
          type="button"
          @click="mode = 'admin-setup'; error = null"
          class="flex-1 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
          :class="mode === 'admin-setup' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          {{ auth.passcodeConfigured ? 'دخول الأدمن' : 'تفعيل الأدمن الأول' }}
        </button>
      </div>

      <div
        v-if="auth.setupError"
        class="mt-5 flex flex-col gap-3 rounded-lg border border-[#D97706]/35 bg-[#FAF9F7] px-4 py-3 text-xs leading-relaxed text-[#181615] sm:flex-row sm:items-center sm:justify-between"
      >
        <p>
          {{ auth.setupError }}
          تأكد من تشغيل الباك إند عبر <span class="font-mono-num font-semibold">npm run dev</span> (أو ضبط
          <span class="font-mono-num font-semibold">VITE_API_BASE_URL</span> لربط Laravel) ليظهر خيار تفعيل الأدمن الأول.
        </p>
        <button
          type="button"
          @click="retrySetupStatus"
          class="min-h-[34px] shrink-0 rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-3 py-1.5 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED] whitespace-nowrap"
        >
          إعادة التحقق
        </button>
      </div>

      <div
        v-if="error"
        class="mt-5 rounded-lg border border-[#7A2E3A]/30 bg-[#FAF9F7] px-4 py-3 text-sm text-[#7A2E3A]"
      >
        {{ error }}
      </div>

      <!-- Login Form -->
      <form v-if="mode === 'login'" @submit.prevent="handleLogin" class="mt-6 space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#181615]">البريد الإلكتروني</label>
          <input
            v-model="loginEmail"
            type="email"
            required
            placeholder="name@example.com"
            class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#181615]">كلمة المرور</label>
          <input
            v-model="loginPassword"
            type="password"
            required
            class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          :disabled="auth.loading"
          class="w-full min-h-[44px] rounded-lg bg-[#7A2E3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#61232D] disabled:opacity-60"
        >
          {{ auth.loading ? 'جاري التحقق...' : 'دخول إلى الحساب' }}
        </button>
      </form>

      <!-- Register Form (Customer) -->
      <form v-else-if="mode === 'register'" @submit.prevent="handleRegister" class="mt-6 space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#181615]">الاسم الكامل</label>
          <input
            v-model="regName"
            type="text"
            required
            class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#181615]">البريد الإلكتروني</label>
          <input
            v-model="regEmail"
            type="email"
            required
            class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
          />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="block text-xs font-semibold text-[#181615]">رقم الجوال</label>
            <input
              v-model="regPhone"
              type="tel"
              placeholder="05XXXXXXXX"
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#181615]">المدينة</label>
            <input
              v-model="regCity"
              type="text"
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#181615]">كلمة المرور (8 أحرف على الأقل)</label>
          <input
            v-model="regPassword"
            type="password"
            minlength="8"
            required
            class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          :disabled="auth.loading"
          class="w-full min-h-[44px] rounded-lg bg-[#7A2E3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#61232D] disabled:opacity-60"
        >
          {{ auth.loading ? 'جاري الإنشاء...' : 'إنشاء حساب شخصي' }}
        </button>
      </form>

      <!-- First-Run Admin Claim or Env Passcode -->
      <div v-else class="mt-6">
        <form v-if="auth.passcodeConfigured" @submit.prevent="handlePasscodeAdmin" class="space-y-4">
          <p class="text-xs leading-relaxed text-[#625D58]">
            أدخلي رمز الحماية الإداري (ADMIN_PASSCODE) للوصول المباشر إلى صلاحيات الأدمن.
          </p>
          <div>
            <label class="block text-xs font-semibold text-[#181615]">رمز الدخول الإداري</label>
            <input
              v-model="adminPasscode"
              type="password"
              required
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            :disabled="auth.loading"
            class="w-full min-h-[44px] rounded-lg bg-[#181615] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7A2E3A]"
          >
            تأكيد الدخول الإداري
          </button>
        </form>

        <form v-else @submit.prevent="handleBootstrapAdmin" class="space-y-4">
          <p class="rounded-lg bg-[#F3F1ED] p-3 text-xs leading-relaxed text-[#625D58]">
            إعداد أولي لمرة واحدة: عيّني حساب المدير العام (الأدمن) الأول للمتجر. بعد التفعيل يمكنك إنشاء حسابات المدراء والعملاء من لوحة الأدمن.
          </p>
          <div>
            <label class="block text-xs font-semibold text-[#181615]">اسم المدير العام</label>
            <input
              v-model="adminName"
              type="text"
              required
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#181615]">البريد الإلكتروني الإداري</label>
            <input
              v-model="adminEmail"
              type="email"
              required
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#181615]">كلمة المرور (8 أحرف على الأقل)</label>
            <input
              v-model="adminPassword"
              type="password"
              minlength="8"
              required
              class="mt-1.5 h-11 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3.5 text-sm focus:border-[#7A2E3A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            :disabled="auth.loading"
            class="w-full min-h-[44px] rounded-lg bg-[#181615] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7A2E3A]"
          >
            {{ auth.loading ? 'جاري التفعيل...' : 'تفعيل حساب الأدمن' }}
          </button>
        </form>
      </div>
    </div>
  </main>
</template>
