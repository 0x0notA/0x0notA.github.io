/* ESPT public site | compiled behaviour (vanilla JS, no dependencies) */
(function () {
  "use strict";


  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var bar = toggle.closest(".topbar");
    var backdrop = document.getElementById("nav-backdrop");
    var back = nav.querySelector(".nav-back");
    var list = nav.querySelector(".nav-links");
    var compact = window.matchMedia("(max-width: 860px)");
    var activeButton = null;
    var savedScroll = 0;
    var leaveTimer;

    function showPanel(button) {
      clearTimeout(leaveTimer);
      if (activeButton === button) return;
      if (activeButton) {
        activeButton.setAttribute("aria-expanded", "false");
        activeButton.nextElementSibling.hidden = true;
      }
      activeButton = button;
      if (button) {
        if (compact.matches) {
          savedScroll = list.scrollTop;
          list.scrollTop = 0;
        }
        button.setAttribute("aria-expanded", "true");
        button.nextElementSibling.hidden = false;
        button.nextElementSibling.scrollTop = 0;
        if (compact.matches) back.focus();
      } else if (compact.matches) {
        list.scrollTop = savedScroll;
      }
      backdrop.classList.toggle("is-open", !!button && !compact.matches);
    }
    function setMenu(open) {
      showPanel(null);
      nav.classList.toggle("is-open", open);
      bar.classList.toggle("is-nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) list.scrollTop = 0;
    }
    function goBack() {
      var previous = activeButton;
      showPanel(null);
      if (previous) previous.focus({preventScroll:true});
    }
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"));
      toggle.focus();
    });
    back.addEventListener("click", goBack);
    nav.querySelectorAll("button.nav-link").forEach(function (button) {
      button.addEventListener("click", function (event) {
        if (activeButton === button && event.pointerType !== "mouse") goBack();
        else showPanel(button);
      });
    });
    bar.addEventListener("pointerover", function (event) {
      if (compact.matches || event.pointerType !== "mouse") return;
      clearTimeout(leaveTimer);
      var trigger = event.target.closest(".nav-link, .brand, .nav-cta");
      if (trigger) showPanel(trigger.matches("button.nav-link") ? trigger : null);
    });
    bar.addEventListener("pointerleave", function () {
      if (!compact.matches) leaveTimer = setTimeout(function () { showPanel(null); }, 180);
    });
    backdrop.addEventListener("click", function () { showPanel(null); });
    bar.addEventListener("focusout", function (event) {
      if (!compact.matches && event.relatedTarget && !bar.contains(event.relatedTarget)) showPanel(null);
    });
    bar.addEventListener("focusin", function (event) {
      if (!compact.matches && activeButton && !activeButton.parentNode.contains(event.target)) showPanel(null);
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    window.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (activeButton) goBack();
        else if (nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
      }
      if (event.key !== "Tab" || !nav.classList.contains("is-open")) return;
      var links = nav.querySelectorAll("a,button");
      var last = Array.from(links).filter(function (el) { return el.getClientRects().length; }).pop();
      if (event.shiftKey && document.activeElement === toggle) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); toggle.focus(); }
    });
    compact.addEventListener("change", function () { setMenu(false); });
    window.addEventListener("pageshow", function (event) { if (event.persisted) setMenu(false); });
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
      if (!reduce && slides.length > 1 && !slider.matches(":focus-within") && !slider.hasAttribute("data-stopped")) {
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
    if (!reduce) {
      var pause = document.createElement("button");
      pause.className = "slide-pause";
      pause.textContent = "Pause";
      slider.appendChild(pause);
      pause.onclick = function () {
        pause.textContent = slider.toggleAttribute("data-stopped") ? "Play" : "Pause";
        startAuto();
      };
      slider.addEventListener("focusin", function () { clearInterval(timer); });
      slider.addEventListener("focusout", function () { setTimeout(startAuto, 0); });
    }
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
        if (tmSubEl) tmSubEl.textContent = [active.sec, active.date].filter(Boolean).join(" / ");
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
    function applyGalleryFilter(filter) {
      filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
        var on = b.getAttribute("data-filter") === filter;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      document.querySelectorAll(".gallery-item").forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-section") === filter;
        item.style.display = show ? "" : "none";
      });
    }
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;
      applyGalleryFilter(btn.getAttribute("data-filter"));
    });
    function syncGalleryHash() {
      var h = window.location.hash || "";
      if (h.indexOf("#filter-") === 0) {
        var f = h.slice(8);
        applyGalleryFilter(f);
        var gridSec = document.getElementById("gallery-grid");
        if (gridSec) gridSec.scrollIntoView({ behavior: "smooth" });
      }
    }
    window.addEventListener("hashchange", syncGalleryHash);
    syncGalleryHash();
  }

  /* donation unit calculators */
  document.querySelectorAll("[data-donate-calc]").forEach(function (box) {
    var unit = Number(box.getAttribute("data-unit") || 0);
    if (!unit) return;
    var qty = 1;
    var qtyEl = box.querySelector("[data-calc-qty]");
    var totalEl = box.querySelector("[data-calc-total]");
    var payEl = box.querySelector("[data-calc-pay]");
    var baseHref = payEl ? payEl.getAttribute("href").split("&am=")[0] : "";
    function sync() {
      var amt = qty * unit;
      if (qtyEl) qtyEl.textContent = String(qty);
      if (totalEl) totalEl.textContent = amt.toLocaleString("en-IN");
      if (payEl && baseHref) payEl.setAttribute("href", baseHref + "&am=" + amt);
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-calc-delta]");
      if (!b) return;
      qty = Math.max(1, Math.min(100, qty + Number(b.getAttribute("data-calc-delta") || 0)));
      sync();
    });
  });

  /* contact form submission (Formspree / JSON AJAX POST or mailto fallback) */
  var cForm = document.querySelector("[data-contact-form]");
  if (cForm) {
    cForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(cForm);
      if (String(fd.get("_gotcha") || "").trim()) return;
      var statusEl = cForm.querySelector("[data-contact-status]");
      var submitBtn = cForm.querySelector("[data-contact-submit]");
      var endpoint = cForm.getAttribute("data-endpoint") || "";
      var emailTo = cForm.getAttribute("data-email") || "";
      var topic = String(fd.get("topic") || "General enquiry");
      var payload = {
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        topic: topic,
        _subject: "[" + topic + "] ESPT Website Enquiry",
        message: String(fd.get("message") || "").trim()
      };
      if (endpoint && endpoint.slice(0, 8).toLowerCase() === "https://") {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending..."; }
        if (statusEl) { statusEl.className = "fine-print"; statusEl.textContent = "Sending message..."; }
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (data) {
            if (!r.ok) {
              var msg = (Array.isArray(data.errors) && data.errors.length)
                ? data.errors.map(function (it) { return it.message; }).join(", ")
                : (data.error || ("HTTP " + r.status));
              throw new Error(msg);
            }
            cForm.reset();
            if (statusEl) {
              statusEl.className = "fine-print contact-status-ok";
              statusEl.textContent = "Thank you | your message has been sent.";
            }
          });
        }).catch(function (err) {
          if (statusEl) {
            statusEl.className = "fine-print contact-status-err";
            statusEl.textContent = (err && err.message ? err.message + " | " : "Could not send online | ") + "please email " + emailTo;
          }
        }).then(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send message"; }
        });
      } else if (emailTo) {
        var body = "Name: " + payload.name + "\nEmail: " + payload.email + "\nPhone: " + payload.phone + "\n\n" + payload.message;
        window.location.href = "mailto:" + encodeURIComponent(emailTo) + "?subject=" + encodeURIComponent("[" + topic + "] Website Enquiry") + "&body=" + encodeURIComponent(body);
        if (statusEl) { statusEl.className = "fine-print"; statusEl.textContent = "Opening your email app..."; }
      }
    });
  }

  /* back to top */
  var backTop = document.querySelector(".back-top");
  if (backTop) {
    function syncTop() { backTop.hidden = (window.scrollY || window.pageYOffset || 0) < 480; }
    window.addEventListener("scroll", syncTop, { passive: true });
    backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    syncTop();
  }

  /* reliable section hash scrolling (desktop, mobile & CRM preview) */
  function scrollToHash(rawHash, smooth) {
    var h = String(rawHash || "").replace(/^#/, "");
    if (!h) return false;
    try { h = decodeURIComponent(h); } catch (e) {}
    var target = document.getElementById(h);
    if (!target) return false;
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
    var bar = document.querySelector(".topbar");
    var offset = (bar ? bar.offsetHeight : 0) + 14;
    var y = Math.max(0, target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - offset);
    if (smooth) {
      window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      try { window.scrollTo({ top: y, behavior: "instant" }); } catch (e) { window.scrollTo(0, y); }
      if (Math.abs((window.scrollY || 0) - y) > 20) {
        document.documentElement.scrollTop = y;
        document.body.scrollTop = y;
      }
    }
    return true;
  }
  var initialHash = window.ESPT_PREVIEW_HASH || window.location.hash;
  if (initialHash) {
    scrollToHash(initialHash, false);
    setTimeout(function () { scrollToHash(initialHash, false); }, 80);
    setTimeout(function () { scrollToHash(initialHash, false); }, 320);
    window.addEventListener("load", function () { scrollToHash(initialHash, false); });
  }
  window.addEventListener("hashchange", function () {
    scrollToHash(window.location.hash, true);
  });
  window.addEventListener("message", function (e) {
    if (e.data && e.data.esptScrollHash) {
      scrollToHash(e.data.esptScrollHash, true);
    }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var hashIdx = href.indexOf("#");
    if (hashIdx === -1) return;
    var filePart = href.slice(0, hashIdx);
    var hashPart = href.slice(hashIdx);
    var curFile = (window.location.pathname.split("/").pop() || "index.html");
    if (!filePart || filePart === curFile) {
      if (scrollToHash(hashPart, true)) {
        e.preventDefault();
        if (window.location.protocol !== "about:") {
          try { history.replaceState(null, "", hashPart); } catch (err) {}
        }
      }
    }
  });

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
