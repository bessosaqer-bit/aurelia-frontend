<script setup>
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-vue-next";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import ProductCard from "@/src/components/ProductCard.vue";

const props = defineProps({
  products: {
    type: Array,
    required: true,
  },
  autoplayMs: {
    type: Number,
    default: 3600,
  },
});

const currentIndex = ref(0);
const visibleCount = ref(3);
const isHovered = ref(false);
const isPaused = ref(false);
const touchStartX = ref(null);

let timer = null;

function updateVisibleCount() {
  if (typeof window === "undefined") return;
  const width = window.innerWidth;
  if (width >= 1024) {
    visibleCount.value = 3;
  } else if (width >= 768) {
    visibleCount.value = 2;
  } else {
    visibleCount.value = 1;
  }
  if (currentIndex.value > maxIndex.value) {
    currentIndex.value = maxIndex.value;
  }
}

const maxIndex = computed(() =>
  Math.max(0, props.products.length - visibleCount.value),
);

const stepCount = computed(() => maxIndex.value + 1);

const trackTransform = computed(() => {
  const stepPercent = 100 / visibleCount.value;
  return `translateX(${currentIndex.value * stepPercent}%)`;
});

const formattedIndex = computed(() =>
  String(currentIndex.value + 1).padStart(2, "0"),
);
const formattedTotal = computed(() => String(stepCount.value).padStart(2, "0"));

function nextSlide(loop = false) {
  if (maxIndex.value === 0) return;
  if (currentIndex.value >= maxIndex.value) {
    currentIndex.value = loop ? 0 : maxIndex.value;
  } else {
    currentIndex.value += 1;
  }
}

function prevSlide() {
  if (maxIndex.value === 0) return;
  if (currentIndex.value <= 0) {
    currentIndex.value = maxIndex.value;
  } else {
    currentIndex.value -= 1;
  }
}

function goToSlide(index) {
  currentIndex.value = Math.max(0, Math.min(maxIndex.value, index));
}

function toggleAutoplay() {
  isPaused.value = !isPaused.value;
}

function startTimer() {
  stopTimer();
  if (typeof window === "undefined") return;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (
    prefersReducedMotion ||
    isPaused.value ||
    props.products.length <= visibleCount.value
  ) {
    return;
  }
  timer = setInterval(() => {
    if (!isHovered.value && !isPaused.value) {
      nextSlide(true);
    }
  }, props.autoplayMs);
}

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function handleTouchStart(event) {
  touchStartX.value = event.changedTouches[0]?.clientX ?? null;
}

function handleTouchEnd(event) {
  if (touchStartX.value === null) return;
  const endX = event.changedTouches[0]?.clientX ?? touchStartX.value;
  const deltaX = endX - touchStartX.value;
  touchStartX.value = null;
  if (Math.abs(deltaX) < 40) return;
  // In RTL layout, swiping right reveals upcoming items located to the left
  if (deltaX > 0) {
    nextSlide(true);
  } else {
    prevSlide();
  }
}

watch(
  () => [props.products.length, visibleCount.value, isPaused.value],
  () => {
    if (currentIndex.value > maxIndex.value) {
      currentIndex.value = 0;
    }
    startTimer();
  },
);

onMounted(() => {
  updateVisibleCount();
  window.addEventListener("resize", updateVisibleCount);
  startTimer();
});

onUnmounted(() => {
  window.removeEventListener("resize", updateVisibleCount);
  stopTimer();
});
</script>

<template>
  <div
    class="relative"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @focusin="isHovered = true"
    @focusout="isHovered = false"
    @touchstart.passive="handleTouchStart"
    @touchend.passive="handleTouchEnd"
    role="region"
    aria-roledescription="carousel"
    aria-label="عرض منتجات أوريليا"
  >
    <!-- Viewport Track -->
    <div class="-mx-3 overflow-hidden py-1">
      <div
        class="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        :style="{ transform: trackTransform }"
      >
        <div
          v-for="product in products"
          :key="product.id"
          class="w-full shrink-0 px-3 md:w-1/2 lg:w-1/3"
        >
          <ProductCard :product="product" :show-category="true" />
        </div>
      </div>
    </div>

    <!-- Bottom Controls Bar: Progress Segments + Arrows + Autoplay Toggle -->
    <div
      v-if="products.length > visibleCount"
      class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(24,22,21,0.08)] pt-4"
    >
      <!-- Numeric Counter & Progress Indicator -->
      <div class="flex flex-1 items-center gap-4 min-w-[200px]">
        <span
          class="font-mono-num text-xs font-semibold text-[#181615] shrink-0"
        >
          {{ formattedIndex }} / {{ formattedTotal }}
        </span>

        <div
          v-if="stepCount <= 10"
          class="flex flex-1 items-center gap-1.5 max-w-sm"
          role="tablist"
          aria-label="التنقل بين شرائح المنتجات"
        >
          <button
            v-for="stepIdx in stepCount"
            :key="stepIdx"
            type="button"
            role="tab"
            :aria-selected="currentIndex === stepIdx - 1"
            :aria-label="`الانتقال إلى الشريحة ${stepIdx}`"
            @click="goToSlide(stepIdx - 1)"
            class="h-1.5 flex-1 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A]"
            :class="
              currentIndex === stepIdx - 1
                ? 'bg-[#7A2E3A]'
                : 'bg-[rgba(24,22,21,0.14)] hover:bg-[rgba(24,22,21,0.3)]'
            "
          />
        </div>

        <div
          v-else
          class="h-1.5 flex-1 max-w-sm overflow-hidden rounded-full bg-[rgba(24,22,21,0.14)]"
          aria-hidden="true"
        >
          <div
            class="h-full rounded-full bg-[#7A2E3A] transition-all duration-300"
            :style="{ width: `${((currentIndex + 1) / stepCount) * 100}%` }"
          />
        </div>
      </div>

      <!-- Navigation Arrows & Auto-play Toggle -->
      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="toggleAutoplay"
          :aria-label="
            isPaused ? 'تشغيل العرض التلقائي' : 'إيقاف العرض التلقائي'
          "
          class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(24,22,21,0.14)] bg-white text-[#625D58] transition-colors hover:bg-[#F3F1ED] hover:text-[#181615]"
        >
          <Play v-if="isPaused" class="h-4 w-4" aria-hidden="true" />
          <Pause v-else class="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          @click="prevSlide"
          aria-label="المنتج السابق"
          class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(24,22,21,0.14)] bg-white text-[#181615] transition-colors hover:border-[#7A2E3A] hover:bg-[#7A2E3A] hover:text-white"
        >
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          @click="nextSlide(true)"
          aria-label="المنتج التالي"
          class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(24,22,21,0.14)] bg-white text-[#181615] transition-colors hover:border-[#7A2E3A] hover:bg-[#7A2E3A] hover:text-white"
        >
          <ChevronLeft class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>
