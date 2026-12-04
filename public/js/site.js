/* Hassan Omar website: small progressive enhancements. The site works without JavaScript. */
(function () {
  "use strict";
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Navbar shadow on scroll ----
  var navbar = $("[data-navbar]");
  if (navbar) {
    var onScroll = function () { navbar.toggleAttribute("data-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---- Mobile menu ----
  var toggle = $("[data-menu-toggle]");
  var menu = $("#mobile-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      if (open && navbar) menu.style.top = Math.max(0, navbar.getBoundingClientRect().bottom) + "px";
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
      $("[data-icon-open]", toggle).hidden = open;
      $("[data-icon-close]", toggle).hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
      if (navbar) navbar.toggleAttribute("data-scrolled", open || window.scrollY > 8);
    };
    toggle.addEventListener("click", function () { setOpen(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
  }

  // ---- Desktop dropdown click/keyboard toggle for touchscreens ----
  $$("[data-dropdown]").forEach(function (dd) {
    var btn = $("[data-dropdown-toggle]", dd);
    if (!btn) return;
    var setDropdown = function (open) {
      dd.toggleAttribute("data-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setDropdown(!dd.hasAttribute("data-open"));
    });
    document.addEventListener("click", function (e) {
      if (!dd.contains(e.target)) setDropdown(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dd.hasAttribute("data-open")) { setDropdown(false); btn.focus(); }
    });
  });

  // ---- Remember language choice ----
  $$("[data-lang]").forEach(function (a) {
    a.addEventListener("click", function () {
      document.cookie = "lang=" + a.dataset.lang + ";path=/;max-age=31536000;samesite=lax";
    });
  });

  // ---- Reveal on scroll + animated counters ----
  var countUp = function (el) {
    var target = Number(el.dataset.countTo) || 0;
    var out = $("[data-count-value]", el);
    if (!out || reduceMotion) return;
    var start = target > 1900 && target < 2100 ? target - 40 : 0; // years count from a nearby start
    var t0 = null;
    var step = function (ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 1600);
      out.textContent = String(Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    out.textContent = String(start);
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        $$("[data-count-to]", entry.target).forEach(countUp);
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -60px 0px" });
    $$("[data-reveal]").forEach(function (el) { io.observe(el); });
  } else {
    $$("[data-reveal]").forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ---- Hero slider: loops through the slides continuously (last slide → first) ----
  var hero = $("[data-hero]");
  if (hero) initHero(hero);

  function initHero(root) {
    var texts = $$("[data-slide]", root);
    var count = Math.max.apply(null, texts.map(function (el) { return Number(el.dataset.slide); })) + 1;
    if (!(count > 1)) return;
    var images = $$("[data-slide-image]", root), dots = $$("[data-slide-dot]", root), toggles = $$("[data-slide-toggle]", root);
    var current = 0, timer = null, playing = true, hovering = false;
    var interval = Number(root.dataset.interval) || 5500;
    var replaySignature = function (sig) {
      sig.classList.toggle("sig-draw", false);
      void sig.getBoundingClientRect();
      sig.classList.toggle("sig-draw", true);
    };
    var show = function (n) {
      current = (n + count) % count;
      texts.forEach(function (el) {
        var on = Number(el.dataset.slide) === current;
        el.toggleAttribute("data-active", on);
        if (el.getAttribute("role") === "group") {
          el.inert = !on;
          if (on) el.removeAttribute("aria-hidden");
          else el.setAttribute("aria-hidden", "true");
        }
        var sig = on && $("svg[aria-label^='Signature']", el);
        if (sig) replaySignature(sig);
      });
      images.forEach(function (img) {
        var on = Number(img.dataset.slideImage) === current;
        img.toggleAttribute("data-active", on);
        if (on) img.removeAttribute("aria-hidden");
        else img.setAttribute("aria-hidden", "true");
      });
      dots.forEach(function (d) {
        if (Number(d.dataset.slideDot) === current) d.setAttribute("aria-current", "true");
        else d.setAttribute("aria-current", "false");
      });
    };
    var schedule = function () {
      clearTimeout(timer);
      if (playing && !hovering && !document.hidden) timer = setTimeout(function () { show(current + 1); schedule(); }, interval);
    };
    var setPlaying = function (p) {
      playing = p;
      toggles.forEach(function (b) {
        b.setAttribute("aria-label", p ? b.dataset.labelPause : b.dataset.labelPlay);
        $("[data-icon-pause]", b).hidden = !p;
        $("[data-icon-play]", b).hidden = p;
      });
      schedule();
    };
    dots.forEach(function (d) { d.addEventListener("click", function () { show(Number(d.dataset.slideDot)); schedule(); }); });
    toggles.forEach(function (b) { b.addEventListener("click", function () { setPlaying(!playing); }); });
    // Pause only while a keyboard user is inside the slide text, and while the browser tab is hidden.
    root.addEventListener("focusin", function (e) { hovering = !!(e.target.closest && e.target.closest("[data-slide]")) && e.target.matches(":focus-visible"); schedule(); });
    root.addEventListener("focusout", function () { hovering = false; schedule(); });
    document.addEventListener("visibilitychange", schedule);
    setPlaying(playing);
  }

  // ---- Lite YouTube: load the player only when asked ----
  $$("[data-youtube]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(btn.dataset.youtube) + "?autoplay=1&rel=0";
      iframe.title = btn.dataset.title || "YouTube video";
      iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.className = "absolute inset-0 size-full";
      btn.replaceWith(iframe);
    });
  });

  // ---- Filter chips (projects, news, track record) ----
  $$("[data-filter-chips]").forEach(function (group) {
    var list = $('[data-filter-list="' + group.dataset.filterChips + '"]');
    if (!list) return;
    var items = $$("[data-tags]", list);
    var empty = $('[data-filter-empty="' + group.dataset.filterChips + '"]');
    // Hide chips that match nothing; hide the bar when there is nothing to filter.
    var buttons = $$("[data-filter]", group).filter(function (b) {
      var used = b.dataset.filter === "all" || items.some(function (i) { return i.dataset.tags.split(" ").indexOf(b.dataset.filter) > -1; });
      if (!used) b.remove();
      return used;
    });
    if (buttons.length < 3) { group.hidden = true; return; }
    group.addEventListener("click", function (e) {
      var b = e.target.closest("[data-filter]");
      if (!b) return;
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      var shown = 0;
      items.forEach(function (i) {
        var match = b.dataset.filter === "all" || i.dataset.tags.split(" ").indexOf(b.dataset.filter) > -1;
        i.hidden = !match;
        if (match) { shown++; i.style.animation = "none"; void i.offsetWidth; i.style.animation = "fadeIn .35s ease"; }
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

  // ---- Gallery lightbox ----
  $$("[data-gallery]").forEach(function (gallery) {
    var dialog = $("dialog[data-lightbox]", gallery.parentElement);
    if (!dialog || typeof dialog.showModal !== "function") return;
    var links = $$("[data-lightbox-item]", gallery);
    var img = $("img", dialog), cap = $("[data-lightbox-caption]", dialog), index = 0;
    var show = function (i) {
      index = (i + links.length) % links.length;
      var a = links[index];
      img.src = a.href;
      img.alt = a.dataset.alt || "";
      cap.textContent = a.dataset.caption || "";
    };
    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) { e.preventDefault(); show(i); dialog.showModal(); });
    });
    $("[data-prev]", dialog).addEventListener("click", function () { show(index - 1); });
    $("[data-next]", dialog).addEventListener("click", function () { show(index + 1); });
    $("[data-close]", dialog).addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    });
  });

  // ---- Copy link ----
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(btn.dataset.copy).then(function () {
        btn.classList.add("bg-brand", "text-white");
        setTimeout(function () { btn.classList.remove("bg-brand", "text-white"); }, 1500);
      });
    });
  });

  // ---- Contact form: time-trap start + disable double submit ----
  var contact = $("[data-contact-form]");
  if (contact) {
    var started = $("[name=startedAt]", contact);
    if (started && !started.value) started.value = String(Date.now());
    contact.addEventListener("submit", function () {
      var b = $("button[type=submit]", contact);
      if (b) { b.disabled = true; b.textContent = b.dataset.sending || b.textContent; }
    });
    $$("[name=type]", contact).forEach(function (r) {
      r.addEventListener("change", function () {
        var org = $("[data-org-field]", contact);
        if (org) org.hidden = r.value !== "media" || !r.checked;
      });
    });
  }

  // ---- Events: upcoming/past tabs and month calendar ----
  var events = $("[data-events]");
  if (events) initEvents(events);

  function initEvents(root) {
    var data = JSON.parse($("#events-data").textContent);
    var tabs = $$("[data-events-tab]", root), panels = $$("[data-events-panel]", root);
    var views = $$("[data-events-view]", root);
    var listWrap = $("[data-events-list]", root), calWrap = $("[data-events-calendar]", root);
    var month = data.initialMonth;
    var setTab = function (name) {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.eventsTab === name)); });
      panels.forEach(function (p) { p.hidden = p.dataset.eventsPanel !== name; });
    };
    tabs.forEach(function (t) { t.addEventListener("click", function () { setTab(t.dataset.eventsTab); }); });
    // Without JavaScript both lists show with headings; with it, tabs switch between them.
    $$("[data-events-heading]", root).forEach(function (h) { h.classList.add("sr-only"); });
    setTab("upcoming");
    views.forEach(function (v) {
      v.addEventListener("click", function () {
        views.forEach(function (x) { x.setAttribute("aria-pressed", String(x === v)); });
        var cal = v.dataset.eventsView === "calendar";
        listWrap.hidden = cal; calWrap.hidden = !cal;
        $("[data-events-tabs]", root).hidden = cal;
        if (cal) renderCalendar();
      });
    });
    var ymd = function (iso) {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
    };
    var intl = data.locale === "sw" ? "sw-KE" : "en-KE";
    $("[data-cal-prev]", root).addEventListener("click", function () { shift(-1); });
    $("[data-cal-next]", root).addEventListener("click", function () { shift(1); });
    function shift(d) {
      var p = month.split("-").map(Number);
      var n = new Date(Date.UTC(p[0], p[1] - 1 + d, 1));
      month = n.getUTCFullYear() + "-" + String(n.getUTCMonth() + 1).padStart(2, "0");
      renderCalendar();
    }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function renderCalendar() {
      var p = month.split("-").map(Number);
      var first = new Date(Date.UTC(p[0], p[1] - 1, 1));
      var days = new Date(Date.UTC(p[0], p[1], 0)).getUTCDate();
      var offset = (first.getUTCDay() + 6) % 7;
      $("[data-cal-title]", root).textContent = new Intl.DateTimeFormat(intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
      var html = "";
      for (var w = 0; w < 7; w++) {
        html += '<div class="bg-tint py-2 text-center text-xs font-bold tracking-wider text-brand uppercase">' +
          new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + w))) + "</div>";
      }
      for (var i = 0; i < offset; i++) html += '<div class="min-h-14 bg-white/60 sm:min-h-24"></div>';
      var monthEvents = [];
      for (var d = 1; d <= days; d++) {
        var key = month + "-" + String(d).padStart(2, "0");
        var dayEvents = data.events.filter(function (e) { return ymd(e.date) === key; });
        monthEvents = monthEvents.concat(dayEvents);
        html += '<div class="min-h-14 p-1.5 sm:min-h-24 sm:p-2 ' + (dayEvents.length ? "bg-tint/60" : "bg-white") + '">' +
          '<span class="grid size-7 place-items-center rounded-full text-xs font-bold ' + (dayEvents.length ? "bg-brand text-white" : "text-muted") + '">' + d + "</span>" +
          '<ul class="mt-1 hidden space-y-1 sm:block">' + dayEvents.map(function (e) {
            return '<li><a href="' + esc(e.url) + '" class="line-clamp-2 rounded-md bg-amber/90 px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-ink hover:bg-amber">' + esc(e.title) + "</a></li>";
          }).join("") + "</ul></div>";
      }
      $("[data-cal-grid]", root).innerHTML = html;
      $("[data-cal-list]", root).innerHTML = monthEvents.map(function (e) {
        return '<li><a href="' + esc(e.url) + '" class="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-4 font-semibold text-ink hover:border-brand">' +
          "<span>" + esc(e.title) + '</span><span class="text-sm text-muted">' + esc(e.when) + "</span></a></li>";
      }).join("") || '<li class="text-sm text-muted">' + esc(data.labels.noEvents) + "</li>";
    }
  }
})();
