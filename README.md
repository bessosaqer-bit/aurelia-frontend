# أوريليا | Aurélia — Botanical Cosmetics & Skincare Store

**[العربية](#-النسخة-العربية) | [English](#-english-version)**

---

## 🇸🇦 النسخة العربية

متجر إلكتروني متكامل لمستحضرات التجميل والعناية بالبشرة، يدعم **اللغتين العربية (RTL) والإنجليزية** والعملتين **`₪ ILS` (الافتراضية) و`$ USD`**، مع منظومة **ذكاء الاصطناعي للجمال**، ونظام صلاحيات متعدد الأدوار (**عميل / مدير / أدمن**)، ونسختين متوافقتين من الباك إند: **Node.js / Express** (المدمج) و**Laravel 13** (داخل `laravel-backend/`).

### المميزات الرئيسية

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

### التقنيات المستخدمة

- **الواجهة الأمامية (Frontend):** Vue 3 · Vue Router 5 · Pinia · Axios · Tailwind CSS v4 · Lucide Icons · Vite
- **الباك إند المدمج (Node.js):** Express.js · `@google/genai` · تخزين JSON في `data/database.json`
- **الباك إند الرئيسي (Laravel):** Laravel 13 (PHP 8.3+) · Laravel Sanctum · PostgreSQL / MySQL / SQLite · Docker
- **الذكاء الاصطناعي:** Gemini Interactions API (`gemini-3.5-flash-lite`)

### التشغيل المحلي (خطوة بخطوة)

#### أولاً: تشغيل المشروع بالخادم المدمج (Node.js + Vue)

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

#### ثانياً: ربط الواجهة مع باك إند Laravel (`laravel-backend/`)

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

### النشر على Render (ملخص الخطوات)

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

### اختبار الـ API عبر Postman

توجد الملفات الجاهزة داخل مجلد `postman/`:
- `Aurelia_API.postman_collection.json` — الكولكشن الكامل (**44 طلب** / **8 مجلدات**).
- `Aurelia_Local.postman_environment.json` — بيئة التشغيل المحلي (`http://127.0.0.1:8000/api`).
- `Aurelia_Production_Render.postman_environment.json` — بيئة الإنتاج (`https://aurelia-laravel.onrender.com/api`).

**خطوات الاستخدام:**
1. افتح Postman واضغط **Import** واستورد الملفات الثلاثة معاً.
2. اختر البيئة المناسبة من القائمة أعلى اليمين (**Production** أو **Local**).
3. شغّل طلب **`Login`** أو **`Register Customer`** من مجلد **`1. Auth`** — سيتم حفظ `{{token}}` تلقائياً لجميع الطلبات المحمية.

### ملاحظات أمان
- لا ترفع ملف `.env` أو أي مفاتيح حقيقية (`GEMINI_API_KEY`, `DB_PASSWORD`, `APP_KEY`) إلى GitHub.
- صور المنتجات المرفوعة من الجهاز تُضغط تلقائياً وتُفحص صيغتها (JPG, PNG, WebP, GIF فقط، مع رفض SVG) وتُحفظ في حقل `image_url` من نوع `TEXT` لضمان بقائها محفوظة حتى عند إعادة تشغيل الاستضافة السحابية.

---

## 🇬🇧 English Version

A full-stack luxury botanical cosmetics and skincare e-commerce platform supporting **Arabic (RTL) & English**, **`₪ ILS` (default) & `$ USD`** currencies, an integrated **AI Beauty Suite**, **multi-role access control (Customer / Manager / Admin)**, and dual compatible backends: **Node.js / Express** (built-in) and **Laravel 13** (`laravel-backend/`).

### Key Features

- **Storefront & Checkout:** Product catalog with search, filtering, and reviews; product detail pages; slide-over cart drawer; and guest or authenticated checkout with coupon validation.
- **Smart Beauty AI Suite (Gemini API):**
  - Smart Skin Analyzer (`/skin-analyzer`) with optional photo upload.
  - Instant Beauty Advisor (`/beauty-advisor`).
  - Personalized product recommendations by skin type and budget.
  - Floating Personal Beauty Assistant across all pages.
  - Virtual Try-On experience (`/virtual-try-on`).
- **Role-Based Dashboards:**
  - **Customer:** Profile, wishlist, order tracking, and notification center.
  - **Manager (`manager`):** Order status management, product & inventory CRUD **with direct device image upload** (drag & drop, live preview, automatic compression), plus coupons and promotions.
  - **Admin (`admin`):** User & role management, broadcast notifications, and activity logs.
- **Postman Ready:** Pre-built Collection and Environments covering all **44 API endpoints** across **8 folders**.

### Tech Stack

- **Frontend:** Vue 3 · Vue Router 5 · Pinia · Axios · Tailwind CSS v4 · Lucide Icons · Vite
- **Built-in Backend (Node.js):** Express.js · `@google/genai` · JSON persistence (`data/database.json`)
- **Primary Backend (Laravel):** Laravel 13 (PHP 8.3+) · Laravel Sanctum · PostgreSQL / MySQL / SQLite · Docker
- **AI Engine:** Gemini Interactions API (`gemini-3.5-flash-lite`)

### Local Setup (Step by Step)

#### Option 1: Built-in Server (Node.js + Vue)

**Prerequisites:** Node.js v20+.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create the environment file:
   ```bash
   cp .env.example .env
   ```
   Add `GEMINI_API_KEY` to enable AI beauty features.
3. Start the dev server (frontend + API together):
   ```bash
   npm run dev
   ```
   App runs at: `http://localhost:3000`
4. Production build & checks:
   ```bash
   npm run build
   npm start
   npm run lint
   ```

#### Option 2: Laravel Backend (`laravel-backend/`)

**Prerequisites:** PHP 8.3+ · Composer · PostgreSQL, MySQL, or SQLite.

1. Copy the environment file inside your Laravel directory:
   ```bash
   cp .env.example .env
   ```
2. Configure database, CORS, and Gemini variables in `.env`:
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
3. Install, migrate, seed, and serve:
   ```bash
   composer install
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve
   ```
   API runs at: `http://127.0.0.1:8000/api`
4. Point the Vue frontend to Laravel in `.env`:
   ```env
   VITE_API_BASE_URL="http://127.0.0.1:8000/api"
   ```
   Then run the frontend:
   ```bash
   npx vite --port 5173
   ```

### Deployment on Render

1. **PostgreSQL Database:** Create a PostgreSQL instance on Render and save `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`.
2. **Backend (`aurelia-laravel`):**
   - Deploy `aurelia-laravel` as a **Web Service (Docker)**.
   - Set env vars: `APP_KEY`, `APP_ENV=production`, `APP_DEBUG=false`, `DB_*`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `CORS_ALLOWED_ORIGINS`, and `SEED_ON_BOOT=true` on the first deploy (switch to `false` afterward).
3. **Frontend (`aurelia-frontend`):**
   - Deploy `aurelia-frontend` as a **Static Site**.
   - Build Command: `npm run build` · Publish Directory: `dist`
   - Set `VITE_API_BASE_URL=https://aurelia-laravel.onrender.com/api`.
   - **Fix 404 Not Found on page refresh:** In **Redirects/Rewrites**, add:
     - Source: `/*`
     - Destination: `/index.html`
     - Action: `Rewrite`
4. Update `CORS_ALLOWED_ORIGINS` on the backend to match the deployed frontend URL (without a trailing `/`).

### Testing with Postman

Import all 3 files from the `postman/` folder:
- `Aurelia_API.postman_collection.json` — Complete collection (**44 requests** / **8 folders**).
- `Aurelia_Local.postman_environment.json` — Local environment (`http://127.0.0.1:8000/api`).
- `Aurelia_Production_Render.postman_environment.json` — Production environment (`https://aurelia-laravel.onrender.com/api`).

**Quick start:**
1. Open Postman → click **Import** → select all 3 JSON files.
2. Pick **`Aurelia — Production (Render)`** or **`Aurelia — Local (Laravel :8000)`** from the top-right environment selector.
3. Run **`Login`** or **`Register Customer`** in **`1. Auth`** — `{{token}}` is saved automatically for all protected requests.

### Security Notes
- Never commit `.env` or real secrets (`GEMINI_API_KEY`, `DB_PASSWORD`, `APP_KEY`) to GitHub.
- Uploaded product images are compressed client-side, strictly validated server-side (JPG, PNG, WebP, GIF only; SVG rejected), and stored in a `TEXT` `image_url` column so they persist safely across cloud restarts.

---

## API Endpoints Summary (44 Routes)

- **Auth (6):** `GET /auth/setup-status` · `POST /auth/register` · `POST /auth/login` · `POST /auth/bootstrap-admin` · `POST /auth/admin-passcode` · `GET /auth/me`
- **Profile & Wishlist (3):** `PUT /profile` · `PUT /profile/password` · `PUT /profile/wishlist`
- **Categories (4):** `GET /categories` · `POST /categories` · `PUT /categories/{id}` · `DELETE /categories/{id}`
- **Products & Reviews (7):** `GET /products` · `GET /products/{id}` · `GET /products/{id}/reviews` · `POST /products/{id}/reviews` · `POST /products` · `PUT /products/{id}` · `DELETE /products/{id}`
- **Offers & Coupons (8):** `GET /offers` · `POST /coupons/validate` · `GET /manage/offers` · `POST /coupons` · `PATCH /coupons/{id}` · `DELETE /coupons/{id}` · `POST /offers` · `DELETE /offers/{id}`
- **Orders (4):** `POST /orders` · `GET /orders/mine` · `GET /orders` · `PATCH /orders/{id}/status`
- **Notifications & Admin (8):** `GET /notifications` · `PATCH /notifications/{id}/read` · `POST /notifications/read-all` · `POST /notifications/broadcast` · `GET /admin/users` · `POST /admin/users` · `PATCH /admin/users/{id}` · `GET /admin/activity`
- **Smart Beauty AI Suite (4):** `POST /ai/skin-analyzer` · `POST /ai/beauty-advisor` · `POST /ai/recommendations` · `POST /ai/beauty-assistant`

---

## Project Structure / هيكل المشروع

```text
├── index.html                  # Entry point (RTL + Arabic/Latin fonts)
├── package.json                # Dependencies and npm scripts
├── vite.config.js              # Vite + Vue + Tailwind CSS v4 config
├── server.js                   # Built-in Express API server
├── server/store.js             # Local JSON store & image validation
├── src/
│   ├── main.js                 # Vue, Pinia & Vue Router bootstrap
│   ├── App.vue                 # Root layout shell
│   ├── router/index.js         # Routes & role-based guards
│   ├── services/api.js         # Axios client with Bearer token injection
│   ├── stores/                 # auth, cart, notifications, preferences, products, toast
│   ├── components/             # Header, Footer, ProductCard, CartDrawer, AI Widget
│   └── views/                  # All 15 application pages
├── laravel-backend/            # Laravel 13 API (Controllers, Migrations, Seeders, Dockerfile)
└── postman/                    # Ready-to-import Postman collection & environments
```

**Application Pages (`src/views/`):**
`HomeView` · `ShopView` · `ProductDetailView` · `OffersView` · `AboutView` · `CheckoutView` · `ProfileView` · `NotificationsView` · `AuthView` · `DashboardView` · `ManagerDashboardView` · `AdminDashboardView` · `SkinAnalyzerView` · `BeautyAdvisorView` · `VirtualTryOnView`
