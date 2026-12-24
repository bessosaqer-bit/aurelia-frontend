import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, getApiErrorMessage } from '@/src/services/api.js';

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref([]);
  const loading = ref(false);

  const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length);

  async function fetchNotifications() {
    loading.value = true;
    try {
      const { data } = await api.get('/notifications');
      notifications.value = data.notifications;
    } catch {
      notifications.value = [];
    } finally {
      loading.value = false;
    }
  }

  async function markAsRead(id) {
    const target = notifications.value.find((n) => n.id === id);
    if (target && !target.read) {
      target.read = true;
      try {
        await api.patch(`/notifications/${id}/read`);
      } catch {
        // Ignore silent failure
      }
    }
  }

  async function markAllAsRead() {
    notifications.value.forEach((n) => {
      n.read = true;
    });
    try {
      await api.post('/notifications/read-all');
    } catch {
      // Ignore silent failure
    }
  }

  async function broadcastNotification(payload) {
    try {
      await api.post('/notifications/broadcast', payload);
      await fetchNotifications();
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  function reset() {
    notifications.value = [];
  }

  return {
    notifications,
    loading,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    broadcastNotification,
    reset,
  };
});
