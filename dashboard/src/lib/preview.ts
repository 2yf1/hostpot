import loginHtml from "../../../hotspot/login.html?raw";
import statusHtml from "../../../hotspot/status.html?raw";
import logoutHtml from "../../../hotspot/logout.html?raw";
import errorHtml from "../../../hotspot/error.html?raw";
import advertHtml from "../../../hotspot/radvert.html?raw";
import aloginHtml from "../../../hotspot/alogin.html?raw";
import templateCss from "../../../hotspot/css/style.css?raw";
import applierScript from "../../../hotspot/hotspot-config.js?raw";
import faviconUrl from "../../../hotspot/favicon.ico?url";
import jaibSvg from "../../../hotspot/img/jaib.svg?raw";
import logoUrl from "../../../hotspot/img/logo.svg?url";
import passwordSvg from "../../../hotspot/img/password.svg?raw";
import ad01 from "../../../hotspot/img/ad-01.svg?raw";
import ad02 from "../../../hotspot/img/ad-02.svg?raw";
import ad03 from "../../../hotspot/img/ad-03.svg?raw";
import type { HotspotConfig, PreviewPage } from "../types/config";

const templates: Record<PreviewPage, string> = {
  login: loginHtml,
  status: statusHtml,
  logout: logoutHtml,
  error: errorHtml,
  advert: advertHtml,
  alogin: aloginHtml,
};

const svgData = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const images: Record<string, string> = {
  "img/jaib.svg": svgData(jaibSvg),
  "img/password.svg": svgData(passwordSvg),
  "img/ad-01.svg": svgData(ad01),
  "img/ad-02.svg": svgData(ad02),
  "img/ad-03.svg": svgData(ad03),
};

/**
 * خطوط Cairo المحلية تُضمَّن كـ Data URL داخل المعاينة، لأن إطار المعاينة
 * معزول (origin = null) ولا يمكنه طلب الخطوط من خادم التطوير. أما الحزمة
 * المصدَّرة فتستخدم ملفات WOFF2 الأصلية كما هي.
 */
const fontUrls = import.meta.glob("../../../hotspot/fonts/*.woff2", {
  query: "?inline",
  import: "default",
  eager: true,
}) as Record<string, string>;

const fontMap: Record<string, string> = Object.fromEntries(
  Object.entries(fontUrls).map(([key, url]) => [
    key.replace("../../../hotspot/fonts/", ""),
    url,
  ]),
);

const commonValues: Record<string, string> = {
  "link-login-only": "#",
  "link-login": "#",
  "link-logout": "#",
  "link-status": "#",
  "link-advert": "#",
  "link-redirect": "#",
  "link-redirect-esc": "#",
  "link-orig": "#",
  "link-orig-esc": "#",
  "mac-esc": "AA-BB-CC-DD-EE-FF",
  mac: "AA:BB:CC:DD:EE:FF",
  hostname: "hotspot.local",
  ip: "10.5.50.20",
  username: "T-AA-BB-CC",
  uptime: "1d02:40:12",
  "session-time-left": "1d 02:20:00",
  "session-time-left-secs": "94800",
  "bytes-in-nice": "12.4 MiB",
  "bytes-out-nice": "148.7 MiB",
  "remain-bytes-total": "1",
  "remain-bytes-total-nice": "1.2 GiB",
  "refresh-timeout": "00:05:00",
  "refresh-timeout-secs": "300",
  "login-by": "http-pap",
  "login-by-mac": "no",
  trial: "yes",
  popup: "false",
  blocked: "no",
  "advert-pending": "no",
  "chap-id": "",
  "chap-challenge": "",
  error: "",
  "radius18[0]": "",
  "location-id": "",
  "location-name": "",
};

const pageValues: Record<PreviewPage, Record<string, string>> = {
  login: {},
  status: {},
  logout: {},
  error: { error: "كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى." },
  advert: {},
  alogin: {},
};

const conditionPattern =
  /^\s*\$\((if|elif|else|endif)(?:\s+([^)]*))?\)\s*$/;

const comparisonPattern = /^\s*([\w-]+)\s*(==|!=)\s*'([^']*)'\s*$/;

function evaluateCondition(expression: string, values: Record<string, string>) {
  const comparison = expression.match(comparisonPattern);
  if (comparison) {
    const [, name, operator, expected] = comparison;
    const actual = values[name] ?? "";
    return operator === "==" ? actual === expected : actual !== expected;
  }
  return Boolean(values[expression.trim()]);
}

/**
 * محاكاة مصغّرة لمعالج توجيهات RouterOS:
 * تختار الفرع الصحيح من $(if)/$(elif)/$(else) بدل حذف كل الأسطر،
 * ثم تستبدل المتغيرات بقيم تجريبية. لا تُستخدم في الإنتاج إطلاقاً.
 */
function processDirectives(source: string, values: Record<string, string>) {
  const output: string[] = [];
  const stack: Array<{ active: boolean; taken: boolean }> = [];
  const isActive = () => stack.every((entry) => entry.active);

  for (const line of source.split(/\r?\n/)) {
    const directive = line.match(conditionPattern);
    if (!directive) {
      output.push(isActive() ? line : "");
      continue;
    }

    const [, keyword, expression = ""] = directive;
    if (keyword === "if") {
      const active = isActive() && evaluateCondition(expression, values);
      stack.push({ active, taken: active });
    } else if (keyword === "elif") {
      const parent = stack[stack.length - 1];
      const parentActive = stack.slice(0, -1).every((entry) => entry.active);
      const active =
        parentActive && !parent.taken && evaluateCondition(expression, values);
      parent.active = active;
      parent.taken = parent.taken || active;
    } else if (keyword === "else") {
      const parent = stack[stack.length - 1];
      const parentActive = stack.slice(0, -1).every((entry) => entry.active);
      parent.active = parentActive && !parent.taken;
      parent.taken = true;
    } else if (keyword === "endif") {
      stack.pop();
    }
    output.push("");
  }

  return output
    .join("\n")
    .replace(/\$\(([^)]*)\)/g, (_, rawName: string) => {
      const name = rawName.trim().split(/\s+/)[0];
      return Object.prototype.hasOwnProperty.call(values, name)
        ? values[name]
        : "";
    });
}

function inlineCss(source: string) {
  let css = source;
  for (const [name, url] of Object.entries(fontMap)) {
    css = css.split(`../fonts/${name}`).join(url);
  }
  return css;
}

function inlineAssets(html: string) {
  let next = html;
  next = next.replace(
    /<link[^>]*href="css\/style\.css"[^>]*>/,
    `<style>\n${inlineCss(templateCss)}\n</style>`,
  );
  next = next.replace(
    /<link[^>]*rel="icon"[^>]*href="favicon\.ico"[^>]*>/,
    `<link rel="icon" href="${faviconUrl}" />`,
  );
  next = next.split("img/logo.svg").join(logoUrl);
  for (const [path, dataUri] of Object.entries(images)) {
    next = next.split(path).join(dataUri);
  }
  next = next.replace(/<script src="\/md5\.js"><\/script>\s*/g, "");
  return next;
}

function serializeConfig(config: HotspotConfig) {
  return JSON.stringify(config)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/** يستبدل مسارات الصور النسبية داخل الإعدادات بمسارات صالحة داخل إطار المعاينة. */
function resolveConfigAssets(config: HotspotConfig): HotspotConfig {
  const clone = JSON.parse(JSON.stringify(config)) as HotspotConfig;
  const resolve = (value: string) => {
    if (!value || value.startsWith("data:")) return value;
    if (value === "img/logo.svg") return logoUrl;
    return images[value] ?? value;
  };

  clone.brand.logoUrl = resolve(clone.brand.logoUrl);
  clone.login.wallet.logoUrl = resolve(clone.login.wallet.logoUrl);
  clone.login.voucher.iconUrl = resolve(clone.login.voucher.iconUrl);
  clone.ads.items = clone.ads.items.map((item) => ({
    ...item,
    image: resolve(item.image),
  }));

  return clone;
}

/**
 * يبني مستند المعاينة من ملفات القالب الحقيقية (HTML/CSS/JS) بعد
 * محاكاة ما يفعله RouterOS، ويحقن إعدادات لوحة التحكم الحالية.
 */
export function buildPreview(page: PreviewPage, config: HotspotConfig): string {
  const values = { ...commonValues, ...pageValues[page] };
  let html = processDirectives(templates[page], values);
  const resolved = resolveConfigAssets(config);

  html = inlineAssets(html);
  html = html.replace(
    /<script src="config\.js"><\/script>/,
    `<script>window.HOTSPOT_CONFIG = ${serializeConfig(resolved)};</script>`,
  );
  html = html.replace(
    /<script src="hotspot-config\.js"><\/script>/,
    `<script>\n${applierScript}\n</script>`,
  );

  // منع تنقّل المعاينة خارج الإطار عند الضغط على روابط RouterOS.
  const guard = `<script>
    // نافذة الإعلان ممنوعة داخل الإطار المعزول؛ نعيد null بدل خطأ المتصفح.
    window.open = function () { return null; };
    document.addEventListener("submit", function (event) { event.preventDefault(); }, true);
    document.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a") : null;
      if (link && link.getAttribute("href")) { event.preventDefault(); }
    }, true);
  </script>`;

  return html.replace(/<\/body>/i, `${guard}\n</body>`);
}
