<script setup>
import { ArrowLeft, ArrowUpLeft } from 'lucide-vue-next';
import { RouterLink } from 'vue-router';
import SocialBrandIcon from '@/src/components/SocialBrandIcon.vue';
import { usePreferencesStore } from '@/src/stores/preferences.js';

const prefs = usePreferencesStore();

const socialChannels = [
  {
    name: 'إنستغرام',
    latin: 'Instagram',
    handle: '@aurelia.atelier',
    description: 'يوميات المختبر النباتي، إطلاقات المجموعات الموسمية، وتجارب العميلات بالصور.',
    href: 'https://instagram.com',
    platform: 'instagram',
  },
  {
    name: 'تيك توك',
    latin: 'TikTok',
    handle: '@aureliabeauty',
    description: 'خطوات تطبيق روتين البشرة اليومي وقوام السيروم والكريمات عن قرب.',
    href: 'https://tiktok.com',
    platform: 'tiktok',
  },
  {
    name: 'سناب شات',
    latin: 'Snapchat',
    handle: 'aurelia.care',
    description: 'تغطيات مباشرة من استوديو أوريليا وإعلانات الكوبونات السريعة.',
    href: 'https://snapchat.com',
    platform: 'snapchat',
  },
  {
    name: 'منصة إكس',
    latin: 'X',
    handle: '@AureliaKSA',
    description: 'تحديثات الإصدارات الجديدة، نصائح العناية اليومية، والإجابة السريعة عن الاستفسارات.',
    href: 'https://x.com',
    platform: 'x',
  },
  {
    name: 'واتساب الأعمال',
    latin: 'WhatsApp',
    handle: '0594118960',
    description: 'استشارات فورية لاختيار التركيبة المناسبة لبشرتك ومتابعة شحن الطلبات.',
    href: 'https://wa.me/970594118960',
    platform: 'whatsapp',
  },
];
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
    <!-- 1. Editorial Brand Story Split Hero -->
    <section class="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      <div
        class="flex flex-col justify-between rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-8 sm:p-10 lg:col-span-6"
      >
        <div>
          <p class="text-xs font-medium text-[#7A2E3A]">
            دار أوريليا · تأسست عام 2021 · صياغة نباتية نقية
          </p>
          <h1 class="mt-4 text-3xl font-bold leading-tight text-[#181615] sm:text-4xl">
            دار تجميل عربية تصوغ النقاء النباتي بمعايير مخبرية دقيقة
          </h1>
          <p class="mt-4 text-sm leading-relaxed text-[#625D58] sm:text-base">
            انطلقت أوريليا من فكرة واضحة: تقديم مستحضرات عناية وتجميل يومية تجمع بين رقة المستخلصات النباتية الشرقية — كالورد الدمشقي وزهر النيرولي — وبين دقة التركيبات الجلدية الحديثة الخالية من السيليكون والعطور الصناعية الثقيلة.
          </p>
          <p class="mt-3 text-sm leading-relaxed text-[#625D58]">
            نعمل على دفعات إنتاج صغيرة مدروسة لضمان ثبات الفعالية ونضارة كل عبوة من لحظة تعبئتها وحتى وصولها إلى روتينك اليومي.
          </p>
        </div>

        <div class="mt-8 flex flex-wrap items-center gap-4">
          <RouterLink
            to="/shop"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#7A2E3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#61232D] whitespace-nowrap shrink-0"
          >
            <span>استكشفي المستحضرات</span>
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          </RouterLink>
          <RouterLink
            to="/offers"
            class="inline-flex min-h-[44px] items-center rounded-lg border border-[rgba(24,22,21,0.16)] bg-white px-5 py-3 text-sm font-medium text-[#181615] transition-colors hover:bg-[#FAF9F7] whitespace-nowrap shrink-0"
          >
            العروض والكوبونات
          </RouterLink>
        </div>
      </div>

      <div class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] lg:col-span-6">
        <img
          src="/src/assets/images/hero_cosmetics_atelier_1797450125862.jpg"
          alt="مختبر ومعرض مستحضرات أوريليا النباتية الفاخرة"
          referrerPolicy="no-referrer"
          class="aspect-[4/3] h-full w-full object-cover lg:aspect-auto lg:h-full"
        />
      </div>
    </section>

    <!-- 2. Brand Proof & Quality Strip -->
    <section class="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6 sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
      <div class="border-b border-[rgba(24,22,21,0.08)] pb-4 sm:border-b-0 sm:pb-0">
        <p class="font-mono-num text-2xl font-bold text-[#7A2E3A]">100%</p>
        <p class="mt-1 text-sm font-semibold text-[#181615]">تركيبات نباتية نقية</p>
        <p class="mt-1 text-xs leading-relaxed text-[#625D58]">خالية تماماً من البارابين والسيليكون والزيوت المعدنية.</p>
      </div>

      <div class="border-b border-[rgba(24,22,21,0.08)] pb-4 sm:border-b-0 sm:pb-0">
        <p class="font-mono-num text-2xl font-bold text-[#7A2E3A]">48 ساعة</p>
        <p class="mt-1 text-sm font-semibold text-[#181615]">ترطيب ممتد للبشرة</p>
        <p class="mt-1 text-xs leading-relaxed text-[#625D58]">مدعوم بالسيراميد الحيوي وحمض الهيالورونيك متعدد الأوزان.</p>
      </div>

      <div class="border-b border-[rgba(24,22,21,0.08)] pb-4 lg:border-b-0 lg:pb-0">
        <p class="font-mono-num text-2xl font-bold text-[#7A2E3A]">12 شهراً</p>
        <p class="mt-1 text-sm font-semibold text-[#181615]">صلاحية بدفعات طازجة</p>
        <p class="mt-1 text-xs leading-relaxed text-[#625D58]">تُحفظ الزيوت والسيروم في زجاج عنبري معتم يحجب الأشعة.</p>
      </div>

      <div>
        <p class="font-mono-num text-2xl font-bold text-[#7A2E3A]">{{ prefs.formatPrice(350) }}</p>
        <p class="mt-1 text-sm font-semibold text-[#181615]">حد الشحن المجاني المبرد</p>
        <p class="mt-1 text-xs leading-relaxed text-[#625D58]">توصيل محفوظ الحرارة لحماية ثبات الفيتامينات والمستخلصات.</p>
      </div>
    </section>

    <!-- 3. Formulation Philosophy -->
    <section class="mt-14">
      <div class="border-b border-[rgba(24,22,21,0.09)] pb-5">
        <p class="text-xs font-medium text-[#7A2E3A]">منهجية العمل</p>
        <h2 class="mt-1 text-2xl font-bold text-[#181615]">ركائز الصياغة في أوريليا</h2>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <article class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-7">
          <h3 class="text-base font-bold text-[#181615]">01. استخلاص بارد يحفظ الفعالية</h3>
          <p class="mt-3 text-sm leading-relaxed text-[#625D58]">
            نعتمد على العصر البارد والتقطير اللطيف بالبخار لاستخلاص زيوت الورد وثمر الورد دون تعريض المكونات الحساسة لحرارة تفقدها خصائصها المضادة للأكسدة.
          </p>
        </article>

        <article class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-7">
          <h3 class="text-base font-bold text-[#181615]">02. شفافية كاملة في النسب</h3>
          <p class="mt-3 text-sm leading-relaxed text-[#625D58]">
            تعرض كل صفحة مستحضر قائمة المكونات الفعالة، نوع البشرة المناسب، وطريقة الاستخدام الدقيقة لمساعدتك في اختيار روتين متوازن دون تعقيد.
          </p>
        </article>

        <article class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-7">
          <h3 class="text-base font-bold text-[#181615]">03. شراء مرن ومتابعة شخصية</h3>
          <p class="mt-3 text-sm leading-relaxed text-[#625D58]">
            تتيح المنصة الشراء المباشر الفوري للزوار أو إنشاء حساب شخصي لحفظ المفضلة وتلقي إشعارات الشحن خطوة بخطوة.
          </p>
        </article>
      </div>
    </section>

    <!-- 4. Social Media Channels Showcase -->
    <section class="mt-14">
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(24,22,21,0.09)] pb-5">
        <div>
          <p class="text-xs font-medium text-[#7A2E3A]">تواصلي معنا</p>
          <h2 class="mt-1 text-2xl font-bold text-[#181615]">حسابات أوريليا على مواقع التواصل الاجتماعي</h2>
        </div>
        <span class="text-xs text-[#625D58]">منصة إكس: <span class="font-mono-num font-semibold text-[#181615]">@AureliaKSA</span></span>
      </div>

      <div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <a
          v-for="channel in socialChannels"
          :key="channel.name"
          :href="channel.href"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex flex-col justify-between rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#7A2E3A]/40"
        >
          <div>
            <div class="flex items-center justify-between">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(24,22,21,0.09)] bg-[#FAF9F7] text-[#7A2E3A] transition-colors group-hover:bg-[#7A2E3A] group-hover:text-white">
                <SocialBrandIcon :platform="channel.platform" class="h-5 w-5" />
              </span>
              <ArrowUpLeft
                class="h-4 w-4 text-[#625D58] transition-transform duration-150 group-hover:text-[#7A2E3A]"
                aria-hidden="true"
              />
            </div>
            <h3 class="mt-4 text-base font-bold text-[#181615]">{{ channel.name }}</h3>
            <p class="font-mono-num mt-0.5 text-xs font-semibold text-[#9C7A4C]" dir="ltr">{{ channel.handle }}</p>
            <p class="mt-2.5 text-xs leading-relaxed text-[#625D58]">
              {{ channel.description }}
            </p>
          </div>
          <span class="mt-5 border-t border-[rgba(24,22,21,0.07)] pt-3 text-xs font-semibold text-[#181615] group-hover:text-[#7A2E3A]">
            زيارة الحساب
          </span>
        </a>
      </div>
    </section>

    <!-- 5. Atelier Visual Showcase & Care Contact -->
    <section class="mt-14 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      <div class="grid grid-cols-2 gap-4 lg:col-span-6">
        <div class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED]">
          <img
            src="/src/assets/images/product_rose_elixir_1797450126768.jpg"
            alt="إكسير الورد الدمشقي النباتي من أوريليا"
            referrerPolicy="no-referrer"
            class="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
        <div class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED]">
          <img
            src="/src/assets/images/product_velvet_cream_1797450126546.jpg"
            alt="كريم الحاجز المخملي بالسيراميد الحيوي"
            referrerPolicy="no-referrer"
            class="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
      </div>

      <div class="flex flex-col justify-between rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-8 lg:col-span-6">
        <div>
          <p class="text-xs font-medium text-[#7A2E3A]">خدمة العناية بالعميلات</p>
          <h2 class="mt-2 text-2xl font-bold text-[#181615]">استوديو أوريليا ومكتب الاستشارات</h2>
          <p class="mt-3 text-sm leading-relaxed text-[#625D58]">
            يسعد فريق مستشارات العناية بالبشرة في أوريليا بمساعدتك في تنسيق روتينك اليومي أو متابعة طلبات الهدايا الخاصة والشركات.
          </p>

          <dl class="mt-6 space-y-3 border-t border-[rgba(24,22,21,0.08)] pt-5 text-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <dt class="text-[#625D58]">المقر الرئيسي</dt>
              <dd class="font-medium text-[#181615]">قطاع غزة · خانيونس، عمارة جاسر مقابل مطعم حسني</dd>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <dt class="text-[#625D58]">البريد الإلكتروني</dt>
              <dd class="font-mono-num text-xs font-medium text-[#181615]">care@aurelia-beauty.example</dd>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <dt class="text-[#625D58]">رقم الهاتف والواتساب والحساب البنكي</dt>
              <dd class="font-mono-num text-xs font-medium text-[#181615]" dir="ltr">0594118960</dd>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <dt class="text-[#625D58]">ساعات الاستقبال والاستشارة</dt>
              <dd class="font-medium text-[#181615]">يومياً · 10:00 صباحاً – 10:00 مساءً</dd>
            </div>
          </dl>
        </div>

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <RouterLink
            to="/shop"
            class="inline-flex min-h-[42px] items-center rounded-lg bg-[#181615] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7A2E3A] whitespace-nowrap shrink-0"
          >
            ابدئي التسوق الآن
          </RouterLink>
          <RouterLink
            to="/offers"
            class="inline-flex min-h-[42px] items-center rounded-lg border border-[rgba(24,22,21,0.16)] bg-[#FAF9F7] px-5 py-2.5 text-xs font-semibold text-[#181615] transition-colors hover:bg-[#F3F1ED] whitespace-nowrap shrink-0"
          >
            العروض وكوبونات الخصم
          </RouterLink>
        </div>
      </div>
    </section>
  </main>
</template>
