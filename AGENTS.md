# AGENTS.md

مشروع **نقطة اتصال (Hotspot / Captive Portal)** لنظام MikroTik RouterOS بهوية **فكر سوفت (Fikr Soft)**، مع **لوحة تحكم محلية** لتعديل النصوص والألوان والإعلانات والحركات والأسعار والسرعات وأماكن بيع الكروت بدون كود.

المشروع مقسوم إلى ثلاثة أجزاء مستقلة:

| المجلد | المحتوى | التقنية |
| --- | --- | --- |
| `hotspot/` | قالب RouterOS الفعلي (HTML/CSS/JS/خطوط محلية) | بدون build، بدون مدير حزم |
| `dashboard/` | لوحة التحكم المحلية | React + Vite + TypeScript + Tailwind + Zustand + React Router |
| `dashboard/server/` | خادم الحفظ المحلي وواجهة `/api/state` | Node.js، بلا اعتماديات إضافية |
| `dashboard/data/` | ملف القوالب المحلي `templates.json` — **مستثنى من Git** | JSON |
| `backup/hotspot-original/` | نسخة ما قبل التعديل (24 ملفاً، متحقق منها بـ SHA-256) | للاستعادة فقط |
| `docs/` | توثيق التنظيم والتحليل وتعديلات القالب والتقرير النهائي | Markdown |

**لا تخلط الملفات:** لا تضع ملفات لوحة التحكم داخل `hotspot/`، ولا ملفات قالب داخل `dashboard/src/`. حزمة ZIP المصدرة يجب أن تحتوي ملفات `hotspot/` فقط (**37 ملفاً** بعد إضافة `config.js` وحذف `img/user.svg`) حتى تُرفع إلى الراوتر كما هي.

## صيغة قوالب RouterOS — اقرأ هذا أولاً

`$(...)` هي صيغة قوالب **من جهة الراوتر**، وليست JavaScript أو HTML أو jQuery:

- الشروط (`$(if ...)`، `$(elif ...)`، `$(else)`، `$(endif)`) والمتغيرات (`$(username)`، `$(link-login-only)`، `$(error)`، `$(chap-id)`، ...) يستبدلها الراوتر عند تقديم الصفحة.
- لا تحذفها ولا «توازنها» ولا تعيد تنسيقها ولا تتحقق منها كـ HTML/JSON. ملف `api.json` غير صالح كـ JSON عن قصد حتى يعالجه RouterOS. لا تضف أو تحذف فواصل.
- الشروط داخل `<script>` تُنتج كود JavaScript؛ أبقها بدون علامات اقتباس وصحيحة نحوياً **بعد** الاستبدال (انظر كتلة الإعلان في `status.html` وكتلة CHAP في `login.html`).
- حافظ على نمط علامات الاقتباس الموجود في المقارنات (`'yes'`، `"Location"`) عند إضافة شروط جديدة.
- حافظ على أسماء الملفات ومسارات الأصول النسبية كما هي — تُقدَّم الصفحات من جذر hotspot في الراوتر.

فحص سريع لتوازن الشروط (يجب أن تتساوى الأعداد في كل ملف):

```powershell
Get-ChildItem hotspot -Recurse -Include *.html,*.json | ForEach-Object {
  $t = Get-Content -Raw $_.FullName
  "{0,-26} if={1} endif={2}" -f $_.FullName.Replace((Get-Location).Path + '\', ''),
    ([regex]::Matches($t, '\$\(if\s')).Count,
    ([regex]::Matches($t, '\$\(endif\)')).Count
}
```

## خريطة صفحات القالب (`hotspot/`)

| الملف | صفحة RouterOS |
| --- | --- |
| `login.html` | نموذج تسجيل الدخول (رقم الكرت، دعم CHAP، الدخول التلقائي، المحفظة، نافذتا الأسعار وأماكن البيع، محدد السرعة، معلومات التواصل، شريط الإعلانات) |
| `alogin.html` | نجاح تسجيل الدخول ثم التحويل |
| `status.html` | تفاصيل الجلسة النشطة (بيانات RouterOS الحقيقية) / التحديث التلقائي / تغيير السرعة / تسجيل الخروج / الإعلان |
| `logout.html` | ملخص تسجيل الخروج وخيارات إعادة الدخول |
| `error.html` | صفحة خطأ تسجيل الدخول |
| `radvert.html` | صفحة الإعلان البينية |
| `rlogin.html` و `redirect.html` | تحويلات HTTP وتحويلات WISP |
| `api.json` | استجابة JSON لواجهة hotspot |
| `errors.txt` | خريطة `code = message` لرسائل الأخطاء العربية |
| `xml/*.html` | نسخ WISP من `WISPAccessGatewayParam` (login، alogin، rlogin، logout، flogout، error) |
| `md5.js` | حساب MD5 لـ CHAP، يُحمَّل فقط عند تحقق `$(if chap-id)` |
| `config.js` | عقد الإعدادات الافتراضية (`window.HOTSPOT_CONFIG`) — **نسخة 2** |
| `hotspot-config.js` | يطبّق `config.js` على DOM بعد التحميل، آمن ومعزول |
| `img/logo.svg` و `img/ad-0*.svg` | شعار فكر سوفت وإعلانات SVG محلية افتراضية |
| `fonts/*.woff2` + `fonts/OFL.txt` | خط Cairo محلي (8 ملفات) بلا أي CDN |

ملفات `xml/` مكتوبة قصداً بالشكل `<HTML> <!-- ...xml... --> </HTML>`: غلاف التعليق يخفي XML عن المتصفح بينما يقرأه RouterOS/WISP. لا تحذف الغلاف ولا تعِد تنسيقه ليصبح XHTML «صالحاً».

## عقد الإعدادات (`config.js` + `hotspot-config.js`)

- `config.js` يُنفَّذ في **المتصفح** بعد معالجة الراوتر، لذلك **لا يحتوي أي `$(...)`**. يعرّف كائن `window.HOTSPOT_CONFIG` بـ**12 قسم أعلى**: `version`، `brand`، `theme`، `ads`، `animations`، `visibility`، `login`، `status`، `logout`، `error`، `advert`، `alogin`.
- التحميل في نهاية كل صفحة مرئية، **قبل** السكربت الرئيسي للصفحة:

  ```html
  <script src="config.js"></script>
  <script src="hotspot-config.js"></script>
  ```

- ربط النصوص يتم عبر سمات `data-cfg="path.to.value"` و`data-cfg-placeholder="path.to.value"`، مع بقاء النص الافتراضي مكتوباً داخل HTML. أي مفتاح مفقود = أبقِ الافتراضي.
- إظهار/إخفاء العناصر يتم عبر `data-vis="login.wallet"` (مسار تحت `visibility.*`). التعطيل هنا يخفي العنصر بصرياً فقط دون حذف الوظيفة، ويبقى مفتاح القسم الأصلي (`login.wallet.enabled` مثلاً) مرجعاً أولاً.
- الثيم يُطبَّق بتعديل متغيرات `:root` في `css/style.css` (مثل `theme.primary → --primary`)، لا بإعادة بناء CSS. الوضع الليلي/النهاري يُختار من `theme.mode` ويُطبَّق كسمة `data-theme` على `<html>`، مع لوحتي `theme.dark` و`theme.light`.
- القوائم المتكررة (الأسعار، المتاجر، السرعات، المحفظة، الشريط المتحرك، **الإعلانات**) تُبنى عبر دوال `render*` داخل `hotspot-config.js` وتُنادى من مصفوفة خطوات محمية بـ `try/catch`.
- **الإعلانات:** قسم `ads` يبني شريطاً مستقلاً أعلى الصفحات (login/status/logout) عبر `ads.pages.*`، مع حلقة لا نهائية (استنساخ العناصر) وإيقاف عند المرور/إخفاء التبويب، وإطار مربع 1:1 وخلفية مموّهة. الصور تُخزَّن Data URL (WebP) من اللوحة.
- **الحركات:** قسم `animations` يضيف صنفاً على `body` (`anim-fade|slide|float|glow`) حسب `animations.type` و`animations.pages.*`، والمدة من `animations.duration`، مع احترام `prefers-reduced-motion`.
- **فشل التحميل لا يكسر الدخول:** إذا غاب `config.js` أو كان تالفاً يخرج `hotspot-config.js` فوراً ويبقى القالب يعمل بنصوصه الافتراضية.
- كل النصوص تُكتب عبر `textContent` / `createElement`، وليس `innerHTML` بقيم قادمة من الإعدادات.

عند إضافة خيار جديد:

1. أضف القيمة الافتراضية في `hotspot/config.js` تحت القسم المناسب.
2. أضف `data-cfg` أو `data-cfg-placeholder` في HTML مع إبقاء النص الافتراضي.
3. إن كان تكرارياً، أضف دالة `render*` في `hotspot-config.js` وادعُها من خطوات التطبيق.
4. أضف الحقل في `dashboard/src/types/config.ts` والصفحة المناسبة في `dashboard/src/pages/`.
5. تحقق من توازن الشروط، ومن أن كل `data-cfg` موجود في `config.js`، ثم اختبر عبر معاينة لوحة التحكم.

## ترابط القالب (سهل الكسر)

- **عقد تسجيل الدخول التلقائي:** `logout.html` يبني `?action=current&username=…` و `?action=new&clear=1`؛ و`login.html` يتعامل مع `action=current` / `new` / `logout-new` / `clear=1`، ويحذف هذه المعاملات عبر `history.replaceState` داخل `try/catch`، ثم يرسل النموذج تلقائياً. عدّل الملفين معاً وإلا فسيتعطل إعادة الدخول بصمت.
- `status.html` يسجّل الخروج عبر `$(link-logout)?dst=$(link-login)` كي لا يُعاد استخدام اسم المستخدم القديم.
- رابط الدخول التجريبي هو `username=T-$(mac-esc)`؛ حافظ على البادئة `T-`.
- `login.html` يحوّل الأرقام العربية-الهندية إلى أرقام إنجليزية (`convertArabicNumbers`) قبل الإرسال — حافظ على ذلك في أي حقل كرت جديد.
- مفاتيح `errors.txt` يجب أن تبقى مطابقة تماماً لأكواد أخطاء RouterOS؛ و`error.html` يعرض `$(error)`.
- **مصدر واحد للقيم التجارية بعد الربط:** كود المحفظة وعنوان الاستراحة والأسعار والمتاجر تُقرأ من `config.js`. لا تُعد كتابتها يدوياً في HTML؛ النسخ الثابتة المتبقية في `login.html` هي نسخة احتياطية فقط عند غياب الإعدادات، ويجب أن تبقى متسقة مع القيم الافتراضية.
- **محدد السرعة:** الخيارات تُبنى من `login.speed.options` (بما فيها `data-speed` و`data-rate`)، و`speedMap` يُقرأ من DOM بعد البناء. القيمة تُخزَّن في `localStorage` وكوكي `speed_select`، وتُرسَل كحقل `speed_select` في نموذجي `login` و`sendin` (مسار CHAP). الأولوية عند التحميل: آخر اختيار محفوظ ← كوكي ← `login.speed.default` ← أول خيار ظاهر. **RouterOS لا يطبّق السرعة تلقائياً** — الحقل يُرسَل فقط مع بيانات الدخول، والتفعيل يحتاج User Profile / Queue في الراوتر.
- **تغيير السرعة من صفحة الحالة:** `status.html` يوفّر زراً يفتح نافذة اختيار، ثم يحفظ السرعة ويسجّل الخروج ويعيد الدخول بمعامل `action=current&username=…` إلى `login.html`. لا يوجد متغير حالة للسرعة في RouterOS؛ هذه هي الآلية الأمينة الوحيدة.
- **التحديث التلقائي:** لا يوجد `<meta refresh>`؛ العدّاد يعمل بـ JavaScript من `$(refresh-timeout-secs)` ويحترم `status.refresh.enabled/showToggle`، ويُحفظ اختيار العميل في `localStorage.hotspot_auto_refresh`، ويتوقف داخل معاينة اللوحة وعند إخفاء التبويب.
- **بيانات الحالة حقيقية فقط:** `uptime`، `session-time-left`/`session-time-left-secs`، `bytes-out-nice` (تنزيل)، `bytes-in-nice` (رفع)، `remain-bytes-total-nice`. «السرعة الحالية» تقرأ `navigator.connection` فقط وتظهر «—» إن لم يدعمه المتصفح. لا تقدير ولا أرقام وهمية.
- **أماكن بيع الكروت:** زر `#storesButton` أسفل زر الأسعار بنفس التنسيق، ونافذة `#storesModal` تُبنى من `login.stores.items`، مع خمسة عناصر ثابتة كنسخة احتياطية.

## التنسيق (CSS)

- ملف الأنماط الوحيد: `hotspot/css/style.css`، بأقسام مرقمة. ضع القواعد الجديدة في القسم المناسب، واستخدم متغيرات `:root` بدل الألوان المكتوبة يدوياً.
- بادئات الفئات مرتبطة بالصفحة: `login-`، `status-`، `logout-`، `error-`، `redirect-`، `advert-`، `ads-`. التزم بها في أي ترميز جديد.
- خط Cairo مضمّن محلياً عبر `@font-face` من `fonts/*.woff2`؛ لا تستخدم CDN أو خطوط ويب أو صوراً خارجية: عملاء ما قبل المصادقة لا يصلون عادةً إلا إلى الراوتر. استخدم فقط `css/` و`img/` و`fonts/` و`/md5.js`.
- أصناف الحركات `anim-fade|slide|float|glow` تُضاف على `body` من `hotspot-config.js`؛ لا تكتب حركات مضمّنة داخل HTML.
- لوحة التحكم تستخدم Tailwind، لكن قالب `hotspot/` لا يعتمد عليه إطلاقاً.

## لوحة التحكم (`dashboard/`)

أوامر التشغيل (من داخل `dashboard/`):

```powershell
npm install       # مرة واحدة
npm run dev       # تطوير على http://localhost:5173 (يوفّر /api/state)
npm run typecheck # tsc --noEmit
npm run build     # typecheck + بناء إلى dist/ بمسار base: "./"
npm start         # تقديم dist + /api/state على http://127.0.0.1:4173
npm run preview   # معاينة البناء الإنتاجي (قد لا توفّر واجهة الحفظ)
```

`npm run dev` و`npm start` يستخدمان المنفذ 5173 و4173 على الترتيب، ويمكن تغيير منفذ الإنتاج بمتغير `PORT`. لا تشغّل نسختين من اللوحة على منفذين مختلفين في الوقت نفسه: كلتاهما تكتب في `dashboard/data/templates.json` نفسه وستتغلب إحداهما على الأخرى.

أهم الملفات:

| الملف | الدور |
| --- | --- |
| `src/types/config.ts` | نوع `HotspotConfig` المطابق لعقد `config.js` (نسخة 2)، و`SavedTemplate`، و`DashboardFileState` |
| `src/lib/config.ts` | قراءة الافتراضيات من `hotspot/config.js` عبر تنفيذه في `window` وهمي، ودمج عميق آمن |
| `src/lib/store.ts` | مخزن Zustand مع `persist` تحت المفتاح `fikrsoft-hotspot-dashboard-v2` (إصدار `2`) كنسخة قراءة/احتياط، و`revision` يزداد مع كل تغيير، و`hydrateFromFile` |
| `src/lib/fileStore.ts` | عميل `/api/state`: قراءة، كتابة، و`sendBeacon` عند إغلاق الصفحة |
| `src/lib/fileSync.ts` | المزامنة التلقائية: تحميل الملف عند الإقلاع، ترحيل `localStorage` القديم، حفظ مؤجل 600ms، و`saveNow()` |
| `server/templateStore.mjs` | قراءة/كتابة `data/templates.json` بكتابة ذرّية وتحقق من شكل الحالة |
| `server/index.mjs` | خادم الإنتاج: يخدم `dist` وواجهة الحفظ معاً |
| `data/templates.json` | المصدر الأساسي للقوالب والقالب النشط والمسودة (لا يُرفع إلى Git) |
| `src/lib/preview.ts` | محاكاة توجيهات RouterOS، تضمين CSS/الصور/الخطوط (`?inline`) وبناء `srcDoc` مع حارس معاينة |
| `src/lib/templateFiles.ts` | تحميل ملفات القالب الخام عبر `?raw`، والملفات الثنائية (WOFF2/ICO) عبر `?url` مع `binaryTemplatePaths()`/`templateFileCount()` |
| `src/lib/exporters.ts` | توليد `config.js` وبناء ZIP كامل عبر JSZip |
| `src/components/LivePreview.tsx` | معاينة حية مع مبدّل صفحات وأحجام هاتف/تابلت/سطح مكتب |
| `src/pages/*` | 16 صفحة تحرير (عام، دخول، حالة، خروج، رسائل، أسعار، متاجر، سرعات، محفظة، **إعلانات، حركات، إظهار/إخفاء**، ثيم، **القوالب المعدّلة**، تصدير، لوحة المعلومات) |

### قواعد حفظ القوالب (`fileSync.ts` + `templateStore.mjs`)

- المصدر الأساسي هو `dashboard/data/templates.json` بالشكل `{ schemaVersion, updatedAt, activeTemplateId, templates, draft }`. `draft` يُكتب فقط عندما لا يوجد قالب نشط، لتجنّب تكرار الإعدادات مرتين.
- `localStorage` نسخة قراءة/احتياط فقط؛ لا تعتمد عليه وحده ولا تحذفه من `persist` لأنه يسرّع الإقلاع ويحمي من فتح اللوحة بلا خادم.
- عند أول تشغيل (ملف غير موجود) تُرحَّل أي قوالب موجودة في `localStorage` تلقائياً إلى الملف، ثم يصبح الملف هو المرجع.
- كل تعديل يرفع `revision`، ويجدول `fileSync` كتابة بعد 600ms. `saveNow()` تُستخدم عند التصدير وزر الحفظ. عند إغلاق الصفحة يُرسَل `sendBeacon` بآخر حالة.
- الكتابة على الخادم ذرّية (ملف مؤقت ثم استبدال) مع حد أقصى 80MB للطلب لاستيعاب صور الإعلانات Data URL.
- إن كان الملف تالفاً (JSON غير صالح) يعيد الخادم خطأً واضحاً ولا يكتب فوقه.
- عند فتح اللوحة بلا خادم حفظ: يظهر تنبيه «حفظ الملف غير متاح»، ويبقى `localStorage` يعمل مؤقتاً، ولا تُعطَّل بقية الوظائف.
- إن عاد الملف بلا `activeTemplateId` وكانت `draft` مطابقة تماماً لأحد القوالب، يُعاد ربطها بالقالب الأحدث تلقائياً ويُثبَّت الربط في الملف. هذا يعالج الجلسات التي فقدت الربط ولا يغيّر أي بيانات.

### قواعد صفحة القوالب (`src/pages/TemplatesPage.tsx`)

- كل قالب كائن `SavedTemplate` يحتوي `id` و`name` و`createdAt` و`updatedAt` و`config` كاملاً، ويُخزَّن داخل `templates` في الملف.
- عند فتح قالب يصبح `activeTemplateId` نشطاً، وكل استدعاء لـ `update` ينسخ الإعدادات الجديدة داخل القالب تلقائياً؛ لا حاجة لحفظ يدوي.
- `reset()` (زر «قالب جديد فارغ») يفصل القالب النشط ولا يمسّ القوالب المحفوظة، ويبدأ مسودة جديدة تُحفظ في `draft`.
- الصفحة تعرض: فتح/متابعة، حفظ باسم، إعادة تسمية، حذف، وبدء مسودة جديدة. لا توجد عمليات «نسخ» أو «تحديث من الحالي» لأن كل تعديل يُحدَّث مباشرة.
- حذف القالب النشط يفصل الربط ويُبقي الإعدادات الحالية كمسودة، فلا تضيع تعديلات المستخدم.
- عند امتلاء `localStorage` بسبب صور Data URL لا تُكسر اللوحة، ويُكتم تنبيه المتصفح عندما يكون حفظ الملف مفعّلاً لأن الملف هو المرجع.

### قواعد المعاينة

- المعاينة تبني الصفحة من ملفات `hotspot/` الحقيقية بعد **محاكاة** توجيهات RouterOS. لا تعدّل `preview.ts` ليفهم بنية HTML معينة بدل المحاكاة العامة.
- إطار المعاينة معزول (sandbox بلا `allow-same-origin`)، لذلك أي كود قالب يلمس `localStorage`/`cookie`/`history.replaceState` يجب أن يبقى داخل `try/catch`، وأي `window.open` يجب أن يُعاد توجيهه.
- روابط التنقل والنماذج معطّلة داخل المعاينة فقط؛ لا تنقل هذا التعطيل إلى `hotspot/`.
- ألوان الثيم وحجم الشعار والخطوط تُطبَّق بتعديل متغيرات CSS في `srcDoc`، وليس بتعديل ملفات القالب.

### قواعد التصدير

- زر تنزيل `config.js` يُنتج ملفاً صالحاً يبدأ بتعليق توضيحي ويحتوي `window.HOTSPOT_CONFIG` كاملاً.
- زر ZIP يُنتج حزمة تحتوي **كل** ملفات `hotspot/` (**37 ملفاً**) مع `config.js` المولّد بدل الافتراضي، جاهزة للرفع اليدوي إلى الراوتر.
- لا تُضف ملفات اختبار أو `__*` أو ملفات لوحة التحكم إلى الحزمة. تحقق من عدد الملفات بعد أي تعديل على `exporters.ts`.
- الشعار والخلفية المرفوعان يُخزَّنان كـ Data URL داخل `config.js`؛ حافظ على هذا السلوك حتى تبقى الحزمة مستقلة.

## التحقق من التغييرات

لا توجد اختبارات آلية. الحد الأدنى قبل إنهاء أي تعديل:

```powershell
# 1) توازن توجيهات RouterOS (من جذر المشروع)
Get-ChildItem hotspot -Recurse -Include *.html,*.json | ForEach-Object {
  $t = Get-Content -Raw $_.FullName
  "{0,-30} if={1} endif={2}" -f $_.Name,
    ([regex]::Matches($t, '\$\(if\s')).Count,
    ([regex]::Matches($t, '\$\(endif\)')).Count
}

# 2) تغطية data-cfg و data-vis مقابل config.js (من جذر المشروع)
@'
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync("hotspot/config.js", "utf8"), ctx);
const cfg = ctx.window.HOTSPOT_CONFIG;
const has = (key) => key.split(".").reduce((o, s) => (o == null ? undefined : o[s]), cfg) !== undefined;
const missing = [];
for (const file of fs.readdirSync("hotspot").filter((f) => f.endsWith(".html"))) {
  const text = fs.readFileSync(path.join("hotspot", file), "utf8");
  for (const m of text.matchAll(/data-cfg(?:-placeholder)?="([^"]+)"/g)) {
    if (!has(m[1])) missing.push(file + ": data-cfg " + m[1]);
  }
  for (const m of text.matchAll(/data-vis="([^"]+)"/g)) {
    if (!has("visibility." + m[1])) missing.push(file + ": data-vis " + m[1]);
  }
}
console.log(missing.length ? missing.join("\n") : "all data-cfg / data-vis keys resolve");
'@ | node -

# 3) لوحة التحكم
Set-Location dashboard
npm run typecheck
npm run build
```

فحص ملف القوالب (من جذر المشروع، بعد تشغيل اللوحة مرة واحدة على الأقل):

```powershell
@'
const fs = require("fs");
const file = "dashboard/data/templates.json";
if (!fs.existsSync(file)) {
  console.log("لا يوجد ملف قوالب بعد — طبيعي قبل أول تشغيل");
  process.exit(0);
}
const state = JSON.parse(fs.readFileSync(file, "utf8"));
const ok =
  state.activeTemplateId === null ||
  state.templates.some((template) => template.id === state.activeTemplateId);
console.log(ok ? "templates.json صالح" : "activeTemplateId لا يطابق أي قالب");
process.exit(ok ? 0 : 1);
'@ | node -
```

- افتح اللوحة عبر `npm run dev`، أنشئ قالباً، عدّل حقلاً، ثم أعد تحميل الصفحة وتحقق من بقاء القالب والقيمة.
- امسح `localStorage` من أدوات المتصفح وأعد التحميل: يجب أن تظهر القوالب من `templates.json` وحدها.
- لا تشغّل نسختي لوحة على منفذين مختلفين أثناء الاختبار لأنهما تكتبان الملف نفسه.

- فتح القالب مباشرة في المتصفح سيُظهر نص `$(...)` الخام — هذا متوقع وليس خطأً يجب إصلاحه.
- تحقق من أن كل `$(if …)` له `$(endif)` مطابق، ومن بقاء روابط الأصول والمسارات نسبية.
- اختبر المعاينة في `npm run dev` لكل صفحات القالب الست، وافتح نافذتي الأسعار والمتاجر، وجرّب تصدير `config.js` وZIP.
- عند تصدير ZIP تأكد من أن عدد الملفات **37** (بما فيها `fonts/` الثمانية و`config.js` المولّد).
- لا توجد أتمتة نشر؛ التحقق النهائي يتم على راوتر RouterOS حقيقي.

## الاستعادة

نسخة ما قبل أي تعديل محفوظة في `backup/hotspot-original/` (تم التحقق منها بـ SHA-256 قبل النقل). لا تحذفها ولا تعدّل ملفاتها إلا بتأكيد صريح من المستخدم. عند الشك في تغيير كاسر، قارن الملف بنسخته في `backup/`.

توجد أيضاً نسخة أمان من حالة `hotspot/` (34 ملفاً) قبل إعادة التصميم في `C:\Users\younii\AppData\Local\Temp\opencode\hotspot-v1`؛ هي نسخة مؤقتة لا تُشحن مع المشروع.
