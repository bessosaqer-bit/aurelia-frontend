<script setup>
import { Heart } from "lucide-vue-next";
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { useAuthStore } from "@/src/stores/auth.js";
import { useCartStore } from "@/src/stores/cart.js";
import { useToastStore } from "@/src/stores/toast.js";

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
  showCategory: {
    type: Boolean,
    default: true,
  },
});

const auth = useAuthStore();
const cart = useCartStore();
const toast = useToastStore();
const imageFailed = ref(false);

function handleQuickAdd() {
  if (props.product.stock <= 0) return;
  cart.addItem(props.product, 1);
  toast.show(`تمت إضافة "${props.product.name}" إلى الحقيبة.`);
}

async function handleWishlist() {
  try {
    const saved = await auth.toggleWishlist(props.product.id);
    toast.show(
      saved
        ? `تمت إضافة "${props.product.name}" إلى المفضلة.`
        : `تمت إزالة "${props.product.name}" من المفضلة.`,
    );
  } catch (err) {
    toast.show(
      err instanceof Error ? err.message : "تعذر تحديث المفضلة.",
      "error",
    );
  }
}
</script>

<template>
  <article
    class="group flex h-full flex-col justify-between rounded-xl border border-[rgba(24,22,21,0.09)] bg-[#FFFFFF] p-4 transition-transform duration-200 hover:-translate-y-0.5"
  >
    <div>
      <RouterLink
        :to="`/product/${product.id}`"
        class="block overflow-hidden rounded-lg bg-[#F3F1ED] aspect-[4/3]"
      >
        <img
          v-if="product.imageUrl && !imageFailed"
          :src="product.imageUrl"
          :alt="product.name"
          loading="lazy"
          referrerPolicy="no-referrer"
          @error="imageFailed = true"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <!-- Custom category-specific architectural packaging visual -->
        <div
          v-else
          class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F3F1ED] via-[#ECE8E1] to-[#E2DDD4] p-6 text-center"
        >
          <!-- Eye Care Roller / Vial -->
          <svg
            v-if="product.category === 'العناية بالعين'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="34" y="82" width="112" height="8" rx="2" fill="#D8D1C6" />
            <rect
              x="78"
              y="34"
              width="24"
              height="48"
              rx="12"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
            <circle cx="90" cy="24" r="6" fill="#9C7A4C" />
            <rect
              x="83"
              y="48"
              width="14"
              height="18"
              rx="2"
              fill="#7A2E3A"
              fill-opacity="0.14"
              stroke="#7A2E3A"
              stroke-width="1"
            />
          </svg>

          <!-- Cleansing & Masks Vessel -->
          <svg
            v-else-if="product.category === 'التنظيف والماسكات'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="30" y="82" width="120" height="8" rx="2" fill="#D8D1C6" />
            <rect
              x="64"
              y="42"
              width="52"
              height="40"
              rx="6"
              fill="#FAF9F7"
              stroke="#181615"
              stroke-width="1.4"
            />
            <rect x="61" y="30" width="58" height="12" rx="3" fill="#7A2E3A" />
            <line
              x1="74"
              y1="58"
              x2="106"
              y2="58"
              stroke="#9C7A4C"
              stroke-width="1.4"
            />
            <line
              x1="80"
              y1="65"
              x2="100"
              y2="65"
              stroke="#625D58"
              stroke-width="1"
            />
          </svg>

          <!-- Lip Care Stick / Balm -->
          <svg
            v-else-if="product.category === 'الشفاه'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="36" y="82" width="108" height="8" rx="2" fill="#D8D1C6" />
            <rect x="76" y="48" width="28" height="34" rx="3" fill="#181615" />
            <rect x="79" y="34" width="22" height="14" rx="2" fill="#9C7A4C" />
            <path
              d="M82 34 L82 22 C82 17 98 15 98 24 L98 34 Z"
              fill="#7A2E3A"
            />
          </svg>

          <!-- Serum Dropper Bottle -->
          <svg
            v-else-if="product.category === 'السيروم'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="32" y="82" width="116" height="8" rx="2" fill="#D8D1C6" />
            <rect
              x="72"
              y="40"
              width="36"
              height="42"
              rx="5"
              fill="#9C7A4C"
              fill-opacity="0.22"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
            <rect x="82" y="28" width="16" height="12" rx="2" fill="#181615" />
            <rect x="85" y="14" width="10" height="14" rx="5" fill="#7A2E3A" />
            <rect x="78" y="52" width="24" height="18" rx="2" fill="#FAF9F7" />
          </svg>

          <!-- Fragrance & Body Mist / Oil Flacon -->
          <svg
            v-else-if="product.category === 'العطور والانتعاش'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="32" y="82" width="116" height="8" rx="2" fill="#D8D1C6" />
            <rect
              x="68"
              y="36"
              width="44"
              height="46"
              rx="8"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
            <rect x="81" y="20" width="18" height="16" rx="2" fill="#9C7A4C" />
            <circle
              cx="90"
              cy="59"
              r="10"
              stroke="#7A2E3A"
              stroke-width="1.3"
            />
          </svg>

          <!-- Face Makeup: Foundation Bottle & Compact -->
          <svg
            v-else-if="product.category === 'مكياج الوجه'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="28" y="82" width="124" height="8" rx="2" fill="#D8D1C6" />
            <rect
              x="64"
              y="34"
              width="30"
              height="48"
              rx="4"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
            <rect x="71" y="20" width="16" height="14" rx="2" fill="#181615" />
            <rect x="76" y="13" width="6" height="7" rx="1" fill="#9C7A4C" />
            <circle
              cx="114"
              cy="64"
              r="18"
              fill="#7A2E3A"
              fill-opacity="0.14"
              stroke="#7A2E3A"
              stroke-width="1.4"
            />
            <circle
              cx="114"
              cy="64"
              r="10"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1"
            />
          </svg>

          <!-- Eye Makeup: Mascara Wand & Eyeshadow Palette -->
          <svg
            v-else-if="product.category === 'مكياج العيون'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="26" y="82" width="128" height="8" rx="2" fill="#D8D1C6" />
            <rect x="52" y="42" width="52" height="40" rx="4" fill="#181615" />
            <rect x="58" y="49" width="12" height="26" rx="2" fill="#FAF9F7" />
            <rect x="72" y="49" width="12" height="26" rx="2" fill="#9C7A4C" />
            <rect x="86" y="49" width="12" height="26" rx="2" fill="#7A2E3A" />
            <rect
              x="114"
              y="28"
              width="14"
              height="54"
              rx="3"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.4"
            />
            <rect x="115" y="18" width="12" height="14" rx="2" fill="#181615" />
          </svg>

          <!-- Sun Protection: Matte SPF Tube & Sun Arc -->
          <svg
            v-else-if="product.category === 'الحماية من الشمس'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="34" y="82" width="112" height="8" rx="2" fill="#D8D1C6" />
            <path
              d="M68 22 H112 L106 70 H74 Z"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
            <rect x="78" y="70" width="24" height="12" rx="2" fill="#181615" />
            <circle
              cx="90"
              cy="44"
              r="9"
              fill="#9C7A4C"
              fill-opacity="0.25"
              stroke="#9C7A4C"
              stroke-width="1.4"
            />
          </svg>

          <!-- Hair & Nail Care: Lacquer & Elixir Flacons -->
          <svg
            v-else-if="product.category === 'العناية بالشعر والأظافر'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="30" y="82" width="120" height="8" rx="2" fill="#D8D1C6" />
            <rect
              x="60"
              y="46"
              width="28"
              height="36"
              rx="5"
              fill="#7A2E3A"
              fill-opacity="0.22"
              stroke="#7A2E3A"
              stroke-width="1.5"
            />
            <rect x="68" y="26" width="12" height="20" rx="2" fill="#181615" />
            <rect
              x="98"
              y="36"
              width="26"
              height="46"
              rx="6"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
            <rect x="105" y="22" width="12" height="14" rx="2" fill="#9C7A4C" />
          </svg>

          <!-- Beauty Tools: Brush & Jade Gua Sha -->
          <svg
            v-else-if="product.category === 'أدوات التجميل'"
            viewBox="0 0 180 110"
            class="h-24 w-40"
            fill="none"
            aria-hidden="true"
          >
            <rect x="28" y="82" width="124" height="8" rx="2" fill="#D8D1C6" />
            <rect x="62" y="44" width="8" height="38" rx="2" fill="#9C7A4C" />
            <rect x="60" y="34" width="12" height="10" rx="1" fill="#181615" />
            <path d="M56 34 C54 20 78 20 76 34 Z" fill="#7A2E3A" />
            <path
              d="M92 78 C86 58 96 36 116 38 C126 40 128 54 120 66 C114 76 102 82 92 78 Z"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.5"
            />
          </svg>

          <!-- Default Moisturizers / Coffret Trio -->
          <svg
            v-else
            viewBox="0 0 180 110"
            class="h-24 w-40 text-[#181615]"
            fill="none"
            aria-hidden="true"
          >
            <rect x="20" y="76" width="140" height="10" rx="2" fill="#D8D1C6" />
            <rect
              x="44"
              y="34"
              width="22"
              height="42"
              rx="4"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.4"
            />
            <rect x="49" y="22" width="12" height="12" rx="2" fill="#9C7A4C" />
            <rect
              x="77"
              y="26"
              width="26"
              height="50"
              rx="4"
              fill="#FAF9F7"
              stroke="#7A2E3A"
              stroke-width="1.4"
            />
            <rect x="83" y="14" width="14" height="12" rx="2" fill="#181615" />
            <rect
              x="114"
              y="42"
              width="24"
              height="34"
              rx="4"
              fill="#FAF9F7"
              stroke="#9C7A4C"
              stroke-width="1.4"
            />
            <rect
              x="118"
              y="34"
              width="16"
              height="8"
              rx="1.5"
              fill="#9C7A4C"
            />
          </svg>
          <span
            class="mt-2 font-latin-display text-sm tracking-wide text-[#625D58]"
          >
            {{ product.subtitle }}
          </span>
        </div>
      </RouterLink>

      <!-- Clean unboxed metadata (Zero-Pill Rule) -->
      <div
        class="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#625D58]"
      >
        <template v-if="props.showCategory">
          <span>{{ product.category }}</span>
          <span aria-hidden="true">·</span>
        </template>
        <span>{{ product.volume }}</span>
        <template v-if="product.badge">
          <span aria-hidden="true">·</span>
          <span class="text-[#7A2E3A] font-medium">{{ product.badge }}</span>
        </template>
      </div>

      <RouterLink :to="`/product/${product.id}`" class="mt-1.5 block">
        <h3
          class="text-base font-semibold leading-snug text-[#181615] group-hover:text-[#7A2E3A] transition-colors"
        >
          {{ product.name }}
        </h3>
        <p class="mt-0.5 font-latin-display text-sm text-[#625D58]">
          {{ product.subtitle }}
        </p>
      </RouterLink>
    </div>

    <div
      class="mt-5 flex items-center justify-between gap-2 border-t border-[rgba(24,22,21,0.07)] pt-3.5"
    >
      <div>
        <span class="font-mono-num text-base font-semibold text-[#181615]"
          >{{ product.price }} ر.س</span
        >
        <p class="text-xs text-[#625D58]">
          {{ product.stock > 0 ? `متوفر (${product.stock})` : "نفذت الكمية" }}
        </p>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="handleWishlist"
          :aria-label="
            auth.isWishlisted(product.id) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'
          "
          class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(24,22,21,0.12)] transition-colors hover:bg-[#F3F1ED]"
        >
          <Heart
            class="h-4 w-4 transition-colors"
            :class="
              auth.isWishlisted(product.id)
                ? 'fill-[#7A2E3A] text-[#7A2E3A]'
                : 'text-[#625D58]'
            "
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          :disabled="product.stock <= 0"
          @click="handleQuickAdd"
          class="inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
          :class="
            product.stock > 0
              ? 'bg-[#181615] text-white hover:bg-[#7A2E3A]'
              : 'cursor-not-allowed bg-[#F3F1ED] text-[#625D58]'
          "
        >
          {{ product.stock > 0 ? "أضف للحقيبة" : "غير متوفر" }}
        </button>
      </div>
    </div>
  </article>
</template>
