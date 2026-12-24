<script setup>
import { Send, UserPlus } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useAuthStore } from '@/src/stores/auth.js';
import { useNotificationsStore } from '@/src/stores/notifications.js';
import { useToastStore } from '@/src/stores/toast.js';

const auth = useAuthStore();
const notificationsStore = useNotificationsStore();
const toast = useToastStore();

const users = ref([]);
const activity = ref([]);
const loading = ref(true);

// Create user form
const newName = ref('');
const newEmail = ref('');
const newPassword = ref('');
const newRole = ref('manager');
const creatingUser = ref(false);

// Broadcast notification form
const notifTitle = ref('');
const notifMessage = ref('');
const notifCategory = ref('promo');
const notifTarget = ref('all');
const sendingBroadcast = ref(false);

const roleLabels = {
  customer: 'مستخدم عادي (عميل)',
  manager: 'مدير متجر',
  admin: 'أدمن (مدير عام)',
};

async function loadAdminData() {
  loading.value = true;
  try {
    const [usersRes, actRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/activity'),
    ]);
    users.value = usersRes.data.users;
    activity.value = actRes.data.activity;
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadAdminData();
});

async function createUser() {
  creatingUser.value = true;
  try {
    const { data } = await api.post('/admin/users', {
      name: newName.value,
      email: newEmail.value,
      password: newPassword.value,
      role: newRole.value,
    });
    users.value.push(data.user);
    newName.value = '';
    newEmail.value = '';
    newPassword.value = '';
    toast.show(`تم إنشاء حساب ${data.user.name} بنجاح.`);
    await loadAdminData();
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    creatingUser.value = false;
  }
}

async function updateUserRole(user, nextRole) {
  try {
    const { data } = await api.patch(`/admin/users/${user.id}`, { role: nextRole });
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) users.value[idx] = data.user;
    toast.show(`تم تحديث دور ${user.name}.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

async function toggleUserActive(user) {
  try {
    const { data } = await api.patch(`/admin/users/${user.id}`, { active: !user.active });
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) users.value[idx] = data.user;
    toast.show(data.user.active ? `تم تفعيل حساب ${user.name}.` : `تم إيقاف حساب ${user.name}.`);
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  }
}

async function sendBroadcast() {
  sendingBroadcast.value = true;
  try {
    await notificationsStore.broadcastNotification({
      title: notifTitle.value,
      message: notifMessage.value,
      category: notifCategory.value,
      targetType: notifTarget.value === 'all' ? 'all' : 'role',
      targetValue: notifTarget.value === 'all' ? '*' : notifTarget.value,
    });
    notifTitle.value = '';
    notifMessage.value = '';
    toast.show('تم إرسال الإشعار إلى مركز إشعارات المستخدمين.');
    await loadAdminData();
  } catch (err) {
    toast.show(getApiErrorMessage(err), 'error');
  } finally {
    sendingBroadcast.value = false;
  }
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <div class="flex flex-col justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6 sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-semibold text-[#7A2E3A]">لوحة تحكم الأدمن (المدير العام)</p>
        <h1 class="mt-1 text-3xl font-bold text-[#181615]">إدارة المستخدمين والصلاحيات والإشعارات</h1>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <RouterLink
          to="/dashboard"
          class="inline-flex min-h-[40px] items-center rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A] whitespace-nowrap shrink-0"
        >
          لوحة التحكم العامة
        </RouterLink>
        <RouterLink
          to="/manager"
          class="inline-flex min-h-[40px] items-center rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-4 py-2 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED] whitespace-nowrap shrink-0"
        >
          الانتقال لإدارة الطلبات والمنتجات
        </RouterLink>
      </div>
    </div>

    <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Left: Create Account + Broadcast Notification -->
      <div class="space-y-6 lg:col-span-5">
        <form
          @submit.prevent="createUser"
          class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6"
        >
          <div class="flex items-center gap-2 text-base font-bold text-[#181615]">
            <UserPlus class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
            <h2>إنشاء حساب موظف أو عميل</h2>
          </div>

          <div class="mt-4 space-y-3.5">
            <div>
              <label class="block text-xs font-semibold text-[#181615]">الاسم</label>
              <input
                v-model="newName"
                type="text"
                required
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#181615]">البريد الإلكتروني</label>
              <input
                v-model="newEmail"
                type="email"
                required
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">كلمة المرور</label>
                <input
                  v-model="newPassword"
                  type="password"
                  minlength="8"
                  required
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الصلاحية</label>
                <select
                  v-model="newRole"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                >
                  <option value="manager">مدير متجر</option>
                  <option value="customer">مستخدم عادي</option>
                  <option value="admin">أدمن</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              :disabled="creatingUser"
              class="w-full min-h-[42px] rounded-lg bg-[#181615] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A2E3A]"
            >
              {{ creatingUser ? 'جاري الإنشاء...' : 'إضافة الحساب' }}
            </button>
          </div>
        </form>

        <!-- Broadcast Notification -->
        <form
          @submit.prevent="sendBroadcast"
          class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6"
        >
          <div class="flex items-center gap-2 text-base font-bold text-[#181615]">
            <Send class="h-5 w-5 text-[#7A2E3A]" aria-hidden="true" />
            <h2>بث إشعار لمركز الإشعارات</h2>
          </div>

          <div class="mt-4 space-y-3.5">
            <div>
              <label class="block text-xs font-semibold text-[#181615]">عنوان الإشعار</label>
              <input
                v-model="notifTitle"
                type="text"
                required
                placeholder="مثال: عرض نهاية الأسبوع على مجموعة الورد"
                class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-[#181615]">الفئة المستهدفة</label>
                <select
                  v-model="notifTarget"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                >
                  <option value="all">جميع المستخدمين</option>
                  <option value="customer">العملاء فقط</option>
                  <option value="manager">المدراء فقط</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-[#181615]">التصنيف</label>
                <select
                  v-model="notifCategory"
                  class="mt-1 h-10 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
                >
                  <option value="promo">عرض جديد</option>
                  <option value="system">تحديث نظام</option>
                  <option value="stock">تنبيه مخزون</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#181615]">نص الإشعار</label>
              <textarea
                v-model="notifMessage"
                rows="3"
                required
                class="mt-1 w-full rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] p-3 text-sm focus:border-[#7A2E3A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              :disabled="sendingBroadcast"
              class="w-full min-h-[42px] rounded-lg bg-[#7A2E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61232D]"
            >
              {{ sendingBroadcast ? 'جاري الإرسال...' : 'إرسال الإشعار الآن' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Right: Users Table & Activity Log -->
      <div class="space-y-6 lg:col-span-7">
        <section class="overflow-x-auto rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white">
          <div class="border-b border-[rgba(24,22,21,0.08)] px-6 py-4">
            <h2 class="text-base font-bold text-[#181615]">حسابات المستخدمين ({{ users.length }})</h2>
          </div>

          <div v-if="loading" class="p-6 text-sm text-[#625D58]">جاري تحميل الحسابات...</div>
          <table v-else class="w-full text-right text-sm">
            <thead class="bg-[#F3F1ED] text-xs font-semibold text-[#625D58]">
              <tr>
                <th class="px-5 py-3">المستخدم</th>
                <th class="px-5 py-3">الدور</th>
                <th class="px-5 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[rgba(24,22,21,0.07)]">
              <tr v-for="u in users" :key="u.id">
                <td class="px-5 py-3.5">
                  <p class="font-semibold text-[#181615]">{{ u.name }}</p>
                  <p class="text-xs text-[#625D58]">{{ u.email }}</p>
                </td>
                <td class="px-5 py-3.5">
                  <select
                    v-if="u.id !== auth.user?.id"
                    :value="u.role"
                    @change="updateUserRole(u, $event.target.value)"
                    aria-label="تغيير الدور"
                    class="h-9 rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-2.5 text-xs font-semibold text-[#181615]"
                  >
                    <option value="customer">مستخدم عادي</option>
                    <option value="manager">مدير</option>
                    <option value="admin">أدمن</option>
                  </select>
                  <span v-else class="text-xs font-semibold text-[#7A2E3A]">{{ roleLabels[u.role] }} (أنت)</span>
                </td>
                <td class="px-5 py-3.5">
                  <button
                    v-if="u.id !== auth.user?.id"
                    type="button"
                    @click="toggleUserActive(u)"
                    class="text-xs font-semibold underline underline-offset-4"
                    :class="u.active ? 'text-[#181615]' : 'text-[#7A2E3A]'"
                  >
                    {{ u.active ? 'نشط (إيقاف)' : 'موقوف (تفعيل)' }}
                  </button>
                  <span v-else class="text-xs text-[#625D58]">نشط</span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- Audit Activity Log -->
        <section class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6">
          <h2 class="text-base font-bold text-[#181615]">سجل نشاط النظام</h2>
          <ul class="mt-4 divide-y divide-[rgba(24,22,21,0.07)] text-sm">
            <li v-for="entry in activity.slice(0, 10)" :key="entry.id" class="py-3">
              <div class="flex items-center justify-between gap-2 text-xs text-[#625D58]">
                <span class="font-semibold text-[#181615]">{{ entry.actorName }}</span>
                <span class="font-mono-num">{{ new Date(entry.createdAt).toLocaleTimeString('ar-SA') }}</span>
              </div>
              <p class="mt-1 text-xs text-[#625D58]">{{ entry.action }}</p>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
