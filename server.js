import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import express from "express";
import {
  getDb,
  hashPassword,
  persistDb,
  pushNotification,
  recordActivity,
  resolveProductImage,
  sanitizeUser,
  signAuthToken,
  verifyAuthToken,
  verifyConstantTimeSecret,
  verifyPassword
} from "./server/store.js";
dotenv.config();
const ORDER_STATUS_LABELS = {
  pending: "قيد المراجعة",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي"
};
const PAYMENT_METHOD_LABELS = {
  cod: "الدفع عند الاستلام",
  card: "بطاقة مدى / ائتمانية",
  jawali_pay: "محفظة جوال باي",
  paypal: "باي بال (PayPal)",
  bank_transfer: "حساب بنكي (تحويل)"
};
function getBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7).trim();
}
function resolveOptionalUser(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const payload = verifyAuthToken(token);
  if (!payload) return null;
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.sub);
  return user && user.active ? user : null;
}
function requireAuth(req, res, next) {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ message: "يرجى تسجيل الدخول للمتابعة." });
    return;
  }
  const payload = verifyAuthToken(token);
  if (!payload) {
    res.status(401).json({ message: "انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً." });
    return;
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user || !user.active) {
    res.status(403).json({ message: "الحساب غير نشط أو غير موجود." });
    return;
  }
  req.currentUser = user;
  next();
}
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.currentUser) {
      res.status(401).json({ message: "غير مصرح." });
      return;
    }
    if (!allowedRoles.includes(req.currentUser.role)) {
      res.status(403).json({ message: "ليس لديك الصلاحية الكافية لتنفيذ هذا الإجراء." });
      return;
    }
    next();
  };
}
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function getUserNotifications(user) {
  const db = getDb();
  return db.notifications.filter((n) => {
    if (n.targetType === "all") return true;
    if (n.targetType === "role" && n.targetValue === user.role) return true;
    if (n.targetType === "user" && n.targetValue === user.id) return true;
    return false;
  }).map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    category: n.category,
    link: n.link,
    read: n.readBy.includes(user.id),
    createdAt: n.createdAt
  }));
}
async function createServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  const api = express.Router();
  api.get("/auth/setup-status", (_req, res) => {
    const db = getDb();
    const adminClaimed = db.users.some((u) => u.role === "admin");
    const envPasscode = (process.env.ADMIN_PASSCODE || "").trim();
    const passcodeConfigured = envPasscode.length > 0 && envPasscode !== "MY_ADMIN_PASSCODE";
    res.json({ adminClaimed, passcodeConfigured });
  });
  api.post("/auth/bootstrap-admin", (req, res) => {
    const db = getDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || "").trim();
    const passcodeConfigured = envPasscode.length > 0 && envPasscode !== "MY_ADMIN_PASSCODE";
    const adminAlreadyExists = db.users.some((u) => u.role === "admin");
    if (adminAlreadyExists || passcodeConfigured) {
      res.status(403).json({ message: "تم إعداد حساب المدير العام مسبقاً." });
      return;
    }
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (name.length < 2 || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ message: "يرجى إدخال اسم صالح، بريد إلكتروني صحيح، وكلمة مرور من 8 أحرف على الأقل." });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ message: "هذا البريد الإلكتروني مسجل مسبقاً." });
      return;
    }
    const adminUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: "admin",
      active: true,
      phone: "",
      city: "خانيونس",
      address: "",
      skinType: "مختلطة",
      wishlist: [],
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.users.push(adminUser);
    pushNotification({
      title: "تم تفعيل حساب المدير العام",
      message: "يمكنك الآن إدارة الحسابات وتعيين المدراء وإرسال الإشعارات الجماعية من لوحة الإدارة.",
      category: "system",
      targetType: "user",
      targetValue: adminUser.id,
      link: "/admin"
    });
    recordActivity(adminUser.name, "admin", "تم تفعيل حساب المدير العام الأولي للنظام");
    persistDb();
    const token = signAuthToken(adminUser);
    res.status(201).json({ token, user: sanitizeUser(adminUser) });
  });
  api.post("/auth/admin-passcode", (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || "").trim();
    if (!envPasscode || envPasscode === "MY_ADMIN_PASSCODE") {
      res.status(400).json({ message: "لم يتم تعيين رمز المدير في إعدادات البيئة." });
      return;
    }
    const candidate = String(req.body?.passcode || "");
    if (!candidate || !verifyConstantTimeSecret(candidate, envPasscode)) {
      res.status(401).json({ message: "رمز الدخول الإداري غير صحيح." });
      return;
    }
    const db = getDb();
    let adminUser = db.users.find((u) => u.role === "admin" && u.active);
    if (!adminUser) {
      adminUser = {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        name: "المدير العام",
        email: "admin@aurelia.local",
        passwordHash: hashPassword(crypto.randomBytes(24).toString("hex")),
        role: "admin",
        active: true,
        phone: "0594118960",
        city: "خانيونس",
        address: "قطاع غزة · خانيونس، عمارة جاسر مقابل مطعم حسني",
        skinType: "عادية",
        wishlist: [],
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      db.users.push(adminUser);
      persistDb();
    }
    recordActivity(adminUser.name, "admin", "تسجيل دخول إداري عبر رمز الحماية");
    persistDb();
    const token = signAuthToken(adminUser);
    res.json({ token, user: sanitizeUser(adminUser) });
  });
  api.post("/auth/register", (req, res) => {
    const db = getDb();
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const phone = String(req.body?.phone || "").trim();
    const city = String(req.body?.city || "خانيونس").trim() || "خانيونس";
    if (name.length < 2 || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ message: "يرجى التأكد من الاسم، البريد الإلكتروني، وكلمة مرور لا تقل عن 8 أحرف." });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ message: "البريد الإلكتروني مستخدم بالفعل." });
      return;
    }
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: "customer",
      active: true,
      phone,
      city,
      address: "",
      skinType: "مختلطة",
      wishlist: [],
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.users.push(newUser);
    pushNotification({
      title: `أهلاً بك في أوريليا، ${newUser.name}`,
      message: "تم إنشاء حسابك الشخصي بنجاح. يمكنك متابعة طلباتك وتخصيص روتين بشرتك من صفحة الحساب.",
      category: "system",
      targetType: "user",
      targetValue: newUser.id,
      link: "/profile"
    });
    recordActivity(newUser.name, "customer", "إنشاء حساب عميل جديد");
    persistDb();
    const token = signAuthToken(newUser);
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });
  api.post("/auth/login", (req, res) => {
    const db = getDb();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (!isValidEmail(email) || !password) {
      res.status(400).json({ message: "يرجى إدخال البريد الإلكتروني وكلمة المرور." });
      return;
    }
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ message: "بيانات الدخول غير صحيحة." });
      return;
    }
    if (!user.active) {
      res.status(403).json({ message: "تم إيقاف هذا الحساب مؤقتاً من قبل الإدارة." });
      return;
    }
    recordActivity(user.name, user.role, "تسجيل دخول ناجح");
    persistDb();
    const token = signAuthToken(user);
    res.json({ token, user: sanitizeUser(user) });
  });
  api.get("/auth/me", requireAuth, (req, res) => {
    const user = req.currentUser;
    const unreadCount = getUserNotifications(user).filter((n) => !n.read).length;
    res.json({ user: sanitizeUser(user), unreadCount });
  });
  api.put("/profile", requireAuth, (req, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.currentUser.id);
    const name = String(req.body?.name || user.name).trim();
    const phone = String(req.body?.phone ?? user.phone).trim();
    const city = String(req.body?.city ?? user.city).trim();
    const address = String(req.body?.address ?? user.address).trim();
    const skinType = String(req.body?.skinType ?? user.skinType).trim();
    if (name.length < 2) {
      res.status(400).json({ message: "يجب أن لا يقل الاسم عن حرفين." });
      return;
    }
    user.name = name;
    user.phone = phone.slice(0, 30);
    user.city = city.slice(0, 60);
    user.address = address.slice(0, 200);
    user.skinType = skinType.slice(0, 40);
    recordActivity(user.name, user.role, "تحديث بيانات الحساب الشخصي");
    persistDb();
    res.json({ user: sanitizeUser(user) });
  });
  api.put("/profile/password", requireAuth, (req, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.currentUser.id);
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      res.status(400).json({ message: "كلمة المرور الحالية غير صحيحة." });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ message: "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل." });
      return;
    }
    user.passwordHash = hashPassword(newPassword);
    pushNotification({
      title: "تم تحديث كلمة المرور",
      message: "تم تغيير كلمة المرور الخاصة بحسابك بنجاح.",
      category: "system",
      targetType: "user",
      targetValue: user.id,
      link: "/profile"
    });
    persistDb();
    res.json({ message: "تم تحديث كلمة المرور بنجاح." });
  });
  api.put("/profile/wishlist", requireAuth, (req, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.currentUser.id);
    const productId = String(req.body?.productId || "").trim();
    if (!productId || !db.products.some((p) => p.id === productId)) {
      res.status(404).json({ message: "المنتج غير موجود." });
      return;
    }
    if (!Array.isArray(user.wishlist)) {
      user.wishlist = [];
    }
    const existingIdx = user.wishlist.indexOf(productId);
    if (existingIdx === -1) {
      user.wishlist.unshift(productId);
    } else {
      user.wishlist.splice(existingIdx, 1);
    }
    persistDb();
    res.json({ user: sanitizeUser(user), saved: existingIdx === -1 });
  });
  api.get("/categories", (_req, res) => {
    const db = getDb();
    const defaultCategoryOrder = [
      { id: "cat-face", name: "مكياج الوجه", slug: "face-makeup", display_order: 1 },
      { id: "cat-eyes-makeup", name: "مكياج العيون", slug: "eye-makeup", display_order: 2 },
      { id: "cat-lips", name: "الشفاه", slug: "lips", display_order: 3 },
      { id: "cat-serum", name: "السيروم", slug: "serums", display_order: 4 },
      { id: "cat-moisturizers", name: "المرطبات", slug: "moisturizers", display_order: 5 },
      { id: "cat-eye-care", name: "العناية بالعين", slug: "eye-care", display_order: 6 },
      { id: "cat-cleansers", name: "التنظيف والماسكات", slug: "cleansers-masks", display_order: 7 },
      { id: "cat-sun", name: "الحماية من الشمس", slug: "sun-protection", display_order: 8 },
      { id: "cat-fragrance", name: "العطور والانتعاش", slug: "fragrances-mists", display_order: 9 },
      { id: "cat-hair-nails", name: "العناية بالشعر والأظافر", slug: "hair-nails", display_order: 10 },
      { id: "cat-tools", name: "أدوات التجميل", slug: "beauty-tools", display_order: 11 }
    ];
    const counts = new Map();
    for (const p of db.products) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    const categories = defaultCategoryOrder.map((cat) => ({
      ...cat,
      products_count: counts.get(cat.name) || 0
    }));
    const knownNames = new Set(defaultCategoryOrder.map((c) => c.name));
    let extraIndex = 12;
    for (const [name, count] of counts.entries()) {
      if (!knownNames.has(name)) {
        categories.push({
          id: `cat-extra-${extraIndex}`,
          name,
          slug: `category-${extraIndex}`,
          display_order: extraIndex,
          products_count: count
        });
        extraIndex += 1;
      }
    }
    res.json({ categories });
  });
  api.get("/products", (req, res) => {
    const db = getDb();
    let list = [...db.products];
    const category = String(req.query.category || "").trim();
    const search = String(req.query.search || "").trim().toLowerCase();
    const sort = String(req.query.sort || "").trim();
    if (category && category !== "الكل") {
      list = list.filter((p) => p.category === category);
    }
    if (search) {
      list = list.filter(
        (p) => p.name.toLowerCase().includes(search) || p.subtitle.toLowerCase().includes(search) || p.category.toLowerCase().includes(search)
      );
    }
    if (sort === "price_asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === "price_desc") {
      list.sort((a, b) => b.price - a.price);
    }
    res.json({ products: list });
  });
  api.get("/products/:id", (req, res) => {
    const db = getDb();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ message: "المنتج غير موجود." });
      return;
    }
    res.json({ product });
  });
  api.get("/products/:id/reviews", (req, res) => {
    const db = getDb();
    const reviews = db.reviews.filter((r) => r.productId === req.params.id);
    res.json({ reviews });
  });
  api.post("/products/:id/reviews", requireAuth, (req, res) => {
    const db = getDb();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ message: "المنتج غير موجود." });
      return;
    }
    const rating = Math.floor(Number(req.body?.rating));
    const comment = String(req.body?.comment || "").trim();
    if (!Number.isFinite(rating) || rating < 1 || rating > 5 || comment.length < 4) {
      res.status(400).json({ message: "يرجى اختيار تقييم من 1 إلى 5 وكتابة تعليق واضح." });
      return;
    }
    const user = req.currentUser;
    const review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      productId: product.id,
      userId: user.id,
      authorName: user.name,
      skinType: user.skinType || "مختلطة",
      rating,
      comment: comment.slice(0, 400),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.reviews.unshift(review);
    recordActivity(user.name, user.role, `إضافة تقييم على: ${product.name}`);
    persistDb();
    res.status(201).json({ review });
  });
  api.post("/products", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const name = String(req.body?.name || "").trim();
    const subtitle = String(req.body?.subtitle || "").trim();
    const category = String(req.body?.category || "السيروم").trim();
    const price = Number(req.body?.price);
    const stock = Number(req.body?.stock);
    const volume = String(req.body?.volume || "30 مل").trim();
    const description = String(req.body?.description || "").trim();
    const badge = String(req.body?.badge || "جديد").trim();
    const howToUse = String(req.body?.howToUse || "يطبق يومياً على بشرة نظيفة.").trim();
    const ingredientsRaw = Array.isArray(req.body?.ingredients) ? req.body.ingredients : [];
    const ingredients = ingredientsRaw.map((i) => String(i).trim()).filter(Boolean);
    const imageUrl = String(req.body?.imageUrl || "").trim();
    if (name.length < 2 || !Number.isFinite(price) || price <= 0 || !Number.isFinite(stock) || stock < 0) {
      res.status(400).json({ message: "يرجى التحقق من اسم المنتج والسعر والكمية المتوفرة." });
      return;
    }
    const safeImageUrl = resolveProductImage(category, imageUrl);
    const created = {
      id: `p-${crypto.randomUUID().slice(0, 6)}`,
      sku: `AUR-${Math.floor(100 + Math.random() * 899)}`,
      name,
      subtitle: subtitle || "Aurelia Botanical Formula",
      category,
      price: Math.round(price),
      volume,
      stock: Math.floor(stock),
      featured: Boolean(req.body?.featured),
      badge: badge.slice(0, 24),
      description: description || "مستحضر تجميلي نباتي مصمم بعناية فائقة.",
      ingredients: ingredients.length > 0 ? ingredients : ["خلاصة نباتية نقية"],
      howToUse,
      imageUrl: safeImageUrl,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.products.unshift(created);
    pushNotification({
      title: `منتج جديد: ${created.name}`,
      message: `أضيف حديثاً إلى قسم ${created.category} بسعر ${created.price} ر.س.`,
      category: "promo",
      targetType: "all",
      targetValue: "*",
      link: `/product/${created.id}`
    });
    recordActivity(req.currentUser.name, req.currentUser.role, `إضافة منتج جديد: ${created.name}`);
    persistDb();
    res.status(201).json({ product: created });
  });
  api.put("/products/:id", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ message: "المنتج غير موجود." });
      return;
    }
    const price = req.body?.price !== void 0 ? Number(req.body.price) : product.price;
    const stock = req.body?.stock !== void 0 ? Number(req.body.stock) : product.stock;
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(stock) || stock < 0) {
      res.status(400).json({ message: "السعر والمخزون يجب أن يكونا أرقاماً صالحة." });
      return;
    }
    product.name = String(req.body?.name ?? product.name).trim() || product.name;
    product.subtitle = String(req.body?.subtitle ?? product.subtitle).trim();
    product.category = String(req.body?.category ?? product.category).trim();
    product.price = Math.round(price);
    product.stock = Math.floor(stock);
    product.volume = String(req.body?.volume ?? product.volume).trim();
    product.badge = String(req.body?.badge ?? product.badge).trim().slice(0, 24);
    product.description = String(req.body?.description ?? product.description).trim();
    if (req.body?.imageUrl !== void 0 || !product.imageUrl) {
      product.imageUrl = resolveProductImage(
        product.category,
        String(req.body?.imageUrl ?? product.imageUrl ?? "")
      );
    }
    if (req.body?.featured !== void 0) {
      product.featured = Boolean(req.body.featured);
    }
    if (product.stock <= 5) {
      pushNotification({
        title: `تنبيه انخفاض المخزون: ${product.name}`,
        message: `المتبقي في المستودع ${product.stock} قطع فقط.`,
        category: "stock",
        targetType: "role",
        targetValue: "manager",
        link: "/manager"
      });
    }
    recordActivity(req.currentUser.name, req.currentUser.role, `تحديث المنتج: ${product.name}`);
    persistDb();
    res.json({ product });
  });
  api.delete("/products/:id", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ message: "المنتج غير موجود." });
      return;
    }
    const [removed] = db.products.splice(idx, 1);
    recordActivity(req.currentUser.name, req.currentUser.role, `حذف المنتج: ${removed.name}`);
    persistDb();
    res.json({ message: "تم حذف المنتج بنجاح." });
  });
  function evaluateCoupon(rawCode, lineItems, subtotal) {
    const db = getDb();
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: "يرجى إدخال كود الخصم." };
    }
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalized);
    const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (!coupon || !coupon.active || (coupon.expiresAt && coupon.expiresAt < todayIso)) {
      return { ok: false, message: "كود الخصم غير صالح أو منتهي الصلاحية." };
    }
    if (subtotal < coupon.minOrder) {
      return {
        ok: false,
        message: `الحد الأدنى لاستخدام الكود ${coupon.code} هو ${coupon.minOrder} ر.س.`
      };
    }
    const eligibleSubtotal = coupon.category === "الكل" ? subtotal : lineItems.filter((item) => item.category === coupon.category).reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (eligibleSubtotal <= 0) {
      return {
        ok: false,
        message: `هذا الكوبون مخصص لمستحضرات فئة "${coupon.category}" فقط.`
      };
    }
    let discountAmount = 0;
    if (coupon.discountType === "percent") {
      discountAmount = Math.round(eligibleSubtotal * coupon.discountValue / 100);
    } else {
      discountAmount = Math.min(eligibleSubtotal, Math.round(coupon.discountValue));
    }
    discountAmount = Math.max(0, Math.min(subtotal, discountAmount));
    return { ok: true, coupon, discountAmount };
  }
  api.get("/offers", (_req, res) => {
    const db = getDb();
    res.json({
      promotions: db.promotions.filter((p) => p.active),
      coupons: db.coupons.filter((c) => c.active)
    });
  });
  api.get("/manage/offers", requireAuth, requireRole(["manager", "admin"]), (_req, res) => {
    const db = getDb();
    res.json({
      promotions: db.promotions,
      coupons: db.coupons
    });
  });
  api.post("/coupons/validate", (req, res) => {
    const db = getDb();
    const code = String(req.body?.code || "");
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ message: "أضيفي مستحضراً واحداً على الأقل إلى الحقيبة لتطبيق الكوبون." });
      return;
    }
    const lineItems = [];
    let subtotal = 0;
    for (const raw of rawItems) {
      const product = db.products.find((p) => p.id === String(raw?.productId || ""));
      const quantity = Math.floor(Number(raw?.quantity));
      if (!product || !Number.isFinite(quantity) || quantity < 1) continue;
      lineItems.push({
        productId: product.id,
        price: product.price,
        quantity,
        category: product.category
      });
      subtotal += product.price * quantity;
    }
    const result = evaluateCoupon(code, lineItems, subtotal);
    if (!result.ok) {
      res.status(400).json({ message: result.message });
      return;
    }
    res.json({
      valid: true,
      coupon: result.coupon,
      discountAmount: result.discountAmount
    });
  });
  api.post("/coupons", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const code = String(req.body?.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const title = String(req.body?.title || "").trim();
    const discountType = req.body?.discountType === "fixed" ? "fixed" : "percent";
    const discountValue = Number(req.body?.discountValue);
    const minOrder = Math.max(0, Math.round(Number(req.body?.minOrder) || 0));
    const category = String(req.body?.category || "الكل").trim();
    const expiresAt = String(req.body?.expiresAt || "2026-12-31").trim();
    if (code.length < 3 || title.length < 3 || !Number.isFinite(discountValue) || discountValue <= 0) {
      res.status(400).json({ message: "يرجى إدخال كود خصم صالح وعنوان وقيمة خصم صحيحة." });
      return;
    }
    if (discountType === "percent" && discountValue > 80) {
      res.status(400).json({ message: "نسبة الخصم لا يمكن أن تتجاوز 80%." });
      return;
    }
    if (db.coupons.some((c) => c.code.toUpperCase() === code)) {
      res.status(409).json({ message: "كود الخصم موجود مسبقاً." });
      return;
    }
    const coupon = {
      id: `cpn-${crypto.randomUUID().slice(0, 6)}`,
      code,
      title,
      discountType,
      discountValue: Math.round(discountValue),
      minOrder,
      category,
      expiresAt,
      active: true,
      usageCount: 0,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.coupons.unshift(coupon);
    pushNotification({
      title: `كوبون خصم جديد: ${coupon.code}`,
      message: `${coupon.title} — استخدمي الكود عند إتمام الطلب.`,
      category: "promo",
      targetType: "all",
      targetValue: "*",
      link: "/offers"
    });
    recordActivity(req.currentUser.name, req.currentUser.role, `إنشاء كوبون خصم: ${coupon.code}`);
    persistDb();
    res.status(201).json({ coupon });
  });
  api.patch("/coupons/:id", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const coupon = db.coupons.find((c) => c.id === req.params.id);
    if (!coupon) {
      res.status(404).json({ message: "الكوبون غير موجود." });
      return;
    }
    if (req.body?.active !== void 0) {
      coupon.active = Boolean(req.body.active);
    }
    recordActivity(req.currentUser.name, req.currentUser.role, `تحديث حالة الكوبون ${coupon.code}`);
    persistDb();
    res.json({ coupon });
  });
  api.delete("/coupons/:id", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const idx = db.coupons.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ message: "الكوبون غير موجود." });
      return;
    }
    const [removed] = db.coupons.splice(idx, 1);
    recordActivity(req.currentUser.name, req.currentUser.role, `حذف الكوبون ${removed.code}`);
    persistDb();
    res.json({ message: "تم حذف الكوبون." });
  });
  api.post("/offers", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const headline = String(req.body?.headline || "").trim();
    const kicker = String(req.body?.kicker || "عرض خاص").trim();
    const description = String(req.body?.description || "").trim();
    const discountLabel = String(req.body?.discountLabel || "").trim();
    const couponCode = String(req.body?.couponCode || "").trim().toUpperCase();
    const targetCategory = String(req.body?.targetCategory || "الكل").trim();
    const validUntil = String(req.body?.validUntil || "2026-12-31").trim();
    const imageUrlRaw = String(req.body?.imageUrl || "").trim();
    const imageUrl = imageUrlRaw.startsWith("/src/assets/images/") ? imageUrlRaw : "/src/assets/images/hero_cosmetics_atelier_1797450125862.jpg";
    if (headline.length < 3 || description.length < 5 || !discountLabel) {
      res.status(400).json({ message: "يرجى استكمال عنوان العرض والوصف وقيمة الخصم." });
      return;
    }
    const promo = {
      id: `promo-${crypto.randomUUID().slice(0, 6)}`,
      kicker,
      headline,
      description,
      discountLabel,
      couponCode,
      targetCategory,
      imageUrl,
      validUntil,
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.promotions.unshift(promo);
    pushNotification({
      title: `إعلان عرض جديد: ${promo.headline}`,
      message: promo.description,
      category: "promo",
      targetType: "all",
      targetValue: "*",
      link: "/offers"
    });
    recordActivity(req.currentUser.name, req.currentUser.role, `نشر إعلان عرض: ${promo.headline}`);
    persistDb();
    res.status(201).json({ promotion: promo });
  });
  api.delete("/offers/:id", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const idx = db.promotions.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ message: "العرض غير موجود." });
      return;
    }
    const [removed] = db.promotions.splice(idx, 1);
    recordActivity(req.currentUser.name, req.currentUser.role, `حذف العرض: ${removed.headline}`);
    persistDb();
    res.json({ message: "تم حذف الإعلان." });
  });
  api.post("/orders", (req, res) => {
    const db = getDb();
    const user = resolveOptionalUser(req);
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const customerName = String(req.body?.customerName || user?.name || "").trim();
    const rawGuestEmail = String(req.body?.customerEmail || "").trim().toLowerCase();
    const customerEmail = user?.email || (isValidEmail(rawGuestEmail) ? rawGuestEmail : "");
    const phone = String(req.body?.phone || user?.phone || "").trim();
    const city = String(req.body?.city || user?.city || "").trim();
    const address = String(req.body?.address || user?.address || "").trim();
    const rawPaymentMethod = String(req.body?.paymentMethod || "cod").trim();
    const allowedMethods = ["cod", "card", "jawali_pay", "paypal", "bank_transfer"];
    if (!allowedMethods.includes(rawPaymentMethod)) {
      res.status(400).json({ message: "وسيلة الدفع المختارة غير صالحة." });
      return;
    }
    const paymentMethod = rawPaymentMethod;
    let paymentDetails = PAYMENT_METHOD_LABELS[paymentMethod];
    if (paymentMethod === "jawali_pay") {
      const walletPhone = String(req.body?.walletPhone || "").trim();
      const digitsOnly = walletPhone.replace(/\D/g, "");
      if (digitsOnly.length < 8 || digitsOnly.length > 15) {
        res.status(400).json({ message: "يرجى إدخال رقم محفظة جوال باي صحيح (8 أرقام على الأقل)." });
        return;
      }
      const masked = digitsOnly.length >= 4 ? `****${digitsOnly.slice(-4)}` : digitsOnly;
      paymentDetails = `محفظة جوال باي (${masked})`;
    } else if (paymentMethod === "paypal") {
      const paypalEmail = String(req.body?.paypalEmail || "").trim().toLowerCase();
      if (!isValidEmail(paypalEmail)) {
        res.status(400).json({ message: "يرجى إدخال بريد إلكتروني صحيح لحساب PayPal." });
        return;
      }
      paymentDetails = `PayPal (${paypalEmail})`;
    } else if (paymentMethod === "bank_transfer") {
      const bankReference = String(req.body?.bankReference || "").trim();
      const bankPhone = String(req.body?.bankPhone || "").trim();
      const bankPhoneDigits = bankPhone.replace(/\D/g, "");
      if (bankReference.length < 3 || bankReference.length > 80) {
        res.status(400).json({ message: "يرجى إدخال اسم المحوّل أو رقم مرجع التحويل البنكي (3 أحرف على الأقل)." });
        return;
      }
      if (bankPhoneDigits.length < 8 || bankPhoneDigits.length > 15) {
        res.status(400).json({ message: "يرجى إدخال رقم الهاتف المرتبط بالحساب البنكي (8 أرقام على الأقل)." });
        return;
      }
      const maskedBankPhone = `****${bankPhoneDigits.slice(-4)}`;
      paymentDetails = `تحويل بنكي (${bankReference} · هاتف ${maskedBankPhone})`;
    }
    const submittedCouponCode = String(req.body?.couponCode || "").trim().toUpperCase();
    if (rawItems.length === 0 || customerName.length < 2 || phone.length < 7 || !city || address.length < 4) {
      res.status(400).json({ message: "يرجى استكمال بيانات التوصيل والتأكد من وجود منتجات في السلة." });
      return;
    }
    const validatedItems = [];
    const evalLineItems = [];
    let subtotal = 0;
    for (const raw of rawItems) {
      const productId = String(raw?.productId || "");
      const quantity = Math.floor(Number(raw?.quantity));
      if (!productId || !Number.isFinite(quantity) || quantity < 1 || quantity > 20) {
        res.status(400).json({ message: "كمية غير صالحة لأحد المنتجات." });
        return;
      }
      const product = db.products.find((p) => p.id === productId);
      if (!product) {
        res.status(404).json({ message: "أحد المنتجات المختارة غير متاح حالياً." });
        return;
      }
      if (product.stock < quantity) {
        res.status(409).json({ message: `الكمية المطلوبة من "${product.name}" تتجاوز المخزون المتاح (${product.stock}).` });
        return;
      }
      validatedItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        volume: product.volume
      });
      evalLineItems.push({
        productId: product.id,
        price: product.price,
        quantity,
        category: product.category
      });
      subtotal += product.price * quantity;
    }
    let discountAmount = 0;
    let appliedCouponCode;
    if (submittedCouponCode) {
      const couponEval = evaluateCoupon(submittedCouponCode, evalLineItems, subtotal);
      if (!couponEval.ok) {
        res.status(400).json({ message: couponEval.message });
        return;
      }
      discountAmount = couponEval.discountAmount;
      appliedCouponCode = couponEval.coupon.code;
      couponEval.coupon.usageCount += 1;
    }
    for (const item of validatedItems) {
      const product = db.products.find((p) => p.id === item.productId);
      product.stock -= item.quantity;
    }
    const shippingFee = subtotal >= 350 ? 0 : 25;
    const total = Math.max(0, subtotal - discountAmount) + shippingFee;
    const highestOrderNum = db.orders.reduce((max, o) => {
      const parsedNum = Number(String(o.orderNumber || "").replace(/\D/g, ""));
      return Number.isFinite(parsedNum) && parsedNum > max ? parsedNum : max;
    }, 1040);
    const orderNumber = `AUR-${highestOrderNum + 1}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber,
      userId: user ? user.id : "guest",
      customerName,
      customerEmail,
      phone,
      city,
      address,
      paymentMethod,
      paymentDetails,
      items: validatedItems,
      subtotal,
      discountAmount,
      couponCode: appliedCouponCode,
      shippingFee,
      total,
      status: "pending",
      createdAt: now,
      updatedAt: now
    };
    db.orders.unshift(order);
    if (user) {
      pushNotification({
        title: `تم استلام طلبك #${order.orderNumber}`,
        message: `شكراً لاختيارك أوريليا. إجمالي الطلب ${order.total} ر.س (${PAYMENT_METHOD_LABELS[paymentMethod]}) وحالته الآن: قيد المراجعة.`,
        category: "order",
        targetType: "user",
        targetValue: user.id,
        link: "/profile"
      });
    }
    pushNotification({
      title: `طلب ${user ? "جديد" : "مباشر (زائر)"} #${order.orderNumber}`,
      message: `قام ${customerName} بإتمام طلب بقيمة ${order.total} ر.س عبر ${PAYMENT_METHOD_LABELS[paymentMethod]}.`,
      category: "order",
      targetType: "role",
      targetValue: "manager",
      link: "/manager"
    });
    recordActivity(
      user ? user.name : `${customerName} (زائر)`,
      user ? user.role : "system",
      `إنشاء طلب جديد #${order.orderNumber} بقيمة ${order.total} ر.س (${PAYMENT_METHOD_LABELS[paymentMethod]})`
    );
    persistDb();
    res.status(201).json({ order });
  });
  api.get("/orders/mine", requireAuth, (req, res) => {
    const db = getDb();
    const orders = db.orders.filter((o) => o.userId === req.currentUser.id);
    res.json({ orders });
  });
  api.get("/orders", requireAuth, requireRole(["manager", "admin"]), (_req, res) => {
    const db = getDb();
    res.json({ orders: db.orders });
  });
  api.patch("/orders/:id/status", requireAuth, requireRole(["manager", "admin"]), (req, res) => {
    const db = getDb();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ message: "الطلب غير موجود." });
      return;
    }
    const status = String(req.body?.status || "");
    if (!Object.keys(ORDER_STATUS_LABELS).includes(status)) {
      res.status(400).json({ message: "حالة الطلب غير صالحة." });
      return;
    }
    order.status = status;
    order.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    if (order.userId && order.userId !== "guest") {
      pushNotification({
        title: `تحديث حالة الطلب #${order.orderNumber}`,
        message: `أصبحت حالة طلبك الآن: ${ORDER_STATUS_LABELS[status]}.`,
        category: "order",
        targetType: "user",
        targetValue: order.userId,
        link: "/profile"
      });
    }
    recordActivity(
      req.currentUser.name,
      req.currentUser.role,
      `تحديث حالة الطلب #${order.orderNumber} إلى ${ORDER_STATUS_LABELS[status]}`
    );
    persistDb();
    res.json({ order });
  });
  api.get("/notifications", requireAuth, (req, res) => {
    const items = getUserNotifications(req.currentUser);
    const unreadCount = items.filter((i) => !i.read).length;
    res.json({ notifications: items, unreadCount });
  });
  api.patch("/notifications/:id/read", requireAuth, (req, res) => {
    const db = getDb();
    const user = req.currentUser;
    const notif = db.notifications.find((n) => n.id === req.params.id);
    const visible = notif && (notif.targetType === "all" || notif.targetType === "role" && notif.targetValue === user.role || notif.targetType === "user" && notif.targetValue === user.id);
    if (!visible) {
      res.status(404).json({ message: "الإشعار غير موجود." });
      return;
    }
    if (!notif.readBy.includes(user.id)) {
      notif.readBy.push(user.id);
      persistDb();
    }
    res.json({ message: "تم التحديث." });
  });
  api.post("/notifications/read-all", requireAuth, (req, res) => {
    const db = getDb();
    const user = req.currentUser;
    for (const n of db.notifications) {
      const visible = n.targetType === "all" || n.targetType === "role" && n.targetValue === user.role || n.targetType === "user" && n.targetValue === user.id;
      if (visible && !n.readBy.includes(user.id)) {
        n.readBy.push(user.id);
      }
    }
    persistDb();
    res.json({ message: "تم تحديد جميع الإشعارات كمقروءة." });
  });
  api.post("/notifications/broadcast", requireAuth, requireRole(["admin"]), (req, res) => {
    const title = String(req.body?.title || "").trim();
    const message = String(req.body?.message || "").trim();
    const targetType = req.body?.targetType === "role" ? "role" : "all";
    const targetValue = targetType === "role" ? String(req.body?.targetValue || "customer") : "*";
    const category = ["promo", "system", "order", "stock"].includes(req.body?.category) ? req.body.category : "promo";
    if (title.length < 3 || message.length < 5) {
      res.status(400).json({ message: "يرجى كتابة عنوان ومحتوى الإشعار." });
      return;
    }
    const created = pushNotification({
      title,
      message,
      category,
      targetType,
      targetValue,
      link: category === "promo" ? "/shop" : "/notifications"
    });
    recordActivity(req.currentUser.name, "admin", `إرسال إشعار جماعي: ${title}`);
    persistDb();
    res.status(201).json({ notification: created });
  });
  api.get("/admin/users", requireAuth, requireRole(["admin"]), (_req, res) => {
    const db = getDb();
    res.json({ users: db.users.map(sanitizeUser) });
  });
  api.post("/admin/users", requireAuth, requireRole(["admin"]), (req, res) => {
    const db = getDb();
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const role = ["customer", "manager", "admin"].includes(req.body?.role) ? req.body.role : "manager";
    if (name.length < 2 || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ message: "يرجى إدخال الاسم، البريد الإلكتروني، وكلمة مرور من 8 أحرف على الأقل." });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ message: "البريد الإلكتروني مسجل مسبقاً." });
      return;
    }
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      active: true,
      phone: "",
      city: "خانيونس",
      address: "",
      skinType: "مختلطة",
      wishlist: [],
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.users.push(newUser);
    pushNotification({
      title: "تم تفعيل صلاحياتك في أوريليا",
      message: `تم إنشاء حسابك بصلاحية (${role === "admin" ? "مدير عام" : role === "manager" ? "مدير متجر" : "عميل"}).`,
      category: "system",
      targetType: "user",
      targetValue: newUser.id,
      link: role === "customer" ? "/profile" : `/${role}`
    });
    recordActivity(req.currentUser.name, "admin", `إنشاء حساب (${newUser.name}) بصلاحية ${role}`);
    persistDb();
    res.status(201).json({ user: sanitizeUser(newUser) });
  });
  api.patch("/admin/users/:id", requireAuth, requireRole(["admin"]), (req, res) => {
    const db = getDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ message: "المستخدم غير موجود." });
      return;
    }
    if (target.id === req.currentUser.id) {
      res.status(400).json({ message: "لا يمكنك تعديل صلاحية أو حالة حسابك الحالي." });
      return;
    }
    if (req.body?.role && ["customer", "manager", "admin"].includes(req.body.role)) {
      target.role = req.body.role;
    }
    if (req.body?.active !== void 0) {
      target.active = Boolean(req.body.active);
    }
    pushNotification({
      title: "تحديث صلاحيات الحساب",
      message: `تم تحديث دورك الوظيفي في متجر أوريليا إلى: ${target.role === "admin" ? "مدير عام" : target.role === "manager" ? "مدير متجر" : "عميل"}.`,
      category: "system",
      targetType: "user",
      targetValue: target.id,
      link: "/profile"
    });
    recordActivity(req.currentUser.name, "admin", `تحديث صلاحيات المستخدم ${target.name}`);
    persistDb();
    res.json({ user: sanitizeUser(target) });
  });
  api.get("/admin/activity", requireAuth, requireRole(["admin"]), (_req, res) => {
    const db = getDb();
    res.json({ activity: db.activity });
  });
  app.use("/api", api);
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found");
      }
    });
  }
  const port = Number(process.env.PORT) || 3e3;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Aurelia Cosmetics Store server running on http://0.0.0.0:${port}`);
  });
}
createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
