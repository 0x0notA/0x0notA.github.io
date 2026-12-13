/* ESPT public site — compiled behaviour (vanilla JS, no dependencies) */
(function () {
  "use strict";

  /* mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  /* scroll reveals */
  var els = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = Math.min(i * 60, 300) + "ms";
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* hero slider */
  var slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    var slides = slider.querySelectorAll(".hero-slide");
    var dots = slider.querySelectorAll(".hero-dot");
    var cur = 0;
    var timer = null;
    function restartFill(dot) {
      var fill = dot && dot.querySelector(".hero-dot-fill");
      if (!fill) return;
      fill.style.animation = "none";
      void fill.offsetWidth;
      fill.style.animation = "";
    }
    function startAuto() {
      if (timer) clearInterval(timer);
      if (!reduce && slides.length > 1) {
        timer = setInterval(function () {
          if (!slider.classList.contains("is-paused")) showSlide(cur + 1);
        }, 5500);
      }
    }
    function showSlide(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === cur); });
      dots.forEach(function (d, i) {
        var on = i === cur;
        d.classList.toggle("is-active", on);
        d.setAttribute("aria-selected", String(on));
        if (on) restartFill(d);
      });
      startAuto();
    }
    var prevBtn = slider.querySelector(".hero-prev");
    var nextBtn = slider.querySelector(".hero-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { showSlide(cur - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showSlide(cur + 1); });
    dots.forEach(function (d) {
      d.addEventListener("click", function () { showSlide(Number(d.getAttribute("data-slide"))); });
    });
    slider.addEventListener("mouseenter", function () { slider.classList.add("is-paused"); });
    slider.addEventListener("mouseleave", function () { slider.classList.remove("is-paused"); });
    startAuto();
  }

  /* time-machine infinite scroll image stack */
  var tmStage = document.querySelector("[data-time-machine]");
  var tmDataEl = document.getElementById("tm-data");
  if (tmStage && tmDataEl) {
    var tmItems = [];
    try { tmItems = JSON.parse(tmDataEl.textContent || "[]"); } catch (e) { tmItems = []; }
    if (tmItems.length) {
      var tmDeck = tmStage.querySelector(".tm-deck");
      var tmTitleEl = document.querySelector("[data-tm-title]");
      var tmSubEl = document.querySelector("[data-tm-sub]");
      var tmDescEl = document.querySelector("[data-tm-desc]");
      var tmCountEl = document.querySelector("[data-tm-count]");
      var FRAME_OFFSET = -28;
      var VISIBLE_LEN = 3;
      var BUFFER = 6;
      var THRESHOLD = 40;
      var MIN_INTERVAL = 75;
      var curIdx = 0;
      var acc = 0;
      var lastTs = Date.now();
      var touchY = 0;
      var touchX = 0;
      var cardsByIndex = {};

      function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }
      function posMod(i, n) { return ((i % n) + n) % n; }

      function renderDeck() {
        var start = curIdx - BUFFER;
        var end = curIdx + VISIBLE_LEN + BUFFER;
        var keep = {};
        for (var i = start; i <= end; i++) {
          keep[i] = true;
          var el = cardsByIndex[i];
          if (!el) {
            var item = tmItems[posMod(i, tmItems.length)];
            el = document.createElement("div");
            el.className = "tm-card";
            var img = document.createElement("img");
            img.src = item.src;
            img.alt = item.alt;
            img.loading = "eager";
            el.appendChild(img);
            tmDeck.appendChild(el);
            cardsByIndex[i] = el;
          }
          var offset = i - curIdx;
          var blur = curIdx > i ? 2 : 0;
          var opacity = curIdx > i ? 0 : (offset > VISIBLE_LEN ? 0 : 1);
          var scale = clamp(1 - offset * 0.08, 0.08, 2);
          var y = Math.max(offset * FRAME_OFFSET, FRAME_OFFSET * VISIBLE_LEN);
          el.style.transform = "translate3d(0, " + y + "px, 0) scale(" + scale + ")";
          el.style.opacity = String(opacity);
          el.style.filter = blur ? "blur(" + blur + "px)" : "none";
          el.style.pointerEvents = curIdx > i ? "none" : "auto";
          el.style.zIndex = String(20 - offset);
        }
        Object.keys(cardsByIndex).forEach(function (k) {
          if (!keep[k]) {
            cardsByIndex[k].remove();
            delete cardsByIndex[k];
          }
        });
        var active = tmItems[posMod(curIdx, tmItems.length)];
        var displayNum = posMod(curIdx, tmItems.length) + 1;
        if (tmCountEl) tmCountEl.textContent = String(displayNum).padStart(2, "0") + " / " + String(tmItems.length).padStart(2, "0");
        if (tmTitleEl) tmTitleEl.textContent = active.title || "";
        if (tmSubEl) tmSubEl.textContent = [active.sec, active.date].filter(Boolean).join(" · ");
        if (tmDescEl) {
          tmDescEl.textContent = active.desc || "";
          tmDescEl.style.display = active.desc ? "" : "none";
        }
      }

      function step(delta) {
        curIdx += delta;
        renderDeck();
      }

      tmStage.addEventListener("wheel", function (e) {
        e.preventDefault();
        acc += (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX);
        var now = Date.now();
        if (Math.abs(acc) >= THRESHOLD && (now - lastTs) >= MIN_INTERVAL) {
          step(acc > 0 ? 1 : -1);
          acc = 0;
          lastTs = now;
        }
      }, { passive: false });

      tmStage.addEventListener("touchstart", function (e) {
        touchY = e.touches[0].clientY;
        touchX = e.touches[0].clientX;
      }, { passive: false });

      tmStage.addEventListener("touchmove", function (e) {
        e.preventDefault();
        var dy = touchY - e.touches[0].clientY;
        var dx = touchX - e.touches[0].clientX;
        touchY = e.touches[0].clientY;
        touchX = e.touches[0].clientX;
        acc += (Math.abs(dy) >= Math.abs(dx) ? dy : dx);
        var now = Date.now();
        if (Math.abs(acc) >= THRESHOLD && (now - lastTs) >= MIN_INTERVAL) {
          step(acc > 0 ? 1 : -1);
          acc = 0;
          lastTs = now;
        }
      }, { passive: false });

      var tmScope = tmStage.closest(".tm-section") || tmStage;
      tmScope.querySelectorAll(".tm-prev").forEach(function (btn) {
        btn.addEventListener("click", function () { step(-1); });
      });
      tmScope.querySelectorAll(".tm-next").forEach(function (btn) {
        btn.addEventListener("click", function () { step(1); });
      });

      window.addEventListener("keydown", function (e) {
        var tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); }
      });

      renderDeck();
    }
  }

  /* gallery filter */
  var filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;
      filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      var filter = btn.getAttribute("data-filter");
      document.querySelectorAll(".gallery-item").forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-section") === filter;
        item.style.display = show ? "" : "none";
      });
    });
  }

  /* copy buttons */
  document.querySelectorAll("[data-copy]").forEach(function (el) {
    var btn = el.querySelector(".copy-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var text = el.getAttribute("data-copy") || el.textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "copied";
          setTimeout(function () { btn.textContent = "copy"; }, 1600);
        });
      }
    });
  });
})();
