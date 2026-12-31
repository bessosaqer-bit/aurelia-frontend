# أوريليا | Aurélia — متجر مستحضرات التجميل والعناية النباتية

متجر إلكتروني متكامل لمستحضرات التجميل والعناية بالبشرة، يدعم **اللغتين العربية (RTL) والإنجليزية** والعملتين **`₪ ILS` (الافتراضية) و`$ USD`**، مع منظومة **ذكاء اصطناعي للجمال**، ونظام صلاحيات متعدد الأدوار (**عميل / مدير / أدمن**)، ونسختين متوافقتين من الباك إند: **Node.js / Express** (المدمج) و**Laravel 13** (داخل `laravel-backend/`).

---

## المميزات الرئيسية

- **المتجر والتجربة الشرائية:** كتالوج منتجات متكامل مع البحث والفلترة والتقييمات، صفحة تفاصيل المنتج، سلة تسوق جانبية، وإتمام طلب للزائر أو المستخدم المسجّل مع دعم كوبونات الخصم.
- **مجموعة الذكاء الاصطناعي للجمال (Gemini API):**
  - محلل البشرة الذكي (`/skin-analyzer`) مع إمكانية رفع صورة اختيارية.
  - مستشار التجميل الفوري (`/beauty-advisor`).
  - التوصيات المخصصة حسب نوع البشرة والميزانية.
  - مساعد الجمال الشخصي العائم داخل جميع الصفحات.
  - تجربة التجميل الافتراضية (`/virtual-try-on`).
- **لوحات التحكم والصلاحيات:**
  - **العميل:** الحساب الشخصي، المفضلة، متابعة الطلبات، ومركز الإشعارات.
  - **المدير (`manager`):** إدارة الطلبات وتحديث حالاتها، إدارة المنتجات والمخزون **مع رفع صور المنتجات مباشرة من الجهاز** (سحب وإفلات + معاينة فورية + ضغط تلقائي)، وإدارة العروض والكوبونات.
  - **الأدمن (`admin`):** إدارة الحسابات والأدوار، البث الجماعي للإشعارات، ومراجعة سجل الأنشطة.
- **دعم Postman جاهز:** ملفات Collection وEnvironments تغطي جميع مسارات الـ API (**44 طلب** في **8 مجلدات**).

---

## التقنيات المستخدمة

- **الواجهة الأمامية (Frontend):** Vue 3 · Vue Router 5 · Pinia · Axios · Tailwind CSS v4 · Lucide Icons · Vite
- **الباك إند المدمج (Node.js):** Express.js · `@google/genai` · تخزين JSON في `data/database.json`
- **الباك إند الرئيسي (Laravel):** Laravel 13 (PHP 8.3+) · Laravel Sanctum · PostgreSQL / MySQL / SQLite · Docker
- **الذكاء الاصطناعي:** Gemini Interactions API (`gemini-3.5-flash-lite`)

---

## التشغيل المحلي (خطوة بخطوة)

### أولاً: تشغيل المشروع بالخادم المدمج (Node.js + Vue)

**المتطلبات:** Node.js v20 أو أحدث.

1. تثبيت الاعتماديات:
   ```bash
   npm install
   ```
2. إنشاء ملف البيئة:
   ```bash
   cp .env.example .env
   ```
   ثم أضف مفتاح `GEMINI_API_KEY` إذا أردت تفعيل ميزات الذكاء الاصطناعي.
3. تشغيل خادم التطوير (الواجهة + الـ API معاً):
   ```bash
   npm run dev
   ```
   سيعمل الموقع على: `http://localhost:3000`
4. البناء للإنتاج والفحص:
   ```bash
   npm run build
   npm start
   npm run lint
   ```

---

### ثانياً: ربط الواجهة مع باك إند Laravel (`laravel-backend/`)

**المتطلبات:** PHP 8.3+ · Composer · قاعدة بيانات (PostgreSQL أو MySQL أو SQLite).

1. انسخ ملف البيئة داخل مجلد مشروع Laravel:
   ```bash
   cp .env.example .env
   ```
2. عدّل متغيرات قاعدة البيانات والـ CORS ومفتاح Gemini في `.env`:
   ```env
   APP_URL=http://127.0.0.1:8000
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=aurelia_store
   DB_USERNAME=root
   DB_PASSWORD=

   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   STORE_CURRENCY=ILS
   STORE_CURRENCY_SYMBOL=₪
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
3. نفّذ الأوامر الأساسية في مجلد Laravel:
   ```bash
   composer install
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve
   ```
   سيعمل الـ API على: `http://127.0.0.1:8000/api`
4. في الواجهة الأمامية، اضبط `VITE_API_BASE_URL` داخل ملف `.env`:
   ```env
   VITE_API_BASE_URL="http://127.0.0.1:8000/api"
   ```
   ثم شغّل الواجهة عبر:
   ```bash
   npx vite --port 5173
   ```

---

## النشر على Render (ملخص الخطوات)

1. **قاعدة البيانات (PostgreSQL):** أنشئ خدمة PostgreSQL على Render واحتفظ ببيانات `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`.
2. **الباك إند (`aurelia-laravel`):**
   - ارفع مستودع `aurelia-laravel` كـ **Web Service (Docker)**.
   - أضف متغيرات البيئة: `APP_KEY`, `APP_ENV=production`, `APP_DEBUG=false`, `DB_*`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `CORS_ALLOWED_ORIGINS`, `SEED_ON_BOOT=true` في أول تشغيل ثم غيّرها إلى `false`.
3. **الواجهة الأمامية (`aurelia-frontend`):**
   - ارفع مستودع `aurelia-frontend` كـ **Static Site**.
   - Build Command: `npm run build` · Publish Directory: `dist`
   - أضف المتغير: `VITE_API_BASE_URL=https://aurelia-laravel.onrender.com/api`
   - **حل مشكلة صفحة 404 Not Found:** من قائمة **Redirects/Rewrites** أضف القاعدة:
     - Source: `/*`
     - Destination: `/index.html`
     - Action: `Rewrite`
4. حدّث `CORS_ALLOWED_ORIGINS` في الباك إند ليطابق رابط الواجهة المنشورة (بدون `/` في آخر الرابط).

---

## اختبار الـ API عبر Postman

توجد الملفات الجاهزة داخل مجلد `postman/`:
- `Aurelia_API.postman_collection.json` — الكولكشن الكامل (**44 طلب** / **8 مجلدات**).
- `Aurelia_Local.postman_environment.json` — بيئة التشغيل المحلي (`http://127.0.0.1:8000/api`).
- `Aurelia_Production_Render.postman_environment.json` — بيئة الإنتاج (`https://aurelia-laravel.onrender.com/api`).

**خطوات الاستخدام:**
1. افتح Postman واضغط **Import** واستورد الملفات الثلاثة معاً.
2. اختر البيئة المناسبة من القائمة أعلى اليمين (**Production** أو **Local**).
3. شغّل طلب **`Login`** أو **`Register Customer`** من مجلد **`1. Auth`** — سيتم حفظ `{{token}}` تلقائياً لجميع الطلبات المحمية.

---

## ملخص مسارات الـ API (44 مساراً)

- **Auth (6):** `GET /auth/setup-status` · `POST /auth/register` · `POST /auth/login` · `POST /auth/bootstrap-admin` · `POST /auth/admin-passcode` · `GET /auth/me`
- **Profile & Wishlist (3):** `PUT /profile` · `PUT /profile/password` · `PUT /profile/wishlist`
- **Categories (4):** `GET /categories` · `POST /categories` · `PUT /categories/{id}` · `DELETE /categories/{id}`
- **Products & Reviews (7):** `GET /products` · `GET /products/{id}` · `GET /products/{id}/reviews` · `POST /products/{id}/reviews` · `POST /products` · `PUT /products/{id}` · `DELETE /products/{id}`
- **Offers & Coupons (8):** `GET /offers` · `POST /coupons/validate` · `GET /manage/offers` · `POST /coupons` · `PATCH /coupons/{id}` · `DELETE /coupons/{id}` · `POST /offers` · `DELETE /offers/{id}`
- **Orders (4):** `POST /orders` · `GET /orders/mine` · `GET /orders` · `PATCH /orders/{id}/status`
- **Notifications & Admin (8):** `GET /notifications` · `PATCH /notifications/{id}/read` · `POST /notifications/read-all` · `POST /notifications/broadcast` · `GET /admin/users` · `POST /admin/users` · `PATCH /admin/users/{id}` · `GET /admin/activity`
- **Smart Beauty AI Suite (4):** `POST /ai/skin-analyzer` · `POST /ai/beauty-advisor` · `POST /ai/recommendations` · `POST /ai/beauty-assistant`

---

## هيكل المشروع

```text
├── index.html                  # نقطة الدخول ودعم RTL والخطوط
├── package.json                # الاعتماديات والسكريبتات
├── vite.config.js              # إعدادات Vite وVue وTailwind CSS v4
├── server.js                   # خادم Express APIs المدمج
├── server/store.js             # طبقة التخزين المحلية والتحقق من الصور
├── src/
│   ├── main.js                 # تهيئة Vue وPinia وVue Router
│   ├── App.vue                 # الهيكل الرئيسي للتطبيق
│   ├── router/index.js         # المسارات وحماية الصلاحيات
│   ├── services/api.js         # عميل Axios وحقن Bearer Token
│   ├── stores/                 # auth, cart, notifications, preferences, products, toast
│   ├── components/             # مكونات الواجهة (Header, Footer, ProductCard, CartDrawer, AI Widget)
│   └── views/                  # جميع الصفحات (15 صفحة)
├── laravel-backend/            # مشروع Laravel 13 API (Controllers, Migrations, Seeders, Dockerfile)
└── postman/                    # ملفات Collection وEnvironments الجاهزة للاستيراد
```

### صفحات التطبيق (`src/views/`)
`HomeView` · `ShopView` · `ProductDetailView` · `OffersView` · `AboutView` · `CheckoutView` · `ProfileView` · `NotificationsView` · `AuthView` · `DashboardView` · `ManagerDashboardView` · `AdminDashboardView` · `SkinAnalyzerView` · `BeautyAdvisorView` · `VirtualTryOnView`

---

## ملاحظات أمان
- لا ترفع ملف `.env` أو أي مفاتيح حقيقية (`GEMINI_API_KEY`, `DB_PASSWORD`, `APP_KEY`) إلى GitHub.
- صور المنتجات المرفوعة من الجهاز تُضغط تلقائياً وتُفحص صيغتها (JPG, PNG, WebP, GIF فقط، مع رفض SVG) وتُحفظ في حقل `image_url` من نوع `TEXT` لضمان بقائها محفوظة حتى عند إعادة تشغيل الاستضافة السحابية.
