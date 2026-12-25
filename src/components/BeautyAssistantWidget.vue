<script setup>
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-vue-next';
import { computed, nextTick, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getApiErrorMessage } from '@/src/services/api.js';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useToastStore } from '@/src/stores/toast.js';

const prefs = usePreferencesStore();
const cart = useCartStore();
const toast = useToastStore();

const isAr = computed(() => prefs.lang === 'ar');
const open = ref(false);
const draft = ref('');
const sending = ref(false);
const errorText = ref('');
const messagesEnd = ref(null);

const messages = ref([{ id: 'welcome', role: 'assistant', text: '', products: [] }]);

function getWelcomeText() {
  return isAr.value
    ? 'أهلاً بك في أوريليا. اسأليني عن أي منتج أو روتين بشرة أو درجة مكياج، وسأقترح لك الأنسب فوراً.'
    : 'Welcome to Aurélia. Ask me about any product, skincare routine, or makeup shade for instant suggestions.';
}

const quickPrompts = computed(() =>
  isAr.value
    ? [
        'أفضل روتين لبشرة مختلطة',
        'درجة أحمر شفاه للبشرة الحنطية',
        'ما تفاصيل الشحن وكوبون الخصم؟',
      ]
    : [
        'Best routine for combination skin',
        'Lipstick shade for warm skin',
        'Free shipping & promo code info',
      ]
);

async function scrollToBottom() {
  await nextTick();
  messagesEnd.value?.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function resetChat() {
  messages.value = [{ id: 'welcome', role: 'assistant', text: '', products: [] }];
  errorText.value = '';
}

async function sendMessage(presetText = '') {
  const content = String(presetText || draft.value).trim();
  if (!content || sending.value) return;

  draft.value = '';
  errorText.value = '';
  messages.value.push({
    id: `u-${Date.now()}`,
    role: 'user',
    text: content,
    products: [],
  });
  await scrollToBottom();

  sending.value = true;
  try {
    const history = messages.value
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const { data } = await api.post(
      '/ai/beauty-assistant',
      { messages: history, lang: prefs.lang },
      { timeout: 45000 }
    );

    messages.value.push({
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: data.reply || '',
      products: Array.isArray(data.products) ? data.products : [],
    });
    await scrollToBottom();
  } catch (err) {
    errorText.value = getApiErrorMessage(
      err,
      isAr.value ? 'تعذّر إرسال الرسالة الآن. حاولي مجدداً.' : 'Could not send message right now. Please retry.'
    );
  } finally {
    sending.value = false;
  }
}

function addProduct(prod) {
  cart.addItem(prod, 1);
  toast.show(isAr.value ? `تمت إضافة ${prod.name} للحقيبة.` : `${prod.name} added to bag.`);
}
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed bottom-5 z-50"
      :class="prefs.isRtl ? 'left-5' : 'right-5'"
    >
      <!-- Chat Drawer -->
      <section
        v-if="open"
        aria-label="Personal Beauty Assistant"
        class="mb-3 flex h-[500px] max-h-[75vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] shadow-2xl"
      >
        <!-- Header -->
        <header class="flex items-center justify-between border-b border-[rgba(24,22,21,0.1)] bg-[#181615] px-4 py-3 text-[#FAF9F7]">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#9C7A4C]/25 text-[#D6B98C]">
              <Sparkles class="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 class="text-xs font-bold leading-tight">{{ prefs.t('beautyAssistantTitle') }}</h2>
              <p class="text-[10px] text-[#FAF9F7]/70">
                {{ isAr ? 'أوريليا · إجابات فورية مخصصة' : 'Aurélia · Instant tailored help' }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button
              type="button"
              @click="resetChat"
              :title="isAr ? 'محادثة جديدة' : 'New chat'"
              class="inline-flex h-7 w-7 items-center justify-center rounded text-[#FAF9F7]/70 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              @click="open = false"
              :aria-label="isAr ? 'إغلاق المساعد' : 'Close assistant'"
              class="inline-flex h-7 w-7 items-center justify-center rounded text-[#FAF9F7]/70 hover:bg-white/10 hover:text-white"
            >
              <X class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <!-- Messages -->
        <div class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="flex flex-col"
            :class="msg.role === 'user' ? 'items-end' : 'items-start'"
          >
            <div
              class="max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
              :class="
                msg.role === 'user'
                  ? 'bg-[#7A2E3A] text-white'
                  : 'border border-[rgba(24,22,21,0.09)] bg-white text-[#181615]'
              "
            >
              {{ msg.id === 'welcome' ? getWelcomeText() : msg.text }}
            </div>

            <!-- Embedded catalog suggestions -->
            <div v-if="msg.products?.length" class="mt-2 w-[92%] space-y-2">
              <div
                v-for="prod in msg.products"
                :key="prod.id"
                class="flex items-center justify-between gap-2.5 rounded-lg border border-[rgba(24,22,21,0.09)] bg-white p-2"
              >
                <div class="flex min-w-0 items-center gap-2">
                  <img
                    v-if="prod.imageUrl || prod.image"
                    :src="prod.imageUrl || prod.image"
                    :alt="prod.name"
                    referrerPolicy="no-referrer"
                    class="h-10 w-10 shrink-0 rounded object-cover bg-[#F3F1ED]"
                  />
                  <div class="min-w-0">
                    <RouterLink
                      :to="`/product/${prod.id}`"
                      @click="open = false"
                      class="block truncate text-[11px] font-bold text-[#181615] hover:text-[#7A2E3A]"
                    >
                      {{ prod.name }}
                    </RouterLink>
                    <p class="font-mono-num text-[10px] text-[#625D58]">{{ prefs.formatPrice(prod.price) }}</p>
                  </div>
                </div>
                <button
                  type="button"
                  @click="addProduct(prod)"
                  class="inline-flex h-7 shrink-0 items-center gap-1 rounded bg-[#181615] px-2 text-[10px] font-semibold text-white hover:bg-[#7A2E3A]"
                >
                  <ShoppingBag class="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="sending" class="flex items-center gap-2 text-xs text-[#625D58]">
            <Loader2 class="h-3.5 w-3.5 animate-spin text-[#7A2E3A]" aria-hidden="true" />
            <span>{{ isAr ? 'جارٍ صياغة الرد...' : 'Thinking...' }}</span>
          </div>

          <div
            v-if="errorText"
            class="flex items-start gap-2 rounded-lg border border-[#7A2E3A]/25 bg-[#7A2E3A]/5 px-3 py-2 text-[11px] text-[#61232D]"
          >
            <AlertCircle class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7A2E3A]" aria-hidden="true" />
            <span>{{ errorText }}</span>
          </div>

          <!-- Quick Starter Chips when chat just started -->
          <div v-if="messages.length === 1 && !sending" class="flex flex-wrap gap-1.5 pt-1">
            <button
              v-for="p in quickPrompts"
              :key="p"
              type="button"
              @click="sendMessage(p)"
              class="rounded-md border border-[rgba(24,22,21,0.14)] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#181615] transition-colors hover:border-[#7A2E3A] hover:text-[#7A2E3A]"
            >
              {{ p }}
            </button>
          </div>

          <div ref="messagesEnd" />
        </div>

        <!-- Input Bar -->
        <form
          @submit.prevent="sendMessage()"
          class="flex items-center gap-2 border-t border-[rgba(24,22,21,0.09)] bg-white p-3"
        >
          <input
            v-model="draft"
            type="text"
            maxlength="500"
            :placeholder="isAr ? 'اكتبي سؤالك...' : 'Ask a beauty question...'"
            class="h-10 flex-1 rounded-lg border border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] px-3 text-xs text-[#181615] focus:border-[#7A2E3A] focus:outline-none"
          />
          <button
            type="submit"
            :disabled="sending || !draft.trim()"
            :aria-label="isAr ? 'إرسال' : 'Send'"
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#7A2E3A] text-white transition-colors hover:bg-[#61232D] disabled:opacity-50"
          >
            <Send class="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>

      <!-- Floating Launcher Button -->
      <button
        type="button"
        @click="open = !open"
        :aria-expanded="open"
        class="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#181615] px-5 py-3 text-xs font-semibold text-[#FAF9F7] shadow-lg transition-colors hover:bg-[#7A2E3A]"
      >
        <X v-if="open" class="h-4 w-4" aria-hidden="true" />
        <MessageCircle v-else class="h-4 w-4 text-[#D6B98C]" aria-hidden="true" />
        <span class="hidden sm:inline">{{ prefs.t('beautyAssistantLauncher') }}</span>
      </button>
    </div>
  </Teleport>
</template>
