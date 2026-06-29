/* ============================================================
   AÉROCLUB ROYAL DE CASABLANCA — interactions & animations
   Vanilla JS, aucune dépendance. Fonctionne en ouvrant index.html
   directement (file://) ou via un petit serveur local.
   ============================================================ */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = window.matchMedia("(max-width: 640px)").matches;

  /* ----------------------------------------------------------
     SOURCES VIDÉO — choix selon l'appareil : sur mobile on charge
     les versions 640p légères (data-src-mobile) pour la performance.
     ---------------------------------------------------------- */
  (function chooseVideoSources() {
    var srcs = document.querySelectorAll("video source[data-src], video source[data-src-mobile]");
    for (var i = 0; i < srcs.length; i++) {
      var s = srcs[i];
      var url = (isMobile && s.getAttribute("data-src-mobile")) || s.getAttribute("data-src");
      if (!url) continue; // vidéo mobile-only en desktop → on ne charge rien
      s.setAttribute("src", url);
      if (s.parentNode && typeof s.parentNode.load === "function") s.parentNode.load();
    }
  })();

  /* ----------------------------------------------------------
     LOADER — horizon artificiel puis révélation du hero
     ---------------------------------------------------------- */
  var loader = document.getElementById("loader");
  var hero = document.querySelector(".hero");

  function dismissLoader() {
    if (!loader || loader.classList.contains("loader--done")) return;
    loader.classList.add("loader--done");
    if (hero) hero.classList.add("is-ready");
  }

  // Le loader disparaît quand l'image hero est prête (ou au plus tard après 2,4 s)
  var heroImg = document.getElementById("heroImg");
  if (heroImg && heroImg.complete) {
    setTimeout(dismissLoader, prefersReducedMotion ? 0 : 650);
  } else if (heroImg) {
    heroImg.addEventListener("load", function () { setTimeout(dismissLoader, 350); });
    heroImg.addEventListener("error", dismissLoader);
  }
  setTimeout(dismissLoader, 2400); // filet de sécurité

  /* ----------------------------------------------------------
     VIDÉO HERO — fallback image automatique
     La vidéo est optionnelle : si assets/video/hero-takeoff.mp4
     est absente ou ne peut pas jouer, l'image Ken Burns reste.
     ---------------------------------------------------------- */
  var heroVideo = document.getElementById("heroVideo");
  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.remove(); // image seule si animations réduites
    } else {
      var sourceEl = heroVideo.querySelector("source");
      var dropVideo = function () { if (heroVideo.parentNode) heroVideo.remove(); };
      heroVideo.addEventListener("error", dropVideo);
      if (sourceEl) sourceEl.addEventListener("error", dropVideo);
      heroVideo.addEventListener("canplay", function () {
        var p = heroVideo.play();
        if (p && p.then) {
          p.then(function () { heroVideo.classList.add("is-playing"); }).catch(function () {});
        } else {
          heroVideo.classList.add("is-playing");
        }
      });
    }
  }

  /* ----------------------------------------------------------
     NAVBAR — transparente puis solide au scroll + menu mobile
     ---------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("navBurger");
  var navLinks = document.getElementById("navLinks");

  function onNavScroll() {
    if (window.scrollY > 40) nav.classList.add("nav--scrolled");
    else nav.classList.remove("nav--scrolled");
  }
  onNavScroll();

  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      document.body.style.overflow = open ? "hidden" : "";
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navLinks.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
  }

  /* ----------------------------------------------------------
     REVEALS AU SCROLL (IntersectionObserver)
     ---------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  revealEls.forEach(function (el) {
    var d = el.getAttribute("data-reveal-delay");
    if (d) el.style.setProperty("--reveal-delay", d);
  });

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ----------------------------------------------------------
     COMPTEURS ANIMÉS
     ---------------------------------------------------------- */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-target"), 10) || 0;
    var duration = 2200;
    var start = null;
    function format(n) {
      return n.toLocaleString("fr-FR").replace(/ | /g, " ");
    }
    function tick(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
      el.textContent = format(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = format(target);
    }
    if (prefersReducedMotion) { el.textContent = format(target); return; }
    requestAnimationFrame(tick);
  }

  var counters = document.querySelectorAll(".counter");
  if ("IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ----------------------------------------------------------
     EFFETS LIÉS AU SCROLL (rAF unique, performant)
     - parallax nuages du hero
     - parallax images de fond (PPL, expérience)
     - avions qui traversent (PPL + flotte)
     - avion qui "atterrit" sur la piste en perspective
     - progression de la timeline PPL
     ---------------------------------------------------------- */
  var clouds = Array.prototype.slice.call(document.querySelectorAll(".cloud"));
  var parallaxImgs = Array.prototype.slice.call(document.querySelectorAll("[data-parallax-img]"));
  var flybyPlane = document.querySelector(".flyby__plane");
  var pplSection = document.getElementById("formation");
  var fleetPlane = document.querySelector(".fleet__plane");
  var fleetContrail = document.querySelector(".fleet__contrail");
  var fleetSection = document.getElementById("flotte");
  var timeline = document.getElementById("timeline");
  var timelineSteps = timeline ? Array.prototype.slice.call(timeline.querySelectorAll(".timeline__step")) : [];

  var ticking = false;
  var vh = window.innerHeight;
  window.addEventListener("resize", function () { vh = window.innerHeight; });

  // progression 0→1 d'une section dans le viewport
  function sectionProgress(el, lead) {
    var rect = el.getBoundingClientRect();
    var total = rect.height + vh;
    var advanced = vh - rect.top + (lead || 0);
    return Math.max(0, Math.min(1, advanced / total));
  }

  function onScrollFx() {
    var y = window.scrollY;

    // Nuages du hero (parallax vertical, vitesses différentes)
    if (y < vh * 1.2) {
      clouds.forEach(function (cloud) {
        var speed = parseFloat(cloud.getAttribute("data-parallax")) || 0.2;
        cloud.style.transform = "translateY(" + (y * speed * -1) + "px)";
      });
    }

    // Images de fond en parallax doux
    parallaxImgs.forEach(function (img) {
      if (img.dataset.parallaxOff === "1") return; // repris par motion-fx.js
      var holder = img.closest("section, .ppl, .experience") || img.parentElement;
      var rect = holder.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) return;
      var ratio = (rect.top + rect.height / 2 - vh / 2) / (vh + rect.height);
      img.style.transform = "translateY(" + (ratio * -56) + "px)";
    });

    // Avion qui traverse la section PPL (gauche → droite, légère ondulation)
    if (flybyPlane && pplSection) {
      var p = sectionProgress(pplSection, 0);
      var x = -22 + p * 144; // vw
      var wave = Math.sin(p * Math.PI * 2.2) * 14;
      var tilt = Math.cos(p * Math.PI * 2.2) * 4;
      flybyPlane.style.transform =
        "translateX(" + x + "vw) translateY(" + wave + "px) rotate(" + tilt + "deg)";
    }

    // Avion de la flotte + traînée de condensation
    if (fleetPlane && fleetSection) {
      var fp = sectionProgress(fleetSection, vh * 0.15);
      var fx = -18 + fp * 136; // vw
      fleetPlane.style.transform = "translateX(" + fx + "vw) translateY(" + Math.sin(fp * 6) * 6 + "px)";
      if (fleetContrail) {
        fleetContrail.style.width = Math.max(0, fp * 60) + "vw";
        fleetContrail.style.left = Math.max(0, fx - fp * 60) + "vw";
        fleetContrail.style.right = "auto";
        fleetContrail.style.top = "44px";
        fleetContrail.style.opacity = String(Math.max(0, 0.8 - fp * 0.5));
      }
    }

    // (atterrissage piste : géré par motion-fx.js quand Motion est actif)

    // Progression de la timeline + allumage des étapes
    if (timeline) {
      var tp = sectionProgress(timeline, -vh * 0.12);
      timeline.style.setProperty("--timeline-progress", String(tp));
      var litCount = Math.floor(tp * (timelineSteps.length + 0.6));
      timelineSteps.forEach(function (step, i) {
        step.classList.toggle("is-lit", i < litCount);
      });
    }

    ticking = false;
  }

  function requestFx() {
    onNavScroll();
    if (prefersReducedMotion) return;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFx);
    }
  }

  window.addEventListener("scroll", requestFx, { passive: true });
  requestFx();

  /* ----------------------------------------------------------
     GALERIE — lightbox minimaliste
     ---------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, alt) {
    if (!lightbox) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.hidden = false;
    requestAnimationFrame(function () { lightbox.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(function () { lightbox.hidden = true; lightboxImg.src = ""; }, 320);
  }

  document.querySelectorAll(".gallery__item").forEach(function (item) {
    item.addEventListener("click", function () {
      var img = item.querySelector("img");
      openLightbox(item.getAttribute("data-full") || (img && img.src), img && img.alt);
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ----------------------------------------------------------
     FORMULAIRE DE CONTACT — envoi réel vers l'API (back-office ACRC)
     L'URL de l'API est configurable via window.ACRC_API_URL.
     Si l'API ne répond pas, message de repli (pas de perte pour l'utilisateur).
     ---------------------------------------------------------- */
  var form = document.getElementById("contactForm");
  var formNote = document.getElementById("formNote");
  var API_URL = window.ACRC_API_URL || "http://localhost:3000";
  if (form) {
    var submitBtn = form.querySelector(".form__submit");
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var payload = {
        nom: (document.getElementById("f-nom") || {}).value || "",
        email: (document.getElementById("f-email") || {}).value || "",
        telephone: (document.getElementById("f-tel") || {}).value || "",
        sujet: (document.getElementById("f-sujet") || {}).value || "",
        message: (document.getElementById("f-message") || {}).value || "",
      };

      if (formNote) { formNote.className = "form__note"; formNote.textContent = "Envoi en cours…"; }
      if (submitBtn) submitBtn.disabled = true;

      try {
        var res = await fetch(API_URL + "/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("http " + res.status);
        if (formNote) {
          formNote.textContent = "Merci ! Votre message a bien été envoyé. Nous vous répondrons rapidement. ✈";
          formNote.classList.add("is-sent");
        }
        form.reset();
      } catch (err) {
        if (formNote) {
          formNote.textContent =
            "Impossible d'envoyer pour le moment. Écrivez-nous directement à contact@acrc.ma — ou réessayez plus tard.";
          formNote.classList.add("is-sent");
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* ----------------------------------------------------------
     VIDÉO ATTERRISSAGE CN-TCP — boucle en CROSSFADE (fluidité pro)
     Deux vidéos superposées qui se relaient en fondu : quand l'une
     approche de la fin, la seconde redémarre par-dessus en fondu,
     ce qui supprime totalement l'à-coup du raccord de boucle.
     Un léger "trim" (TRIM_START) saute le hold statique du début.
     ---------------------------------------------------------- */
  var landingMedia = document.getElementById("landingMedia");
  var landingVideo = document.getElementById("landingVideo");
  if (landingMedia && landingVideo) {
    var TRIM_START = 0.1;    // léger trim ; la source est déjà en mouvement dès le départ
    var FADE = 0.9;          // durée du fondu de raccord (s)
    var lSrcEl = landingVideo.querySelector("source");
    var videoSrc = (lSrcEl && lSrcEl.getAttribute("src")) || landingMedia.getAttribute("data-video");

    if (prefersReducedMotion) {
      landingVideo.setAttribute("controls", "");
      landingVideo.classList.add("is-active");
    } else if (isMobile) {
      // Mobile : boucle simple (légère, fiable sur iOS) — pas de crossfade double-vidéo
      landingVideo.loop = true;
      landingVideo.classList.add("is-active");
      var startLandingM = function () { var p = landingVideo.play(); if (p && p.catch) p.catch(function () {}); };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) startLandingM(); else landingVideo.pause(); });
        }, { threshold: 0.12, rootMargin: "20% 0px 20% 0px" }).observe(landingMedia);
      } else { startLandingM(); }
    } else {
      // seconde vidéo (clone) pour le crossfade
      var vB = document.createElement("video");
      vB.className = "landing__video";
      vB.muted = true; vB.playsInline = true; vB.preload = "auto";
      vB.setAttribute("muted", ""); vB.setAttribute("playsinline", "");
      var srcB = document.createElement("source");
      srcB.src = videoSrc; srcB.type = "video/mp4";
      vB.appendChild(srcB);
      landingMedia.insertBefore(vB, landingMedia.querySelector(".landing__overlay"));

      var layers = [landingVideo, vB];
      var current = 0;
      var swapping = false;
      var started = false;

      function onErr() { /* en cas d'échec vidéo, le poster reste affiché */ }
      layers.forEach(function (v) {
        v.addEventListener("error", onErr);
        v.addEventListener("timeupdate", function () {
          if (this !== layers[current] || swapping || !this.duration) return;
          if (this.currentTime >= this.duration - FADE) {
            swapping = true;
            var next = layers[1 - current];
            try { next.currentTime = TRIM_START; } catch (e) {}
            var pp = next.play();
            if (pp && pp.catch) pp.catch(function () {});
            next.classList.add("is-active");
            this.classList.remove("is-active");
            current = 1 - current;
            // libère le verrou une fois le fondu terminé
            setTimeout(function () { swapping = false; }, FADE * 1000);
          }
        });
      });

      function startLanding() {
        if (started) return;
        started = true;
        try { landingVideo.currentTime = TRIM_START; } catch (e) {}
        var p = landingVideo.play();
        if (p && p.catch) p.catch(function () { started = false; });
      }
      function pauseLanding() { layers.forEach(function (v) { v.pause(); }); }

      if ("IntersectionObserver" in window) {
        var landingObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) startLanding();
            else pauseLanding();
          });
        }, { threshold: 0.12, rootMargin: "20% 0px 20% 0px" });
        landingObserver.observe(landingMedia);
      } else {
        startLanding();
      }
    }
  }

  /* ----------------------------------------------------------
     VIDÉO EXPÉRIENCE (cockpit) — sur mobile, le scrub canvas (desktop)
     est remplacé par une lecture vidéo en boucle, sinon l'image reste figée.
     ---------------------------------------------------------- */
  var expVideo = document.getElementById("experienceVideo");
  if (expVideo) {
    if (!isMobile || prefersReducedMotion) {
      expVideo.remove(); // desktop : le scrub canvas (motion-fx.js) s'en charge
    } else {
      // mobile : autoplay + loop (attributs HTML) ET play() dès que la section approche
      // de la vue — c'est ce déclenchement au scroll qui démarre réellement la lecture sur iOS.
      expVideo.classList.add("is-active");
      var expPlay = function () { var p = expVideo.play(); if (p && p.catch) p.catch(function () {}); };
      // play-only quand la section approche ; on ne met JAMAIS en pause (sinon ça reste figé sur mobile)
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) expPlay(); });
        }, { threshold: 0.01, rootMargin: "300px 0px 300px 0px" }).observe(expVideo);
      } else { expPlay(); }
    }
  }

  /* ----------------------------------------------------------
     VIDÉO NUAGES (fond section PPL) — desktop, lecture à l'écran
     ---------------------------------------------------------- */
  var pplVideo = document.getElementById("pplVideo");
  if (pplVideo) {
    var pplImg = document.querySelector(".ppl__bg img");
    if (prefersReducedMotion) {
      pplVideo.remove(); // l'image parallax suffit
    } else {
      var pplSource = pplVideo.querySelector("source");
      var dropPplVideo = function () { if (pplVideo.parentNode) pplVideo.remove(); };
      pplVideo.addEventListener("error", dropPplVideo);
      if (pplSource) pplSource.addEventListener("error", dropPplVideo);
      pplVideo.addEventListener("playing", function () {
        pplVideo.classList.add("is-playing");
        if (pplImg) pplImg.dataset.parallaxOff = "1"; // la vidéo couvre l'image
      });
      if ("IntersectionObserver" in window) {
        var pplObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var p = pplVideo.play();
              if (p && p.catch) p.catch(function () {});
            } else {
              pplVideo.pause();
            }
          });
        }, { threshold: 0.12 });
        pplObserver.observe(pplVideo);
      }
    }
  }

  /* ----------------------------------------------------------
     Divers
     ---------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
