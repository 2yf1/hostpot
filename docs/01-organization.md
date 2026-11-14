# تقرير تنظيم المشروع — المرحلة 1

## النسخة الاحتياطية

- المسار: `backup/hotspot-original/`
- تم نسخ جميع ملفات القالب الأصلية قبل أي نقل أو تعديل.
- تم التحقق من كل ملف عبر SHA-256 ومطابقته مع الأصل: **جميع الملفات متطابقة**.
- معلومات النسخة محفوظة في `backup/hotspot-original/_BACKUP_INFO.txt`.

## الهيكل الجديد

```
hotspot/                  ← قالب MikroTik كما هو (هذا ما يُنقل إلى الراوتر)
  login.html
  alogin.html
  status.html
  logout.html
  error.html
  radvert.html
  redirect.html
  rlogin.html
  errors.txt
  api.json
  md5.js
  favicon.ico
  css/style.css
  img/{jaib,password,user}.svg
  xml/{login,alogin,rlogin,logout,flogout,error}.html
  xml/WISPAccessGatewayParam.xsd
dashboard/                ← لوحة التحكم React/Vite/TS (لا تُنقل إلى الراوتر)
docs/                     ← التقارير والتوثيق
backup/hotspot-original/  ← نسخة احتياطية مطابقة للأصل
AGENTS.md                 ← تعليمات العمل داخل المستودع
```

## ما تم نقله

نُقلت جميع ملفات القالب والمجلدات `css/`, `img/`, `xml/` إلى `hotspot/` دون تغيير أي اسم ملف. بقيت المسارات النسبية داخل القالب كما هي، لذلك لا يتأثر تحميل `css/style.css` أو الصور أو `md5.js`.

## ما تم الاحتفاظ به ولماذا

| الملف | السبب |
| --- | --- |
| `xml/*.html` و `WISPAccessGatewayParam.xsd` | يستخدمها RouterOS لبروتوكول WISP ويجب أن تبقى بأسمائها. |
| `rlogin.html`, `redirect.html` | صفحات تحويل HTTP/WISP مطلوبة. |
| `errors.txt` | خريطة رسائل أخطاء RouterOS. |
| `api.json` | استجابة JSON لواجهة الـ hotspot. |
| `md5.js` | مصادقة CHAP. |
| `favicon.ico` | أيقونة المتصفح الافتراضية (غير مذكورة في HTML لكنها قياسية). |

## الملفات غير المستخدمة

- `img/user.svg`: لا يوجد أي مرجع له في HTML أو CSS (تم التحقق بالبحث).
- لم يُحذف؛ بقي داخل `hotspot/img/` لأن حذفه لا يقدّم شيئاً وقد يُستخدم لاحقاً. يمكن حذفه لاحقاً بعد موافقة صريحة.

## ملفات مكررة أو قديمة

لا توجد نسخ مكررة داخل القالب. ملفات `xml/*` ليست تكراراً: كل واحدة استجابة WISP لحالة مختلفة (login, alogin, logout …).

## قواعد المحافظة على القالب

- لم تُحذف أي وظيفة أو متغير MikroTik.
- لم تُغيَّر أسماء الملفات المطلوبة.
- لوحة التحكم في مجلد منفصل تماماً ولا تُنقل إلى الراوتر.
- أي تعديل قادم على القالب سيُسجَّل في `docs/03-template-changes.md` مع السبب.
