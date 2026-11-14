# تحليل قالب MikroTik Hotspot — المرحلة 2

## 1) الصفحات وتدفق الاستخدام

```
طلب أي موقع
   │
   ├─ غير مسجّل → rlogin.html / redirect.html (تحويل WISP/HTTP)
   │
   ├─ login.html ──(كرت صحيح)──► alogin.html ──► الصفحة المطلوبة
   │      │
   │      └─(خطأ)──► error.html
   │
   ├─ status.html (الجلسة النشطة، الإعلان، تسجيل الخروج)
   │      └─ logout.html (ملخص الجلسة + إعادة الدخول)
   │
   ├─ radvert.html (إعلان إجباري ثم العودة)
   └─ api.json (واجهة JSON لبروتوكول الـ hotspot)
```

ملفات `xml/*.html` هي استجابات WISP (WISPAccessGatewayParam) تُغلف داخل تعليق HTML، ويقرأها RouterOS حسب الحالة.

## 2) جرد الملفات

| الملف | الوظيفة | الحالة |
| --- | --- | --- |
| `login.html` | نموذج الدخول، المحفظة، الأسعار، السرعات، الدخول التجريبي | مستخدم |
| `alogin.html` | نجاح الدخول ثم التحويل | مستخدم |
| `status.html` | تفاصيل الجلسة، الإعلان، الخروج | مستخدم |
| `logout.html` | ملخص الجلسة وخيارات إعادة الدخول | مستخدم |
| `error.html` | صفحة الأخطاء | مستخدم |
| `radvert.html` | صفحة الإعلان الإجباري | مستخدم |
| `redirect.html`, `rlogin.html` | تحويل HTTP/WISP | مستخدم |
| `errors.txt` | خريطة أكواد أخطاء RouterOS إلى رسائل عربية | مستخدم |
| `api.json` | استجابة JSON (captive API) | مستخدم |
| `md5.js` | MD5 لمصادقة CHAP | مستخدم عند وجود `chap-id` |
| `css/style.css` | كل تنسيقات القالب (18 قسماً) | مستخدم |
| `img/jaib.svg` | شعار محفظة جيب | مستخدم |
| `img/password.svg` | أيقونة حقل الكرت | مستخدم |
| `img/user.svg` | — | **غير مستخدم** |
| `xml/*.html` + `.xsd` | استجابات WISP | مستخدمة بواسطة RouterOS |

## 3) متغيرات MikroTik المستخدمة

- **login.html:** `chap-id`, `chap-challenge`, `link-login-only`, `link-orig`, `link-orig-esc`, `link-status`, `mac-esc`, `trial`, `error`.
- **status.html:** `refresh-timeout`, `refresh-timeout-secs`, `advert-pending`, `link-advert`, `link-logout`, `link-login`, `login-by`, `login-by-mac`, `username`, `ip`, `bytes-in-nice`, `bytes-out-nice`, `uptime`, `session-time-left`, `blocked`.
- **logout.html:** `link-login`, `username`, `ip`, `mac`, `uptime`, `session-time-left`, `bytes-in-nice`, `bytes-out-nice`.
- **alogin.html:** `popup`, `link-status`, `link-redirect`, `link-redirect-esc`.
- **error.html:** `error`, `link-login`.
- **radvert.html:** `link-orig-esc`, `link-redirect`, `link-redirect-esc`.
- **redirect.html / rlogin.html:** `http-status`, `http-header`, `link-redirect`, `hostname`, `location-id`, `location-name`, `link-login-only`.
- **api.json:** `logged-in`, `link-login-only`, `session-timeout-secs`, `remain-bytes-total`.
- **xml/login.html:** `hostname`, `error-type`, `error`, `radius18[1..4]`.
- **xml/alogin.html:** `link-logout`, `link-redirect`, `radius18[0..4]`.

## 4) وظائف JavaScript الحالية

| الملف | الدوال |
| --- | --- |
| `login.html` | `convertArabicNumbers`, `loginWithCode`, `doLogin`, `clearAutoLoginState`, `sanitizeAutoLoginUrl`, `openPricesModal`, `closePricesModal`, `copyNetNumber`, محدد السرعة (`selectSpeed`, `openSpeedModal`, `closeSpeedModal`, `initSpeedSelector`) |
| `status.html` | `openAdvert`, `focusAdvert`, `openLogout` |
| `logout.html` | `openPreviousLogin`, `openNewLogin`, `clearRedirectTimer` |
| `radvert.html` | `openOrig`, `openAd`, `openAdvert` |
| `alogin.html` | `startClock` |

ملاحظة حساسة: `loginWithCode` يستخدم نموذجين: `login` (PAP) و`sendin` (CHAP). أي حقل جديد يجب إضافته إلى النموذجين أو مزامنته قبل `sendin.submit()`.

## 5) نظام التصميم

- 18 قسماً في `css/style.css`، أولها متغيرات `:root` (ألوان، أنصاف أقطار، خط `Tahoma`, عرض الحاوية، ارتفاع الحقل والزر).
- بادئات الفئات: `login-`, `status-`, `logout-`, `error-`, `redirect-`, `advert-`.
- لا توجد خطوط أو أيقونات أو صور خارجية؛ كل الأصول محلية.
- الصفحات كلها `lang="ar" dir="rtl"`.

## 6) العناصر القابلة للتخصيص (مرتبطة بعنصر حقيقي)

### الهوية والعامة
اسم الشبكة، العنوان الفرعي، شعار اختياري، اسم التذييل، حقوق النشر، عنوان الصفحة، رابط الدخول النصي، رابط الاستراحة.

### الألوان والتصميم
`bg-main`, `bg-secondary`, `bg-card`, `bg-surface`, `primary`, `primary-dark`, `primary-light`, `secondary`, ألوان النصوص، `radius-md`, `radius-lg`, `container-width`, أحجام الحقل والزر.

### صفحة الدخول
- الترحيب والنص المتحرك (عناصر متعددة).
- عنوان النموذج ووصفه، تسمية حقل الكرت، النص التوضيحي، نص زر الدخول.
- الدخول التجريبي (النص ورابط `T-$(mac-esc)`) — ظهوره يبقى بيد RouterOS عبر `$(if trial == 'yes')`.
- بطاقة المحفظة: التفعيل، العنوان، الكود، نص النسخ، الخطوات.
- زر الأسعار: النص، العنوان، الوصف، عناصر الأسعار (القيمة، المدة، الحجم، الصلاحية، الظهور).
- زر أماكن البيع (جديد بنفس نمط زر الأسعار): النص، العنوان، العناصر (الاسم، الهاتف، العنوان، الظهور، الترتيب).
- محدد السرعة: التفعيل، التسمية، الخيارات (المعرّف، الاسم، الرمز، المعدل، الظهور، الترتيب)، السرعة الافتراضية.
- معلومات التواصل (اختياري، تظهر فقط عند التفعيل).

### صفحة الحالة
عنوان الصفحة، اسم الشبكة ووصفها، رسالة النجاح، التحية (تجريبي/عادي مع `{username}`)، عنوان التفاصيل، تسميات الصفوف، رابط الاستراحة (النص/الرابط/الظهور)، نص زر الخروج، التذييل.

### صفحة الخروج
العنوان، رسالة النجاح، عنوان الملخص، تسميات الصفوف، نصوص زرّي إعادة الدخول، التذييل.

### الأخطاء والإعلان والتحويل
عناوين، أوصاف، نص زر العودة/اليدوي، التذييل.

## 7) القيود والمخاطر

1. **توجيهات RouterOS ليست JavaScript.** لا يجوز حذفها أو إعادة تنسيقها. أي معاينة يجب أن تحاكي استبدالها.
2. **CHAP:** حقول النموذج الإضافية يجب مزامنتها مع `sendin`.
3. **الدخول التلقائي:** يعتمد على `action=current|new` و`clear=1`، وأي تغيير في `login.html` أو `logout.html` يجب أن يحافظ على هذا العقد.
4. **فشل تحميل `config.js`:** يجب أن يبقى القالب يعمل بالقيم الافتراضية المكتوبة في HTML، وألا يتوقف تسجيل الدخول.
5. **الأصول:** ممنوع إضافة CDN أو خط خارجي؛ عملاء ما قبل المصادقة لا يصلون للإنترنت.
6. **أسماء ملفات RouterOS** (`login.html`, `rlogin.html`, `xml/*`, …) ثابتة ولا تُعاد تسميتها.
7. **المعاينة:** أي إعداد جديد يجب أن يظهر في المعاينة بنفس بنية القالب، لا بتصميم بديل.

## 8) أقسام لوحة التحكم المقترحة

1. لوحة المعلومات.
2. الهوية والنصوص العامة.
3. صفحة الدخول.
4. صفحة الحالة.
5. صفحة الخروج.
6. الإعلان والأخطاء والتحويل.
7. الأسعار والباقات.
8. أماكن بيع الكروت.
9. المحفظة.
10. السرعات والباقات.
11. الألوان والتصميم.
12. الإعدادات العامة.
13. المعاينة والتصدير.
