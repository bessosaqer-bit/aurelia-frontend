<script setup>
import { Bell, CheckCheck } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useNotificationsStore } from '@/src/stores/notifications.js';

const notificationsStore = useNotificationsStore();
const filter = ref('all');

const categoryLabels = {
  order: 'تحديث طلب',
  promo: 'عرض جديد',
  system: 'إشعار الحساب',
  stock: 'تنبيه مخزون',
};

const filteredList = computed(() => {
  if (filter.value === 'unread') {
    return notificationsStore.notifications.filter((n) => !n.read);
  }
  return notificationsStore.notifications;
});

function formatDateTime(iso) {
  return new Date(iso).toLocaleDateString('ar-SA', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

onMounted(() => {
  notificationsStore.fetchNotifications();
});
</script>

<template>
  <main class="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <div class="flex flex-col justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-3xl font-bold text-[#181615]">مركز الإشعارات</h1>
        <p class="mt-1 text-sm text-[#625D58]">
          متابعة فورية لحالات الطلبات، تحديثات الحساب، وإعلانات أوريليا الجديدة.
        </p>
      </div>

      <button
        v-if="notificationsStore.unreadCount > 0"
        type="button"
        @click="notificationsStore.markAllAsRead()"
        class="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-4 py-2 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED] whitespace-nowrap shrink-0"
      >
        <CheckCheck class="h-4 w-4 text-[#7A2E3A]" aria-hidden="true" />
        <span>تحديد الكل كمقروء</span>
      </button>
    </div>

    <!-- Filter Segmented Bar -->
    <div class="mt-6 flex items-center justify-between gap-4">
      <div class="inline-flex gap-1 rounded-xl bg-[#F3F1ED] p-1">
        <button
          type="button"
          @click="filter = 'all'"
          class="min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors"
          :class="filter === 'all' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          الكل ({{ notificationsStore.notifications.length }})
        </button>
        <button
          type="button"
          @click="filter = 'unread'"
          class="min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors"
          :class="filter === 'unread' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
        >
          غير مقروء ({{ notificationsStore.unreadCount }})
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="notificationsStore.loading" class="mt-6 space-y-3">
      <div v-for="n in 3" :key="n" class="h-24 animate-pulse rounded-xl bg-[#F3F1ED]" />
    </div>

    <!-- Empty -->
    <div
      v-else-if="filteredList.length === 0"
      class="mt-8 rounded-2xl border border-[rgba(24,22,21,0.08)] bg-[#F3F1ED] p-12 text-center"
    >
      <Bell class="mx-auto h-9 w-9 text-[#625D58]/60" aria-hidden="true" />
      <p class="mt-3 text-base font-semibold text-[#181615]">لا توجد إشعارات في هذا العرض</p>
      <p class="mt-1 text-sm text-[#625D58]">ستظهر هنا تنبيهات الطلبات والعروض فور وصولها.</p>
    </div>

    <!-- Notification List -->
    <ul v-else class="mt-6 space-y-3">
      <li
        v-for="item in filteredList"
        :key="item.id"
        class="rounded-xl border p-5 transition-colors"
        :class="
          item.read
            ? 'border-[rgba(24,22,21,0.08)] bg-white'
            : 'border-[#7A2E3A]/35 bg-[#F3F1ED]'
        "
      >
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#625D58]">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-[#181615]">{{ categoryLabels[item.category] }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ formatDateTime(item.createdAt) }}</span>
            <template v-if="!item.read">
              <span aria-hidden="true">·</span>
              <span class="font-semibold text-[#7A2E3A]">جديد</span>
            </template>
          </div>

          <button
            v-if="!item.read"
            type="button"
            @click="notificationsStore.markAsRead(item.id)"
            class="text-xs font-semibold text-[#7A2E3A] hover:underline"
          >
            تحديد كمقروء
          </button>
        </div>

        <h2 class="mt-2 text-base font-bold text-[#181615]">{{ item.title }}</h2>
        <p class="mt-1 text-sm leading-relaxed text-[#625D58]">{{ item.message }}</p>

        <div v-if="item.link" class="mt-3">
          <RouterLink
            :to="item.link"
            @click="notificationsStore.markAsRead(item.id)"
            class="text-xs font-semibold text-[#181615] underline decoration-[#7A2E3A]/40 underline-offset-4 hover:text-[#7A2E3A]"
          >
            الانتقال للتفاصيل
          </RouterLink>
        </div>
      </li>
    </ul>
  </main>
</template>
