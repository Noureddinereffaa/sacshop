# Sacshop — متجر الطباعة والتغليف (الدفع عند الاستلام)

متجر إلكتروني للطباعة والأكياس المخصصة في الجزائر، مبني على **Next.js 16 (App Router)** و **Supabase** و **Tailwind CSS v4** و **TypeScript**، مع لوحة تحكم إدارية كاملة ونشر عبر Railway (nixpacks).

## المزايا الرئيسية

- كتالوج منتجات مع تسعير مصفوفي (حسب المقاس واللون وعدد ألوان الطباعة).
- سلة مشتريات (Zustand + persist) مع خصومات ترحيبية وعروض VIP وكوبونات خصم.
- لوحة تحكم `/admin`: طلبات، منتجات، مخزون، زبائن، كوبونات، عروض، تقارير، روابط إعلانات، إعدادات.
- إدارة مخزون مع حركات (in/out/adjustment/return) وتنبيهات نفاد.
- روابط إعلانات قصيرة `/go/[slug]` لحملات فيسبوك مع عدّ نقرات ومعاينة OG.
- حماية API: جلسة أدمن موقّعة HMAC (كوكي httpOnly) + تحديد معدل الطلبات (Upstash Redis مع fallback داخل الذاكرة).

## البنية

```
src/
  app/                  صفحات App Router + API Routes
    api/                نقاط النهاية (customer, coupons, inventory, upload, short-links ...)
    admin/              لوحة التحكم (/admin/*)
    go/[slug]/          صفحة معاينة روابط الإعلانات
  components/           مكونات الواجهة
  lib/                  supabase.ts (عملاء)، supabaseAdmin.ts، adminAuth.ts، redis.ts، rateLimit.ts، siteUrl.ts
  store/                Zustand stores (سلة، إعدادات، إضافة سريعة)
  types/                أنواع TypeScript المشتركة
supabase/migrations/    مخططات قاعدة البيانات (ترتيب تنفيذ رقمي)
scripts/                سكربتات صيانة واختبار
  db/                   سكربتات قاعدة البيانات (seed, settings)
docs/archive/           توثيق تاريخي
```

## المتغيرات البيئية

| المتغير | الوصف |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | مفتاح anon للواجهة العامة (أو `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`) |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح الخدمة للـ API الإدارية فقط — لا يُكشف للعميل أبدًا |
| `ADMIN_PASSWORD` | كلمة مرور لوحة التحكم — **بدونها يرفض الخادم المصادقة** |
| `NEXT_PUBLIC_SITE_URL` | نطاق الموقع (افتراضي: serviceserigraphie.com) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | تحديد معدل الطلبات والتخزين المؤقت (اختياري — fallback داخل الذاكرة) |

## التشغيل

```bash
npm install
npm run dev          # التطوير
npm run build        # بناء الإنتاج
npm start            # تشغيل الإنتاج
npx tsc --noEmit     # فحص الأنواع (نفس خطوة CI)
npm run test:coupons # اختبار الكوبونات (يتطلب env حية)
```

## قواعد المشروع

- **لا تنشئ عملاء Supabase على مستوى الوحدة** — استخدم `getSupabase()` / `getSupabaseAdmin()` مع فحص القيمة، واحرس أي استخدام للتصدير `supabase` بـ `if (!supabase)`.
- الوصول الإداري لقاعدة البيانات يتم عبر API Routes مع `requireAdmin()` — وليس من المتصفح.
- نطاق الموقع دائمًا من `@/lib/siteUrl` — لا تكرّر النطاق المضمّن.
- **لا تضع مفاتيح أو كلمات مرور في الكود** — كل الأسرار من متغيرات البيئة فقط (سكربتات `scripts/` تفشل صراحة بدونها).
- ملفات SQL الجديدة تذهب إلى `supabase/migrations/` برقم تسلسلي (`.gitignore` يستثنيها).
- نصوص الواجهة بالعربية والعملة `د.ج`.

## النشر

النشر مضبوط عبر `nixpacks.toml` (Node 20 → `npm ci` → `npm run build` → `npm start`)، وCI على GitHub Actions يشغّل `tsc --noEmit` + `next build` على كل push أو PR لـ main. لا تدمج PR قبل نجاح علامة CI.

> ⚠️ ملاحظة أمنية: مفاتيح Supabase القديمة ظهرت سابقًا في تاريخ git — بعد تدوير المفتاح، نظّف الـ history بأداة مثل `git filter-repo` إذا لزم.
