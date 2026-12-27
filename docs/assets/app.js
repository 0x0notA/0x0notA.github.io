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
    var compact = window.matchMedia("(max-width: 1120px)");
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
      var trigger = event.target.closest(".nav-link, .brand, .nav-actions");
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
      if (event.target.closest("a,.nl-trigger")) setMenu(false);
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

  /* Same-page contact form. Only the server can confirm delivery. */
  var cForm = document.querySelector("[data-contact-form]");
  if (cForm) {
    var contactApi = "https://espt-contact.vercel.app/api/contact";
    var statusEl = cForm.querySelector("[data-contact-status]");
    var sendBtn = cForm.querySelector("[data-contact-submit]");
    var picture = cForm.querySelector("[data-code]");
    var refresh = cForm.querySelector("[data-refresh]");
    var listen = cForm.querySelector("[data-listen]");
    var thanks = document.querySelector(".contact-thanks");
    var sound = new Audio();
    var challenge = "";
    var sending = false;
    var googleBox = cForm.querySelector("[data-google-check]");
    var widget;
    var useGoogle = false;

    function selectGoogle(active) {
      useGoogle = active;
      if (googleBox) googleBox.hidden = !active;
      cForm.querySelector(".challenge-row").hidden = active;
      cForm.elements.answer.closest("label").hidden = active;
      cForm.elements.answer.disabled = active;
      challenge = "";
      sendBtn.disabled = true;
    }

    function useDigits() {
      selectGoogle(false);
      loadCode();
    }
    if (googleBox) googleBox.querySelector("[data-use-code]").onclick = useDigits;

    async function startVerification() {
      if (cForm.dataset.verification !== "google" || location.protocol !== "https:" || window !== window.top) return useDigits();
      selectGoogle(true);
      statusEl.textContent = "Loading verification…";
      try {
        var r = await fetch(contactApi + "?provider=google", {cache:"no-store",signal:AbortSignal.timeout(8000)});
        if (!r.ok) throw Error();
        var config = await r.json();
        if (!useGoogle) return;
        if (!config.siteKey) return useDigits();
        await new Promise(function (resolve, reject) {
          var script = document.createElement("script");
          var timer = setTimeout(reject, 10000);
          window.esptRecaptchaReady = function () { clearTimeout(timer); resolve(); };
          script.onerror = function () { clearTimeout(timer); reject(); };
          script.src = "https://www.google.com/recaptcha/api.js?onload=esptRecaptchaReady&render=explicit";
          document.head.appendChild(script);
        });
        if (!useGoogle) return;
        statusEl.textContent = "";
        widget = window.grecaptcha.render(googleBox.querySelector("[data-google-widget]"), {
          sitekey:config.siteKey, size:googleBox.clientWidth < 310 ? "compact" : "normal",
          callback:function (value) {
            if (!useGoogle || sending) return;
            challenge = value;
            statusEl.textContent = "";
            sendBtn.disabled = false;
          },
          "expired-callback":function () {
            if (!useGoogle || sending) return;
            challenge = "";
            sendBtn.disabled = true;
            statusEl.textContent = "Verification expired. Please check the box again.";
          },
          "error-callback":function () { if (useGoogle && !sending) useDigits(); }
        });
      } catch (error) { if (useGoogle) useDigits(); }
    }

    async function loadCode(message) {
      if (useGoogle) {
        challenge = "";
        sendBtn.disabled = true;
        statusEl.textContent = message || "";
        window.grecaptcha.reset(widget);
        return;
      }
      refresh.disabled = listen.disabled = sendBtn.disabled = true;
      sound.pause();
      picture.hidden = true;
      challenge = "";
      cForm.elements.answer.value = "";
      statusEl.textContent = message || "";
      try {
        var r = await fetch(contactApi, {cache:"no-store", signal:AbortSignal.timeout(15000)});
        var data = await r.json();
        if (!r.ok || !data.token || !data.image || !data.audio) throw Error();
        picture.src = "data:image/svg+xml;base64," + data.image;
        picture.hidden = false;
        sound.src = "data:audio/wav;base64," + data.audio;
        challenge = data.token;
        listen.disabled = sendBtn.disabled = false;
      } catch (error) {
        statusEl.textContent = "Couldn’t load verification. Select New code to try again.";
      } finally { refresh.disabled = false; }
    }
    refresh.onclick = function () { loadCode(); };
    listen.onclick = function () {
      sound.currentTime = 0;
      sound.play().catch(function () { statusEl.textContent = "Couldn’t play audio. Please request a new code."; });
    };
    cForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!challenge || sending) return;
      sending = true;
      sendBtn.disabled = listen.disabled = refresh.disabled = true;
      sendBtn.textContent = "Sending…";
      sound.pause();
      statusEl.textContent = "";
      var payload = Object.fromEntries(new FormData(cForm));
      delete payload["g-recaptcha-response"];
      payload.provider = useGoogle ? "google" : "digits";
      payload.token = challenge;
      challenge = "";
      try {
        var response = await fetch(contactApi, {method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify(payload), signal:AbortSignal.timeout(25000)});
        var result = await response.json();
        if (response.ok && result.ok === true) {
          cForm.reset();
          cForm.hidden = true;
          thanks.hidden = false;
          thanks.focus();
        } else {
          var errors = {captcha:"That code didn’t match. Enter the new code.", expired:"Your code expired. Enter the new code.",
            recaptcha:"Google couldn’t verify your response. Try again or use a six-digit code.",
            fields:"Check your name, email, phone and message, then verify again."};
          await loadCode(errors[result.error] || "We couldn’t confirm delivery. Your message is still here.");
          if (!useGoogle) cForm.elements.answer.focus();
        }
      } catch (error) {
        await loadCode("We couldn’t confirm delivery. Check your connection before trying again.");
      } finally {
        sending = false;
        sendBtn.textContent = "Send message";
      }
    });
    thanks.querySelector("[data-another]").onclick = function () {
      thanks.hidden = true;
      cForm.hidden = false;
      cForm.elements.name.focus();
      loadCode();
    };
    if ("IntersectionObserver" in window) {
      var codeObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { codeObserver.disconnect(); startVerification(); }
      }, {rootMargin:"250px"});
      codeObserver.observe(cForm);
    } else startVerification();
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

})();

;(function newsletterClient(){
    const d=document.getElementById('nl-dialog')
    if(!d)return
    const f=d.querySelector('form'),submit=f.querySelector('[type=submit]'),status=f.querySelector('[role=status]'),box=f.querySelector('.nl-check')
    const retry=f.querySelector('.nl-retry')
    let script,widget,timer,session=0
    function load(){
      if(window.turnstile)return Promise.resolve()
      if(!script)script=new Promise((resolve,reject)=>{
        const el=document.createElement('script')
        el.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        const timeout=setTimeout(()=>el.onerror(),15000)
        el.onload=()=>{clearTimeout(timeout);resolve()}
        el.onerror=()=>{clearTimeout(timeout);el.remove();script=null;reject(Error())}
        document.head.append(el)
      })
      return script
    }
    d.onclose=()=>{
      session++
      clearTimeout(timer)
      if(widget!=null)window.turnstile.remove(widget)
      widget=null
      retry.hidden=true
      f.reset()
      submit.disabled=true
      submit.textContent=window.ESPT_VERIFY_ONLY?'Test verification':'Subscribe'
      status.textContent=''
    }
    f.querySelector('.nl-close').onclick=()=>d.close()
    for(const btn of document.querySelectorAll('.nl-trigger'))btn.onclick=()=>{
      if(window.ESPT_PREVIEW_MODE&&window.parent!==window){
        parent.postMessage({esptNewsletter:true},'*')
        return
      }
      if(location.protocol==='file:'){
        window.open('https://espt-newsletter-stage.arshadalomahmed132.workers.dev/newsletter-preview','_blank','noopener')
        return
      }
      if(!d.open){d.showModal();verify()}
    }
    retry.onclick=verify
    async function verify(){
      const current=++session
      retry.hidden=true
      if(widget!=null){window.turnstile.remove(widget);widget=null}
      submit.disabled=true
      let busy=false,token=''
      status.textContent='Loading verification…'
      f.onsubmit=async ev=>{
        ev.preventDefault()
        if(!token||busy)return
        busy=submit.disabled=true
        const preview=window.ESPT_VERIFY_ONLY===true
        submit.textContent=preview?'Verifying…':'Subscribing…'
        status.textContent=''
        try{
          const r=await fetch(preview?'/api/newsletter/check':'https://espt-newsletter-stage.arshadalomahmed132.workers.dev/api/newsletter/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify(preview?{token}:{email:f.querySelector('[type=email]').value,consent:f.querySelector('[type=checkbox]').checked,token})})
          const data=await r.json().catch(()=>({}))
          if(current!==session)return
          if(!r.ok||!data.ok){
            status.textContent=data.error||'The server did not confirm your request. Please try again.'
            throw Error()
          }
          status.textContent=preview?'Verification passed. No subscription or email was created.':'Check your inbox for a confirmation link if your address is eligible.'
          submit.textContent=preview?'Verified':'Request received'
          timer=setTimeout(()=>d.close(),3500)
        }catch(err){
          if(current!==session)return
          busy=false;token='';submit.textContent=preview?'Test verification':'Subscribe'
          retry.hidden=false
          if(!status.textContent)status.textContent=err.name==='TimeoutError'?'The request timed out. Check your inbox before retrying.':'Could not reach the server. Check your connection and retry.'
        }
      }
      const fail=code=>{
        if(current===session&&!busy){
          token='';submit.disabled=true;retry.hidden=false
          status.textContent=String(code)==='110200'?'This website address is not registered with Cloudflare.':'Verification could not load. Check your connection and allow challenges.cloudflare.com, then retry.'
        }
        return true
      }
      try{
        await load()
        if(current!==session)return
        widget=window.turnstile.render(box,{sitekey:'0x4AAAAAAHEJaPnRrC4UBOZ4',action:'newsletter',size:box.clientWidth<300?'compact':'flexible',
          callback:t=>{if(current===session&&!busy){status.textContent='';token=t;submit.disabled=false;retry.hidden=true}},
          'error-callback':fail,'timeout-callback':fail,'expired-callback':()=>{if(current===session&&!busy){fail();status.textContent='Verification expired. Please retry.'}}})
        if(status.textContent==='Loading verification…')status.textContent=''
      }catch{fail()}
    }
  })();