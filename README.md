# أوريليا | Aurélia — متجر مستحضرات التجميل والعناية النباتية

تطبيق متجر إلكتروني متكامل متعدد الصفحات لمستحضرات التجميل، مبني باستخدام **HTML5 + Tailwind CSS v4 + Vue.js 3 + Vue Router + Pinia + Axios** مع خادم **Express.js** للبيانات والمصادقة وحفظ الحالة.

---

## تشغيل المشروع في التيرمنال (Terminal)

### 1. تثبيت حزم Vue.js واعتماديات المشروع
تأكد من تثبيت **Node.js (v20 أو أحدث)** ثم نفّذ الأمر التالي داخل مجلد المشروع لتنزيل حزم `vue`, `vue-router`, `pinia`, `axios`, `lucide-vue-next`, `@vitejs/plugin-vue` وباقي الاعتماديات:

```bash
npm install
```

*(إذا أردت تثبيت حزم Vue.js يدوياً في مشروع جديد):*
```bash
npm install vue vue-router pinia axios lucide-vue-next
npm install -D @vitejs/plugin-vue
```

### 2. إعداد ملف البيئة الاختياري
انسخ ملف `.env.example` إلى `.env` إذا أردت تخصيص منفذ أو رمز مدير عام مسبقاً:
```bash
cp .env.example .env
```

### 3. تشغيل خادم التطوير (Development)
```bash
npm run dev
```
سيعمل الموقع والخادم على المنفذ:
`http://localhost:3000`

### 4. البناء والتشغيل للإنتاج (Production)
```bash
npm run build
npm start
```

### 5. فحص صيغة ملفات جافاسكربت (JS Syntax Check)
```bash
npm run lint
```

---

## هيكل ملفات الموقع

- `index.html` — نقطة الدخول الرئيسية (دعم RTL والخطوط العربية).
- `package.json` — حزم Vue.js والواجهة والخادم والسكريبتات.
- `vite.config.js` — إعداد Vite مع `@vitejs/plugin-vue` وTailwind CSS v4.
- `server.js` — خادم Express APIs (المصادقة، المنتجات، الطلبات، الكوبونات، الإشعارات).
- `server/store.js` — طبقة تخزين البيانات JSON وإدارة الجلسات والتشفير.
- `src/main.js` — تهيئة تطبيق Vue وPinia وVue Router.
- `src/App.vue` — الهيكل الرئيسي للموقع (`AppHeader`, `RouterView`, `CartDrawer`, `AppFooter`).
- `src/router/index.js` — توجيه الصفحات وحماية المسارات حسب الدور.
- `src/stores/` — مخازن Pinia (`auth.js`, `cart.js`, `products.js`, `notifications.js`, `toast.js`).
- `src/services/api.js` — عميل Axios الموحد مع حقن رمز المصادقة (`Bearer Token`).
- `src/views/` — صفحات المتجر:
  - `HomeView.vue` — الصفحة الرئيسية.
  - `ShopView.vue` — كتالوج المنتجات مع البحث والتصنيف.
  - `ProductDetailView.vue` — تفاصيل المنتج والمكونات والتقييمات.
  - `OffersView.vue` — الإعلانات والعروض وكوبونات الخصم.
  - `AboutView.vue` — صفحة من نحن (قصة أوريليا ومعايير الصياغة).
  - `CheckoutView.vue` — إتمام الطلب وتفعيل الكوبونات.
  - `ProfileView.vue` — الحساب الشخصي والمفضلة وتتبع الطلبات.
  - `NotificationsView.vue` — مركز الإشعارات.
  - `AuthView.vue` — تسجيل الدخول وإنشاء الحساب.
  - `ManagerDashboardView.vue` — لوحة المدير (المنتجات، الطلبات، العروض والكوبونات).
  - `AdminDashboardView.vue` — لوحة الأدمن (الأدوار، الحسابات، البث الجماعي للإشعارات، سجل الأنشطة).

---

## ربط واجهة Vue بباك-إند خارجي (Backend Phase)

1. لتشغيل الواجهة الأمامية فقط عبر Vite بدون الخادم المدمج:
   ```bash
   npx vite --port 5173
   ```
2. لتوجيه طلبات `Axios` في `src/services/api.js` إلى خادم Backend خاص بك، أنشئ ملف `.env` وحدد الرابط:
   ```env
   VITE_API_BASE_URL="http://localhost:8000/api"
   ```
3. نقاط النهاية (API Endpoints) التي تعتمد عليها الواجهة حالياً (مجهّز لها ملفات migrations وcontrollers جاهزة في مجلد `laravel-backend/`):
   - **المصادقة والحساب:** `GET /auth/setup-status` · `POST /auth/login` · `POST /auth/register` · `POST /auth/bootstrap-admin` · `POST /auth/admin-passcode` · `PUT /profile` · `PUT /profile/password` · `PUT /profile/wishlist`
   - **المنتجات والتقييمات:** `GET /products` · `GET /products/:id` · `POST /products` · `PUT /products/:id` · `DELETE /products/:id` · `GET /products/:id/reviews` · `POST /products/:id/reviews`
   - **الطلبات والدفع:** `POST /orders` (يدعم الشراء المباشر للزائر) · `GET /orders/mine` · `GET /orders` · `PATCH /orders/:id/status`
   - **العروض والكوبونات:** `GET /offers` · `GET /manage/offers` · `POST /coupons/validate` · `POST /coupons` · `PATCH /coupons/:id` · `DELETE /coupons/:id` · `POST /offers` · `DELETE /offers/:id`
   - **الإشعارات والإدارة:** `GET /notifications` · `PATCH /notifications/:id/read` · `POST /notifications/read-all` · `POST /notifications/broadcast` · `GET /admin/users` · `POST /admin/users` · `PATCH /admin/users/:id` · `GET /admin/activity`

