/*
 * Fikr Soft — تطبيق إعدادات config.js على قالب Hotspot.
 * ------------------------------------------------------------
 * - لا يستبدل أي متغير MikroTik ($(...)).
 * - آمن: كل قسم داخل try/catch، وإذا لم يوجد config.js يبقى القالب كما هو.
 * - يجب تحميله بعد config.js وقبل السكربت الرئيسي للصفحة.
 * - يوفّر window.HotspotConfig لصفحات القالب (تنسيق الأوقات والسرعات).
 */
(function () {
  "use strict";

  var cfg = window.HOTSPOT_CONFIG;
  if (!cfg || typeof cfg !== "object") {
    return;
  }

  var root = document.documentElement;

  function get(path, fallback) {
    var parts = String(path).split(".");
    var value = cfg;
    for (var i = 0; i < parts.length; i++) {
      if (value === null || value === undefined) {
        return fallback;
      }
      value = value[parts[i]];
    }
    return value === undefined || value === null ? fallback : value;
  }

  function setHidden(element, hidden) {
    if (!element) return;
    if (hidden) {
      element.classList.add("hidden");
    } else {
      element.classList.remove("hidden");
    }
  }

  function sanitizeId(value) {
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "");
  }

  function pageName() {
    var body = document.body;
    if (!body) return "";
    if (body.classList.contains("login-page")) return "login";
    if (body.classList.contains("status-page")) return "status";
    if (body.classList.contains("logout-page")) return "logout";
    if (body.classList.contains("error-page")) return "error";
    if (body.classList.contains("advert-page")) return "advert";
    if (body.classList.contains("redirect-page")) return "alogin";
    return "";
  }

  function pad2(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function arabicCount(count, one, two, few, many) {
    if (count === 0) return "";
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return count + " " + few;
    return count + " " + many;
  }

  /** يحوّل عدد الثواني إلى تنسيق رقمي مختصر لا كتابة. */
  function formatSeconds(seconds, style) {
    var total = Number(seconds);
    if (!isFinite(total) || total < 0) return "";
    total = Math.floor(total);

    if (style === "clock") {
      var dayRemainder = total % 86400;
      var hours = Math.floor(dayRemainder / 3600);
      var minutes = Math.floor((dayRemainder % 3600) / 60);
      var secs = dayRemainder % 60;
      return pad2(hours) + ":" + pad2(minutes) + ":" + pad2(secs);
    }

    if (style === "days") {
      var days = Math.floor(total / 86400);
      var hours = Math.floor((total % 86400) / 3600);
      var minutes = Math.floor((total % 3600) / 60);
      var secs = total % 60;

      var parts = [];
      if (days > 0) parts.push(days + "ي");
      if (hours > 0) parts.push(hours + "س");
      if (minutes > 0) parts.push(minutes + "د");
      if (secs > 0 || parts.length === 0) parts.push(secs + "ث");
      return parts.join(" ");
    }

    if (total === 0) return "0ث";

    var d = Math.floor(total / 86400);
    var h = Math.floor((total % 86400) / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;

    var parts = [];
    if (d > 0) parts.push(d + "ي");
    if (h > 0) parts.push(h + "س");
    if (m > 0) parts.push(m + "د");
    if (s > 0 || parts.length === 0) parts.push(s + "ث");

    return parts.join(" ");
  }

  function parseRouterDuration(raw) {
    var text = String(raw || "").trim();
    if (!text) return "";

    var match = text.match(
      /^(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?\s*(?:(\d+)\s*s)?$/i,
    );
    if (match && (match[1] || match[2] || match[3] || match[4])) {
      var seconds =
        Number(match[1] || 0) * 86400 +
        Number(match[2] || 0) * 3600 +
        Number(match[3] || 0) * 60 +
        Number(match[4] || 0);
      return formatSeconds(seconds, "human");
    }

    // صيغة RouterOS المدمجة: 1d02:20:00 أو 02:20:00
    var clock = text.match(
      /^(?:(\d+)\s*d)?\s*(\d+):(\d{1,2})(?::(\d{1,2}))?$/i,
    );
    if (clock) {
      var clockSeconds =
        Number(clock[1] || 0) * 86400 +
        Number(clock[2]) * 3600 +
        Number(clock[3]) * 60 +
        Number(clock[4] || 0);
      return formatSeconds(clockSeconds, "human");
    }

    return text;
  }

  /* ---------- 01) النصوص والشعار ---------- */

  function applyTexts() {
    var nodes = document.querySelectorAll("[data-cfg]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-cfg");
      var value = get(key, null);
      if (typeof value === "string") {
        nodes[i].textContent = value;
      }
    }

    var placeholders = document.querySelectorAll("[data-cfg-placeholder]");
    for (var j = 0; j < placeholders.length; j++) {
      var placeholder = get(
        placeholders[j].getAttribute("data-cfg-placeholder"),
        null,
      );
      if (typeof placeholder === "string") {
        placeholders[j].setAttribute("placeholder", placeholder);
      }
    }
  }

  function applyBrand() {
    var name = get("brand.name", "");
    var logo = get("brand.logoUrl", "");
    if (typeof logo !== "string") logo = "";
    logo = logo.trim();

    var logos = document.querySelectorAll("[data-brand-logo]");
    for (var i = 0; i < logos.length; i++) {
      if (logo) {
        logos[i].setAttribute("src", logo);
        setHidden(logos[i], false);
      } else {
        // لا شعار مرفوع: أخفِ الصورة واعرض أيقونة الشبكة العامة.
        logos[i].removeAttribute("src");
        setHidden(logos[i], true);
      }
      if (typeof name === "string" && name) {
        logos[i].setAttribute("alt", name);
      }
    }

    var glyphs = document.querySelectorAll("[data-brand-glyph]");
    for (var g = 0; g < glyphs.length; g++) {
      setHidden(glyphs[g], !!logo);
    }
  }

  function applyMeta() {
    var mode = get("theme.mode", "dark") === "light" ? "light" : "dark";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var color = get("theme." + mode + ".bgMain", "");
      if (typeof color === "string" && color) {
        meta.setAttribute("content", color);
      }
    }
  }

  function applyImages() {
    var walletLogo = document.querySelector("[data-wallet-logo]");
    var walletUrl = get("login.wallet.logoUrl", "");
    if (walletLogo && typeof walletUrl === "string" && walletUrl) {
      walletLogo.src = walletUrl;
    }

    var voucherIcon = document.querySelector("[data-voucher-icon]");
    var voucherUrl = get("login.voucher.iconUrl", "");
    if (voucherIcon && typeof voucherUrl === "string" && voucherUrl) {
      voucherIcon.src = voucherUrl;
    }
  }

  /* ---------- 02) الثيم ---------- */

  function withAlpha(hex, alpha) {
    var value = String(hex || "")
      .trim()
      .replace("#", "");
    if (value.length === 3) {
      value = value[0] + value[0] + value[1] + value[1] + value[2] + value[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(value)) {
      return "rgba(7, 13, 25, " + alpha + ")";
    }
    var r = parseInt(value.slice(0, 2), 16);
    var g = parseInt(value.slice(2, 4), 16);
    var b = parseInt(value.slice(4, 6), 16);
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  function applyTheme() {
    var mode = get("theme.mode", "dark") === "light" ? "light" : "dark";
    root.setAttribute("data-theme", mode);

    var shared = {
      primary: "--primary",
      primaryDark: "--primary-dark",
      primaryLight: "--primary-light",
      secondary: "--secondary",
      accent: "--accent",
      fontFamily: "--font-main",
      titleSize: "--title-size",
      buttonFontSize: "--button-font-size",
      radiusMd: "--radius-md",
      radiusLg: "--radius-lg",
      containerWidth: "--container-width",
      inputHeight: "--input-height",
      buttonHeight: "--button-height",
    };

    for (var key in shared) {
      if (!Object.prototype.hasOwnProperty.call(shared, key)) continue;
      var value = get("theme." + key, "");
      if (typeof value === "string" && value) {
        root.style.setProperty(shared[key], value);
      }
    }

    var palette = {
      bgMain: "--bg-main",
      bgSecondary: "--bg-secondary",
      bgSurface: "--bg-surface",
      card: "--bg-card",
      textPrimary: "--text-primary",
      textSecondary: "--text-secondary",
      textMuted: "--text-muted",
      border: "--border",
    };

    for (var name in palette) {
      if (!Object.prototype.hasOwnProperty.call(palette, name)) continue;
      var color = get("theme." + mode + "." + name, "");
      if (typeof color === "string" && color) {
        root.style.setProperty(palette[name], color);
      }
    }

    var background = get("theme.backgroundImage", "");
    if (typeof background === "string" && background) {
      var safe = background.replace(/"/g, "%22");
      var base = get("theme." + mode + ".bgMain", "#070d19");
      document.body.style.backgroundImage =
        "linear-gradient(" +
        withAlpha(base, 0.82) +
        ", " +
        withAlpha(base, 0.93) +
        '), url("' +
        safe +
        '")';
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundPosition = "center";
      document.body.style.backgroundAttachment = "fixed";
    }
  }

  /* ---------- 03) إظهار وإخفاء العناصر ---------- */

  function applyVisibility() {
    // بعض الأقسام لها مفتاح تفعيل خاص بها داخل login.*، نحترم الاثنين معاً.
    var featureFlags = {
      "login.welcome": "login.welcome.enabled",
      "login.ticker": "login.ticker.enabled",
      "login.wallet": "login.wallet.enabled",
      "login.speed": "login.speed.enabled",
      "login.prices": "login.prices.enabled",
      "login.stores": "login.stores.enabled",
      "login.contact": "login.contact.enabled",
      "status.refresh": "status.refresh.enabled",
      "status.rest": "status.rest.enabled",
      "status.speed": "status.speedChange.enabled",
    };

    var nodes = document.querySelectorAll("[data-vis]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-vis");
      if (!key) continue;
      var visible = get("visibility." + key, true) !== false;
      if (visible && Object.prototype.hasOwnProperty.call(featureFlags, key)) {
        visible = get(featureFlags[key], true) !== false;
      }
      setHidden(nodes[i], !visible);
    }
  }

  /* ---------- 04) الإعلانات ---------- */

  var adTimers = [];

  function stopAdTimers() {
    for (var i = 0; i < adTimers.length; i++) {
      if (typeof adTimers[i].stop === "function") {
        adTimers[i].stop();
      } else {
        clearTimeout(adTimers[i].timer);
      }
    }
    adTimers = [];
  }

  function buildAdSlide(item, index) {
    var slide = document.createElement("div");
    slide.className = "ad-slide";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-label", "إعلان " + (index + 1));

    var image = typeof item.image === "string" ? item.image : "";
    var link = typeof item.link === "string" ? item.link.trim() : "";
    var caption = typeof item.caption === "string" ? item.caption : "";
    var alt =
      typeof item.alt === "string" && item.alt ? item.alt : caption || "إعلان";

    var frame;
    if (link) {
      frame = document.createElement("a");
      frame.href = link;
      frame.target = "_blank";
      frame.rel = "noopener noreferrer";
      frame.className = "ad-frame ad-frame--link";
    } else {
      frame = document.createElement("div");
      frame.className = "ad-frame";
    }

    if (image) {
      var back = document.createElement("div");
      back.className = "ad-bg";
      back.setAttribute("aria-hidden", "true");
      back.style.backgroundImage = 'url("' + image.replace(/"/g, "%22") + '")';
      frame.appendChild(back);

      var img = document.createElement("img");
      img.className = "ad-img";
      img.src = image;
      img.alt = String(alt);
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);
    } else {
      var placeholder = document.createElement("div");
      placeholder.className = "ad-placeholder";
      var brandName = document.createElement("strong");
      brandName.textContent = "إعلان";
      var hint = document.createElement("span");
      hint.textContent = "مساحة إعلانية";
      placeholder.appendChild(brandName);
      placeholder.appendChild(hint);
      frame.appendChild(placeholder);
    }

    if (caption) {
      var captionNode = document.createElement("span");
      captionNode.className = "ad-caption";
      captionNode.textContent = caption;
      frame.appendChild(captionNode);
    }

    slide.appendChild(frame);
    return slide;
  }

  function initCarousel(carousel) {
    var page = carousel.getAttribute("data-ads-page") || pageName();
    var section = carousel.closest(".ads-section") || carousel;

    if (
      get("ads.enabled", true) === false ||
      get("ads.pages." + page, true) === false
    ) {
      setHidden(section, true);
      return;
    }

    var items = get("ads.items", []);
    if (!Array.isArray(items)) items = [];

    var visible = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i] && items[i].visible !== false) visible.push(items[i]);
    }

    if (visible.length === 0) {
      setHidden(section, true);
      return;
    }

    setHidden(section, false);

    var track =
      carousel.querySelector(".ads-track") ||
      carousel.querySelector(".ads-viewport");
    var dotsBox = carousel.querySelector(".ad-dots");
    if (!track) return;

    track.innerHTML = "";
    if (dotsBox) dotsBox.innerHTML = "";

    for (var j = 0; j < visible.length; j++) {
      track.appendChild(buildAdSlide(visible[j], j));
    }

    var count = visible.length;
    var speed = Math.max(3, Number(get("ads.interval", 8)) || 8) * 1000;
    var autoplay = get("ads.autoplay", true) !== false && count > 1;
    var index = 0;
    var timer = null;
    var stopped = false;

    if (count > 1) {
      for (var k = 0; k < count; k++) {
        track.appendChild(buildAdSlide(visible[k], k));
      }
    }

    function render(position, animate) {
      if (!animate) {
        track.classList.add("no-anim");
      }
      track.style.transform = "translateX(" + -position * 100 + "%)";
      if (!animate) {
        void track.offsetWidth;
        track.classList.remove("no-anim");
      }
      if (dotsBox) {
        var dots = dotsBox.children;
        for (var d = 0; d < dots.length; d++) {
          if (d === position % count) {
            dots[d].classList.add("active");
            dots[d].setAttribute("aria-current", "true");
          } else {
            dots[d].classList.remove("active");
            dots[d].removeAttribute("aria-current");
          }
        }
      }
    }

    function schedule() {
      if (!autoplay || stopped) return;
      timer = setTimeout(function () {
        if (document.hidden) {
          schedule();
          return;
        }
        index++;
        render(index, true);
        timer = setTimeout(function () {
          if (index >= count) {
            index = 0;
            render(0, false);
          }
          schedule();
        }, 700);
      }, speed);
    }

    function restart() {
      if (timer) clearTimeout(timer);
      timer = null;
      schedule();
    }

    if (dotsBox && count > 1) {
      for (var d = 0; d < count; d++) {
        (function (position) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "ad-dot";
          dot.setAttribute("aria-label", "الإعلان " + (position + 1));
          dot.addEventListener("click", function () {
            index = position;
            render(index, true);
            restart();
          });
          dotsBox.appendChild(dot);
        })(d);
      }
    }

    render(0, false);
    if (autoplay) schedule();

    carousel.addEventListener("mouseenter", function () {
      stopped = true;
      if (timer) clearTimeout(timer);
    });
    carousel.addEventListener("mouseleave", function () {
      stopped = false;
      restart();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopped = true;
        if (timer) clearTimeout(timer);
      } else {
        stopped = false;
        restart();
      }
    });

    adTimers.push({
      stop: function () {
        stopped = true;
        if (timer) clearTimeout(timer);
      },
    });
  }

  function renderAds() {
    stopAdTimers();
    var carousels = document.querySelectorAll(".ads-carousel");
    for (var i = 0; i < carousels.length; i++) {
      initCarousel(carousels[i]);
    }
  }

  /* ---------- 05) عناصر صفحة الدخول ---------- */

  function renderTicker() {
    var box = document.querySelector(".ticker-box");
    if (!box) return;

    var enabled = get("login.ticker.enabled", true) !== false;
    var items = get("login.ticker.items", []);
    if (!Array.isArray(items)) items = [];

    var visible = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i] && String(items[i].text || "").trim()) {
        visible.push(items[i]);
      }
    }

    setHidden(box, !enabled || visible.length === 0);
    if (!enabled || visible.length === 0) return;

    var container = document.getElementById("tickerMessages") || box;
    container.innerHTML = "";
    for (var j = 0; j < visible.length; j++) {
      var message = document.createElement("div");
      message.className = "ticker-message";
      if (j === 0) message.classList.add("is-active");

      var icon = document.createElement("span");
      icon.className = "ticker-icon";
      icon.textContent = visible[j].icon || "✦";

      var text = document.createElement("span");
      text.className = "ticker-text";
      text.textContent = String(visible[j].text || "");

      message.appendChild(icon);
      message.appendChild(text);
      container.appendChild(message);
    }

    if (container.__tickerInterval) {
      clearInterval(container.__tickerInterval);
    }

    var startIndex = 0;
    container.__tickerInterval = setInterval(function () {
      var messages = container.querySelectorAll(".ticker-message");
      if (!messages || messages.length < 2) return;

      messages[startIndex].classList.remove("is-active");
      startIndex = (startIndex + 1) % messages.length;
      messages[startIndex].classList.add("is-active");
    }, 10000);
  }

  function renderWallet() {
    var card = document.querySelector(".wallet-card");
    if (!card) return;

    var enabled = get("login.wallet.enabled", true) !== false;
    setHidden(card, !enabled);
    if (!enabled) return;

    var code = get("login.wallet.code", "");
    var codeValue = document.getElementById("walletCodeValue");
    if (codeValue) codeValue.textContent = String(code);

    var stepsBox = document.getElementById("walletSteps");
    var steps = get("login.wallet.steps", []);
    if (stepsBox && Array.isArray(steps)) {
      stepsBox.innerHTML = "";
      for (var i = 0; i < steps.length; i++) {
        if (!steps[i]) continue;
        var step = document.createElement("div");
        step.className = "wallet-step";

        var number = document.createElement("span");
        number.textContent = String(i + 1);

        var text = document.createElement("p");
        text.textContent = String(steps[i]).replace(/\{code\}/g, String(code));

        step.appendChild(number);
        step.appendChild(text);
        stepsBox.appendChild(step);
      }
    }
  }

  function renderPrices() {
    var button = document.getElementById("pricesButton");
    var modal = document.getElementById("pricesModal");
    var itemsBox = document.getElementById("priceItems");
    var enabled = get("login.prices.enabled", true) !== false;
    var currency = String(get("login.prices.currency", ""));
    var items = get("login.prices.items", []);
    if (!Array.isArray(items)) items = [];

    var visible = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i] && items[i].visible !== false) visible.push(items[i]);
    }

    setHidden(button, !enabled || visible.length === 0);
    if (!enabled || !itemsBox) return;

    itemsBox.innerHTML = "";
    for (var j = 0; j < visible.length; j++) {
      var item = visible[j];
      var row = document.createElement("div");
      row.className = "price-item";

      var value = document.createElement("strong");
      value.textContent = String(item.value || "");
      if (currency) {
        var unit = document.createElement("small");
        unit.textContent = " " + currency;
        value.appendChild(unit);
      }

      var duration = document.createElement("span");
      duration.textContent = String(item.duration || "");

      var quota = document.createElement("span");
      quota.textContent = String(item.quota || "");

      var validity = document.createElement("span");
      validity.textContent = String(item.validity || "");

      row.appendChild(value);
      row.appendChild(duration);
      row.appendChild(quota);
      row.appendChild(validity);
      itemsBox.appendChild(row);
    }

    if (visible.length === 0) setHidden(modal, true);
  }

  function renderStores() {
    var button = document.getElementById("storesButton");
    var modal = document.getElementById("storesModal");
    var itemsBox = document.getElementById("storeItems");
    var enabled = get("login.stores.enabled", true) !== false;
    var items = get("login.stores.items", []);
    if (!Array.isArray(items)) items = [];

    var visible = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i] && items[i].visible !== false && items[i].name) {
        visible.push(items[i]);
      }
    }

    setHidden(button, !enabled || visible.length === 0);
    if (!enabled || !itemsBox) return;

    itemsBox.innerHTML = "";
    for (var j = 0; j < visible.length; j++) {
      var item = visible[j];
      var row = document.createElement("div");
      row.className = "store-item";

      var name = document.createElement("strong");
      name.className = "store-item-name";
      name.textContent = String(item.name);

      var details = document.createElement("div");
      details.className = "store-item-details";

      if (item.phone) {
        var phone = document.createElement("span");
        phone.className = "store-item-meta";
        phone.setAttribute("dir", "ltr");
        phone.textContent = String(item.phone);
        details.appendChild(phone);
      }

      if (item.address) {
        var address = document.createElement("span");
        address.className = "store-item-meta";
        address.textContent = String(item.address);
        details.appendChild(address);
      }

      row.appendChild(name);
      if (details.childNodes.length > 0) {
        row.appendChild(details);
      }
      itemsBox.appendChild(row);
    }

    if (visible.length === 0) setHidden(modal, true);
  }

  function getVisibleSpeeds() {
    var options = get("login.speed.options", []);
    if (!Array.isArray(options)) return [];
    var list = [];
    for (var i = 0; i < options.length; i++) {
      if (options[i] && options[i].visible !== false && options[i].id) {
        list.push(options[i]);
      }
    }
    return list;
  }

  function getCookie(name) {
    var match = document.cookie.match(
      new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"),
    );
    return match ? decodeURIComponent(match[1]) : "";
  }

  function getSavedSpeed() {
    var value = "";
    try {
      value = localStorage.getItem("speed_select") || "";
    } catch (error) {}
    if (!value) {
      try {
        value = getCookie("speed_select");
      } catch (error) {}
    }
    return sanitizeId(value);
  }

  function saveSpeed(value) {
    var clean = sanitizeId(value);
    if (!clean) return;
    try {
      var expires = new Date();
      expires.setTime(expires.getTime() + 30 * 24 * 60 * 60 * 1000);
      document.cookie =
        "speed_select=" +
        encodeURIComponent(clean) +
        ";expires=" +
        expires.toUTCString() +
        ";path=/;SameSite=Lax";
    } catch (error) {}
    try {
      localStorage.setItem("speed_select", clean);
    } catch (error) {}
  }

  function renderSpeeds() {
    var field = document.getElementById("speedField");
    var box = document.getElementById("speedOptions");
    var hidden = document.getElementById("speed_select");
    var selected = document.getElementById("selectedSpeedText");
    if (!field || !box) return;

    var enabled = get("login.speed.enabled", true) !== false;
    var visible = getVisibleSpeeds();

    setHidden(field, !enabled || visible.length === 0);
    if (!enabled || visible.length === 0) return;

    box.innerHTML = "";
    for (var j = 0; j < visible.length; j++) {
      var option = visible[j];
      var id = sanitizeId(option.id);

      var button = document.createElement("button");
      button.type = "button";
      button.className = "speed-option";
      button.setAttribute("data-speed", id);
      button.setAttribute("data-rate", String(option.rate || ""));
      button.setAttribute("onclick", "selectSpeed('" + id + "')");

      var name = document.createElement("span");
      name.className = "speed-option-name";
      name.textContent =
        String(option.name || id) +
        (option.emoji ? " " + String(option.emoji) : "");

      var rate = document.createElement("span");
      rate.className = "speed-option-rate";
      rate.setAttribute("dir", "ltr");
      rate.textContent = String(option.rate || "");

      button.appendChild(name);
      button.appendChild(rate);
      box.appendChild(button);
    }

    var preferred = sanitizeId(get("login.speed.default", ""));
    var saved = getSavedSpeed();
    var found = false;
    for (var s = 0; s < visible.length; s++) {
      if (saved && sanitizeId(visible[s].id) === saved) {
        preferred = saved;
        found = true;
      }
    }
    if (!found) {
      for (var k = 0; k < visible.length; k++) {
        if (sanitizeId(visible[k].id) === preferred) found = true;
      }
    }
    if (!found) preferred = sanitizeId(visible[0].id);

    if (hidden) hidden.value = preferred;
    if (selected) {
      var active = box.querySelector('[data-speed="' + preferred + '"]');
      if (active) {
        selected.textContent =
          active.querySelector(".speed-option-name").textContent;
      }
    }

    var all = box.querySelectorAll(".speed-option");
    for (var a = 0; a < all.length; a++) {
      if (all[a].getAttribute("data-speed") === preferred) {
        all[a].classList.add("active");
      }
    }
  }

  function renderContact() {
    var button = document.getElementById("contactButton");
    var modal = document.getElementById("contactModal");
    var list = document.getElementById("contactModalItems");
    var title = document.getElementById("contactModalTitle");
    var subtitle = document.getElementById("contactModalSubtitle");

    var enabled = get("login.contact.enabled", true) !== false;
    var items = get("login.contact.items", []);
    if (!Array.isArray(items)) items = [];

    var values = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || item.visible === false) continue;
      var value = String(item.value || "").trim();
      if (!value) continue;
      var type = String(item.type || "phone");
      values.push({
        type: type,
        label: String(
          item.label ||
            (type === "address"
              ? "العنوان"
              : type === "whatsapp"
                ? "واتساب"
                : "هاتف"),
        ),
        value: value,
        tel: type === "phone" || type === "whatsapp",
      });
    }

    if (button) {
      var buttonText = String(
        get("login.contact.buttonText", "تواصل معنا") || "تواصل معنا",
      );
      button.textContent = buttonText;
      setHidden(button, !enabled);
    }

    if (title) {
      title.textContent = String(
        get("login.contact.modalTitle", "تواصل معنا") || "تواصل معنا",
      );
    }
    if (subtitle) {
      subtitle.textContent = String(
        get("login.contact.modalSubtitle", "يمكنك التواصل معنا مباشرة.") ||
          "يمكنك التواصل معنا مباشرة.",
      );
    }

    if (modal) {
      setHidden(modal, true);
    }
    if (list) {
      list.innerHTML = "";
      for (var j = 0; j < values.length; j++) {
        var row = document.createElement("div");
        row.className = "contact-modal-item";

        var label = document.createElement("span");
        label.className = "contact-modal-label";
        label.textContent = values[j].label;

        var valueText = document.createElement("strong");
        valueText.className = "contact-modal-value";
        valueText.setAttribute(
          "dir",
          values[j].type === "address" ? "rtl" : "ltr",
        );
        valueText.textContent = values[j].value;

        row.appendChild(label);
        row.appendChild(valueText);

        if (values[j].type === "phone") {
          var telLink = document.createElement("a");
          telLink.href =
            "tel:" + String(values[j].value).replace(/[^0-9+]/g, "");
          telLink.className = "contact-modal-link";
          telLink.textContent = "اتصال";
          telLink.setAttribute("dir", "ltr");
          row.appendChild(telLink);
        } else if (values[j].type === "whatsapp") {
          var whatsappLink = document.createElement("a");
          var cleaned = String(values[j].value).replace(/[^0-9]/g, "");
          whatsappLink.href = "https://wa.me/" + cleaned;
          whatsappLink.target = "_blank";
          whatsappLink.rel = "noopener noreferrer";
          whatsappLink.className = "contact-modal-link";
          whatsappLink.textContent = "واتساب";
          row.appendChild(whatsappLink);
        }

        list.appendChild(row);
      }
    }
  }

  function applyDetailVisibility(group, keyPath) {
    var rows = document.querySelectorAll('[data-detail-group="' + group + '"]');
    var items = get(keyPath, []);
    if (!Array.isArray(items)) items = [];
    var visibleMap = {};
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || typeof item.key !== "string") continue;
      visibleMap[item.key] = item.visible !== false;
      var label = item.label;
      var labelNode = document.querySelector(
        '[data-detail-group="' +
          group +
          '"][data-detail-key="' +
          item.key +
          '"] [data-detail-label]',
      );
      if (labelNode && typeof label === "string" && label.trim()) {
        labelNode.textContent = label;
      }
    }

    for (var rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      var row = rows[rowIndex];
      var detailKey = row.getAttribute("data-detail-key");
      var visible = detailKey ? visibleMap[detailKey] !== false : true;
      setHidden(row, !visible);
    }
  }

  /* ---------- 06) صفحة الحالة والخروج ---------- */

  function applyDurations() {
    var nodes = document.querySelectorAll("[data-format]");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var mode = node.getAttribute("data-format");
      var secsAttr = node.getAttribute("data-secs");

      if (secsAttr !== null) {
        var raw = String(secsAttr).trim();
        if (!raw) {
          node.textContent = "غير محدد";
          continue;
        }
        var secs = Number(raw);
        if (!isFinite(secs)) {
          node.textContent = "غير محدد";
          continue;
        }
        if (mode === "days") {
          node.textContent =
            secs > 0 ? formatSeconds(secs, "days") : "غير محدد";
        } else if (mode === "clock") {
          node.textContent =
            secs > 0 ? formatSeconds(secs, "clock") : "غير محدد";
        } else {
          node.textContent =
            secs > 0 ? formatSeconds(secs, "human") : "غير محدد";
        }
        continue;
      }

      if (mode === "duration") {
        var formatted = parseRouterDuration(node.textContent);
        if (formatted) node.textContent = formatted;
      }
    }
  }

  function renderStatusSpeedOptions() {
    var box = document.getElementById("statusSpeedOptions");
    if (!box) return;

    var visible = getVisibleSpeeds();
    var saved = getSavedSpeed();
    if (!saved) saved = sanitizeId(get("login.speed.default", ""));
    var found = false;

    box.innerHTML = "";
    for (var i = 0; i < visible.length; i++) {
      var option = visible[i];
      var id = sanitizeId(option.id);
      if (id === saved) found = true;

      var button = document.createElement("button");
      button.type = "button";
      button.className = "speed-option";
      button.setAttribute("data-speed", id);
      button.setAttribute("data-rate", String(option.rate || ""));
      button.setAttribute("onclick", "selectStatusSpeed('" + id + "')");

      var name = document.createElement("span");
      name.className = "speed-option-name";
      name.textContent =
        String(option.name || id) +
        (option.emoji ? " " + String(option.emoji) : "");

      var rate = document.createElement("span");
      rate.className = "speed-option-rate";
      rate.setAttribute("dir", "ltr");
      rate.textContent = String(option.rate || "");

      button.appendChild(name);
      button.appendChild(rate);
      if (id === saved) button.classList.add("active");
      box.appendChild(button);
    }

    if (!found && visible.length > 0) {
      saved = sanitizeId(visible[0].id);
      box.firstChild.classList.add("active");
    }

    var current = document.getElementById("statusSpeedCurrent");
    if (current) {
      var active = box.querySelector('[data-speed="' + saved + '"]');
      var label = active
        ? active.querySelector(".speed-option-name").textContent
        : "";
      current.textContent = label || "غير محدد";
    }
  }

  /* ---------- 07) الحركات ---------- */

  function applyAnimations() {
    var body = document.body;
    if (!body) return;

    var page = pageName();
    var enabled =
      get("animations.enabled", true) !== false &&
      get("animations.pages." + page, false) !== false;
    var type = String(get("animations.type", "fade"));
    if (["fade", "slide", "float", "glow"].indexOf(type) === -1) {
      type = "fade";
    }

    var duration = Number(get("animations.duration", 650));
    if (isFinite(duration) && duration > 0) {
      root.style.setProperty("--anim-duration", Math.round(duration) + "ms");
    }

    body.classList.remove("anim-fade", "anim-slide", "anim-float", "anim-glow");
    if (enabled) {
      body.classList.add("anim-" + type);
    }
  }

  var steps = [
    applyTexts,
    applyBrand,
    applyMeta,
    applyImages,
    applyTheme,
    applyVisibility,
    renderTicker,
    renderWallet,
    renderPrices,
    renderStores,
    renderSpeeds,
    renderContact,
    renderAds,
    renderStatusSpeedOptions,
    applyDetailVisibility.bind(null, "status", "status.details"),
    applyDetailVisibility.bind(null, "logout", "logout.details"),
    applyDurations,
    applyAnimations,
  ];

  for (var i = 0; i < steps.length; i++) {
    try {
      steps[i]();
    } catch (error) {
      // لا نُوقف الصفحة أو تسجيل الدخول بسبب إعداد واحد تالف.
    }
  }

  window.HotspotConfig = {
    get: get,
    setHidden: setHidden,
    sanitizeId: sanitizeId,
    formatSeconds: formatSeconds,
    parseRouterDuration: parseRouterDuration,
    getVisibleSpeeds: getVisibleSpeeds,
    getSavedSpeed: getSavedSpeed,
    saveSpeed: saveSpeed,
  };
})();
