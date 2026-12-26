(function () {
  "use strict";
  if (window.parent === window) return; // standalone page: the viewer talks to this document directly
  var HOST = window.parent, active = false, cfg = null, bypass = false, lastPhase = null, layoutTimer = 0;
  function send(type, data) {
    try { HOST.postMessage(Object.assign({ source: "anatomy-embed", type: type }, data || {}), "*"); } catch (_) {}
  }
  function esc(id) { return window.CSS && CSS.escape ? CSS.escape(id) : String(id).replace(/"/g, '\\"'); }
  function elsFor(id) { return document.querySelectorAll('[data-ana="' + esc(id) + '"]'); }
  function partById(id) { return cfg && cfg.parts.find(function (part) { return part.id === id; }); }
  function applyFocus(focus, systemMode, value) {
    if (!cfg) return;
    document.querySelectorAll("[data-ana]").forEach(function (el) { el.classList.remove("ana-active", "ana-related", "ana-link", "ana-system-part"); });
    document.body.classList.toggle("ana-isolating", !!focus);
    if (focus) {
      (focus.active || []).forEach(function (id) { elsFor(id).forEach(function (el) { el.classList.add("ana-active"); }); });
      (focus.related || []).forEach(function (id) { elsFor(id).forEach(function (el) { el.classList.add("ana-related"); }); });
      (focus.pipes || []).forEach(function (id) { elsFor(id).forEach(function (el) { el.classList.add("ana-link"); }); });
    }
    if (systemMode && systemMode !== "all") {
      cfg.parts.forEach(function (part) {
        if (!(part.systems || []).includes(systemMode)) return;
        elsFor(part.id).forEach(function (el) { el.classList.add("ana-system-part"); });
        (part.pipes || []).forEach(function (p) { elsFor(p).forEach(function (el) { el.classList.add("ana-system-part"); }); });
      });
    }
    document.body.classList.toggle("ana-system-only", systemMode !== "all" && value > 0.015);
  }
  function applyExplosion(value, systemMode) {
    if (!cfg) return;
    var motion = 1 - Math.pow(1 - Math.max(0, Math.min(1, value)), 2);
    cfg.parts.forEach(function (part) {
      var p = systemMode !== "all" && !(part.systems || []).includes(systemMode) ? 0 : motion;
      elsFor(part.id).forEach(function (el) {
        el.style.transform = "translate(" + (part.explode[0] * p).toFixed(2) + "px, " + (part.explode[1] * p).toFixed(2) + "px)";
      });
    });
    var svg = document.querySelector(".iso-svg");
    if (svg && cfg.viewBox) {
      var a = cfg.viewBox.base, b = cfg.viewBox.expanded;
      var vb = [a.x + (b.x - a.x) * motion, a.y + (b.y - a.y) * motion, a.w + (b.w - a.w) * motion, a.h + (b.h - a.h) * motion];
      svg.setAttribute("viewBox", vb.map(function (n) { return n.toFixed(1); }).join(" "));
    }
    document.body.classList.toggle("ana-exploding", value > 0.015);
  }
  function collectLayout() {
    if (!cfg) return;
    var rects = {};
    cfg.parts.forEach(function (part) {
      var box = null;
      elsFor(part.id).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width < 0.5 || r.height < 0.5) return;
        box = box ? { left: Math.min(box.left, r.left), top: Math.min(box.top, r.top), right: Math.max(box.right, r.right), bottom: Math.max(box.bottom, r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      });
      if (box) rects[part.id] = { left: box.left, top: box.top, width: box.right - box.left, height: box.bottom - box.top };
    });
    send("anatomy:layout", { rects: rects, width: window.innerWidth, height: window.innerHeight });
  }
  function scheduleLayout() {
    if (!active) return;
    cancelAnimationFrame(layoutTimer);
    layoutTimer = requestAnimationFrame(collectLayout);
    setTimeout(function () { if (active) collectLayout(); }, 390);
  }
  function closestPart(event) {
    var el = event.target && event.target.closest ? event.target.closest("[data-ana]") : null;
    var id = el && el.dataset.ana;
    return id && partById(id) ? id : null;
  }
  function demoPhase() { var el = cfg && cfg.demo && document.getElementById(cfg.demo.startId); return el ? el.dataset.phase || null : null; }
  function sendDemo() { if (!active) return; var phase = demoPhase(); if (phase !== lastPhase) { lastPhase = phase; send("anatomy:demo", { phase: phase }); } }
  document.addEventListener("pointermove", function (event) {
    if (!active) return;
    send("anatomy:hover", { id: closestPart(event), clientX: event.clientX, clientY: event.clientY });
  }, true);
  document.documentElement.addEventListener("mouseleave", function () { if (active) send("anatomy:hover", { id: null }); }, true);
  document.addEventListener("click", function (event) {
    if (!active || bypass) return;
    var id = closestPart(event);
    send(id ? "anatomy:select" : "anatomy:clear", { id: id });
    event.preventDefault(); event.stopImmediatePropagation();
  }, true);
  document.addEventListener("keydown", function (event) {
    if (active && [" ", "Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "r", "R"].indexOf(event.key) >= 0) { event.preventDefault(); event.stopImmediatePropagation(); }
  }, true);
  window.addEventListener("resize", scheduleLayout);
  window.addEventListener("message", function (event) {
    if (event.source !== HOST) return;
    var msg = event.data;
    if (!msg || msg.source !== "anatomy-host") return;
    if (msg.type === "anatomy:init") {
      cfg = msg.config; active = true;
      applyExplosion(msg.explosion || 0, msg.systemMode || "all");
      applyFocus(msg.focus || null, msg.systemMode || "all", msg.explosion || 0);
      send("anatomy:ready", { parts: cfg.parts.length, width: window.innerWidth, height: window.innerHeight });
      sendDemo(); scheduleLayout();
      if (cfg.demo && cfg.demo.enabled) setInterval(sendDemo, 180);
    } else if (msg.type === "anatomy:state") {
      applyExplosion(msg.explosion, msg.systemMode);
      applyFocus(msg.focus, msg.systemMode, msg.explosion);
      scheduleLayout();
    } else if (msg.type === "anatomy:click") {
      var control = document.getElementById(msg.id);
      if (control) { bypass = true; control.click(); bypass = false; setTimeout(sendDemo, 30); }
    } else if (msg.type === "anatomy:request-layout") scheduleLayout();
  });
})();
