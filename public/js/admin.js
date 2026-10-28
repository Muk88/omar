/* Admin panel helpers (no dependencies). */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Mobile menu
  var menuBtn = $("[data-admin-menu]"), nav = $("#admin-nav");
  if (menuBtn && nav) menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("hidden") === false;
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  // Confirm before destructive actions (no inline handlers: CSP)
  document.addEventListener("submit", function (e) {
    var msg = e.target.getAttribute("data-confirm");
    if (msg && !window.confirm(msg)) e.preventDefault();
  });

  // Warn before leaving an edited form unsaved
  $$("[data-edit-form]").forEach(function (form) {
    var dirty = false;
    form.addEventListener("input", function () { dirty = true; });
    form.addEventListener("trix-change", function () { dirty = true; });
    form.addEventListener("submit", function () { dirty = false; });
    window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  });

  // Trix: no file attachments (images go through the media library)
  document.addEventListener("trix-file-accept", function (e) { e.preventDefault(); });
  document.addEventListener("trix-initialize", function (e) {
    var toolbar = e.target.toolbarElement;
    if (toolbar) $$("[data-trix-button-group=file-tools]", toolbar).forEach(function (g) { g.remove(); });
  });

  // Image picker
  var picker = $("[data-media-picker]");
  var target = null; // { mode: "single" | "multi", field }
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; };
  if (picker) {
    $("[data-close-picker]", picker).addEventListener("click", function () { picker.close(); });
    picker.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-pick-id]");
      if (!btn || !target) return;
      var id = btn.dataset.pickId, src = btn.dataset.pickSrc;
      if (target.mode === "single") {
        $("input[type=hidden]", target.field).value = id;
        $("[data-image-preview]", target.field).innerHTML = '<img src="' + esc(src) + '" alt="" class="h-24 w-32 rounded-lg bg-tint object-cover">';
        picker.close();
      } else {
        var li = document.createElement("li");
        li.className = "relative";
        li.innerHTML = '<input type="hidden" name="' + esc(target.field.dataset.name) + '" value="' + esc(id) + '">' +
          '<img src="' + esc(src) + '" alt="" class="h-24 w-32 rounded-lg bg-tint object-cover">' +
          '<button type="button" data-remove-row class="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-ink text-white" aria-label="Remove">×</button>';
        $("[data-images-list]", target.field).appendChild(li);
        btn.classList.add("border-brand");
      }
      target.field.closest("form").dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  document.addEventListener("click", function (e) {
    var single = e.target.closest("[data-pick-image]");
    var multi = e.target.closest("[data-pick-images]");
    var clear = e.target.closest("[data-clear-image]");
    if ((single || multi) && picker) {
      target = { mode: single ? "single" : "multi", field: (single || multi).closest(single ? "[data-image-field]" : "[data-images-field]") };
      $$("[data-pick-id]", picker).forEach(function (b) { b.classList.remove("border-brand"); });
      picker.showModal();
    }
    if (clear) {
      var f = clear.closest("[data-image-field]");
      $("input[type=hidden]", f).value = "";
      $("[data-image-preview]", f).innerHTML = '<span class="grid h-24 w-32 place-items-center rounded-lg border border-dashed border-line text-xs text-muted">No image</span>';
    }
    // Repeatable rows
    var add = e.target.closest("[data-add-row]");
    if (add) {
      var wrap = add.closest("[data-repeat]");
      var list = $("[data-repeat-list]", wrap);
      var max = Number(wrap.dataset.max) || 50;
      if (list.children.length >= max) return;
      var html = $("[data-repeat-template]", wrap).innerHTML.replace(/__i__/g, String(Date.now()));
      list.insertAdjacentHTML("beforeend", html);
      var first = list.lastElementChild && $("input, textarea, select", list.lastElementChild);
      if (first) first.focus();
    }
    var remove = e.target.closest("[data-remove-row]");
    if (remove) {
      var row = remove.closest("li");
      var form = remove.closest("form");
      row.remove();
      if (form) form.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
})();
