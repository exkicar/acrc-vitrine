/* ============================================================
   AÉROCLUB ROYAL DE CASABLANCA — patterns Motion avancés
   Bibliothèque : Motion (vanilla, js/vendor/motion.min.js, global `Motion`)

   Patterns :
   1. splittext-reveal        → titre hero + titres de section
   2. horizontal-on-vertical  → activités (desktop, section épinglée)
   3. pinned-scrub + image-sequence-scrub → expérience de vol
   4. sticky-stack            → cartes tarifs (mobile / tablette)
   5. pinned-scrub            → atterrissage sur la piste

   Tous ces effets sont DÉSACTIVÉS si :
   - JS indisponible (le site garde la mise en page de base) ;
   - prefers-reduced-motion ;
   - Motion absent (fichier vendor manquant).
   ============================================================ */
(function () {
  "use strict";

  if (!window.Motion) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var animate = Motion.animate;
  var scroll = Motion.scroll;
  var inView = Motion.inView;

  document.documentElement.classList.add("has-motion");

  var DESKTOP_MIN = 920;
  function isDesktop() { return window.innerWidth >= DESKTOP_MIN; }

  /* normalise l'argument des callbacks scroll() (nombre selon la version,
     ou objet ScrollInfo sur d'anciennes versions de Motion) */
  function progressOf(arg) {
    if (typeof arg === "number") return arg;
    if (arg && arg.y && typeof arg.y.progress === "number") return arg.y.progress;
    return 0;
  }

  /* ----------------------------------------------------------
     1. SPLITTEXT-REVEAL
     Découpe un élément en mots (en préservant <em> et <br>),
     chaque mot dans un masque overflow:hidden.
     ---------------------------------------------------------- */
  function splitWords(el) {
    var inners = [];
    function process(node, parent) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(" ")); return; }
          var mask = document.createElement("span");
          mask.className = "st-w";
          var inner = document.createElement("span");
          inner.className = "st-wi";
          inner.textContent = part;
          mask.appendChild(inner);
          parent.appendChild(mask);
          inners.push(inner);
        });
      } else if (node.nodeType === 1) {
        if (node.tagName === "BR") { parent.appendChild(node.cloneNode(false)); return; }
        var clone = node.cloneNode(false);
        parent.appendChild(clone);
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          process(child, clone);
        });
      }
    }
    var frag = document.createDocumentFragment();
    Array.prototype.slice.call(el.childNodes).forEach(function (n) { process(n, frag); });
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    el.textContent = "";
    el.appendChild(frag);
    Array.prototype.slice.call(el.children).forEach(function (c) {
      c.setAttribute("aria-hidden", "true");
    });
    return inners;
  }

  function revealWords(words, startDelay, duration) {
    animate(words,
      { y: ["118%", "0%"] },
      {
        duration: duration || 0.95,
        delay: function (i) { return (startDelay || 0) + i * 0.05; },
        ease: [0.22, 0.8, 0.26, 1]
      });
  }

  /* — titre du hero : entrée mot à mot après le loader — */
  try {
    var heroTitle = document.querySelector(".hero__title");
    var hero = document.querySelector(".hero");
    if (heroTitle && hero) {
      var heroWords = splitWords(heroTitle);
      heroTitle.classList.add("st-split", "st-pending");
      var heroTries = 0;
      (function waitHero() {
        if (hero.classList.contains("is-ready")) {
          revealWords(heroWords, 0.25, 1.05);
          heroTitle.classList.remove("st-pending");
        } else if (heroTries++ < 80) {
          setTimeout(waitHero, 50);
        } else {
          revealWords(heroWords, 0, 0.9);
          heroTitle.classList.remove("st-pending");
        }
      })();
    }
  } catch (e) { console.warn("splittext hero:", e); }

  /* — titres de section : mots révélés à l'entrée dans le viewport — */
  try {
    document.querySelectorAll(".section__title").forEach(function (title) {
      var words = splitWords(title);
      title.classList.add("st-split", "st-pending");
      title.removeAttribute("data-reveal");
      var done = false;
      inView(title, function () {
        if (done) return;
        done = true;
        revealWords(words, 0.05, 0.85);
        title.classList.remove("st-pending");
      }, { amount: 0.5 });
    });
  } catch (e) { console.warn("splittext titres:", e); }

  /* ----------------------------------------------------------
     2. HORIZONTAL-ON-VERTICAL — activités (desktop)
     La section est épinglée, le scroll vertical fait défiler
     la rangée de cartes horizontalement + avion de progression.
     ---------------------------------------------------------- */
  try {
    var actPin = document.getElementById("activitiesPin");
    var actTrack = document.getElementById("activitiesTrack");
    var actBar = document.getElementById("activitiesBar");
    var actPlane = document.getElementById("activitiesPlane");

    if (actPin && actTrack) {
      var actMaxX = 0;

      function measureActivities() {
        if (!isDesktop()) {
          actPin.style.height = "";
          actTrack.style.transform = "";
          return;
        }
        actTrack.style.transform = "";
        actMaxX = Math.max(0, actTrack.scrollWidth - actTrack.parentElement.clientWidth);
        actPin.style.height = (window.innerHeight + actMaxX) + "px";
      }
      measureActivities();
      window.addEventListener("resize", measureActivities);
      window.addEventListener("load", measureActivities);

      scroll(function (arg) {
        if (!isDesktop() || !actMaxX) return;
        var p = progressOf(arg);
        actTrack.style.transform = "translate3d(" + (-p * actMaxX) + "px,0,0)";
        if (actBar) actBar.style.transform = "scaleX(" + p + ")";
        if (actPlane) {
          var rail = actBar ? actBar.parentElement.clientWidth : 0;
          actPlane.style.transform =
            "translateX(" + (p * rail) + "px) rotate(" + (Math.sin(p * Math.PI * 3) * 3) + "deg)";
        }
      }, { target: actPin, offset: ["start start", "end end"] });
    }
  } catch (e) { console.warn("horizontal activités:", e); }

  /* ----------------------------------------------------------
     3. EXPÉRIENCE — pinned-scrub + image-sequence-scrub
     Section épinglée ~3 écrans : une séquence d'images du vol
     (générée par Higgsfield à partir de la vidéo cockpit) est
     scrubée sur canvas, la citation se révèle mot à mot.
     ---------------------------------------------------------- */
  try {
    var expPin = document.getElementById("experiencePin");
    var expSection = document.getElementById("experience");
    var canvas = document.getElementById("experienceCanvas");
    var quote = document.querySelector(".experience__quote");
    var quoteWords = quote ? splitWords(quote) : [];
    if (quote) quote.classList.add("st-split");

    if (expPin && expSection && canvas && isDesktop()) {
      var expImg = expSection.querySelector(".experience__media img");
      var expText = expSection.querySelector(".experience__text");
      var expCta = expSection.querySelector(".btn");

      /* ces éléments sont pilotés par le scrub, pas par les reveals de base */
      [quote, expText, expCta].forEach(function (el) {
        if (el) { el.removeAttribute("data-reveal"); el.classList.add("is-visible"); }
      });
      if (expImg) { expImg.dataset.parallaxOff = "1"; expImg.style.transform = "none"; }
      if (expCta) { expCta.style.opacity = "0"; }

      var FRAME_COUNT = 64;
      var FRAME_PATH = "assets/img/seq/cockpit/frame_";
      var frames = [], framesFailed = false, preloadStarted = false;
      var ctx = canvas.getContext("2d");
      var currentFrame = -1, pendingFrame = 0, rafId = null;

      function framePath(i) {
        var n = String(i);
        while (n.length < 3) n = "0" + n;
        return FRAME_PATH + n + ".jpg?v=2";
      }
      function resizeCanvas() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
        canvas.width = Math.round(canvas.clientWidth * dpr);
        canvas.height = Math.round(canvas.clientHeight * dpr);
        currentFrame = -1;
        scheduleDraw(pendingFrame);
      }
      function drawFrame(i) {
        var img = frames[i];
        if (!img || !img.complete || !img.naturalWidth) return;
        var cw = canvas.width, ch = canvas.height;
        var s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
        var w = img.naturalWidth * s, h = img.naturalHeight * s;
        ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
        currentFrame = i;
      }
      function scheduleDraw(i) {
        pendingFrame = i;
        if (rafId) return;
        rafId = requestAnimationFrame(function () {
          rafId = null;
          if (pendingFrame !== currentFrame) drawFrame(pendingFrame);
        });
      }
      function preloadFrames() {
        if (preloadStarted || framesFailed) return;
        preloadStarted = true;
        for (var i = 0; i < FRAME_COUNT; i++) {
          (function (i) {
            var img = new Image();
            img.onload = function () {
              if (i === 0) {
                resizeCanvas();
                drawFrame(0);
                canvas.classList.add("is-active");
              }
            };
            img.onerror = function () {
              /* séquence absente → on garde l'image fixe + parallax de base */
              framesFailed = true;
              canvas.classList.remove("is-active");
            };
            img.src = framePath(i);
            frames.push(img);
          })(i);
        }
      }

      /* précharge un peu avant l'arrivée sur la section */
      inView(expPin, function () { preloadFrames(); }, { margin: "80% 0px 80% 0px" });
      window.addEventListener("resize", function () { if (isDesktop()) resizeCanvas(); });
      /* filet de sécurité : si la section est déjà visible au chargement, précharge aussi */
      (function ensurePreload() {
        var r = expPin.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.5 && r.bottom > -window.innerHeight * 0.5) preloadFrames();
        else if (!preloadStarted) setTimeout(ensurePreload, 400);
      })();

      scroll(function (arg) {
        if (!isDesktop()) return;
        preloadFrames(); // déclenchement fiable dès qu'on scrolle dans la section (no-op si déjà fait)
        var p = progressOf(arg);

        /* séquence d'images sur [0 → .85] */
        if (!framesFailed && frames.length) {
          var fp = Math.min(p / 0.85, 1);
          scheduleDraw(Math.min(FRAME_COUNT - 1, Math.round(fp * (FRAME_COUNT - 1))));
        }
        /* citation karaoké sur [.10 → .68] */
        if (quoteWords.length) {
          var k = Math.max(0, Math.min(1, (p - 0.10) / 0.58));
          var lit = Math.round(k * quoteWords.length);
          for (var i = 0; i < quoteWords.length; i++) {
            quoteWords[i].style.opacity = i < lit ? "1" : "";
          }
        }
        /* texte + CTA en fin de séquence */
        var t = Math.max(0, Math.min(1, (p - 0.66) / 0.22));
        if (expText) expText.style.opacity = String(0.25 + t * 0.75);
        if (expCta) {
          expCta.style.opacity = String(t);
          expCta.style.transform = "translateY(" + (24 - t * 24) + "px)";
          expCta.style.pointerEvents = t > 0.4 ? "" : "none";
        }
      }, { target: expPin, offset: ["start start", "end end"] });
    } else if (quote && quoteWords.length) {
      /* mobile / tablette : citation révélée mot à mot à l'entrée */
      var quoteDone = false;
      inView(quote, function () {
        if (quoteDone) return;
        quoteDone = true;
        animate(quoteWords, { opacity: [0.14, 1] }, {
          duration: 0.45,
          delay: function (i) { return i * 0.055; }
        });
      }, { amount: 0.35 });
    }
  } catch (e) { console.warn("expérience pinned/séquence:", e); }

  /* ----------------------------------------------------------
     4. STICKY-STACK — tarifs (mobile / tablette < 1080px)
     Les cartes s'empilent : chacune se fige sous la navbar et
     la précédente recule légèrement quand la suivante arrive.
     ---------------------------------------------------------- */
  try {
    var priceCards = Array.prototype.slice.call(document.querySelectorAll(".price-card"));
    if (priceCards.length && window.innerWidth < 1080) {
      priceCards.forEach(function (card, i) {
        card.style.setProperty("--stack-i", String(i));
        card.style.zIndex = String(i + 1);
      });
      priceCards.forEach(function (card, i) {
        var next = priceCards[i + 1];
        if (!next) return;
        scroll(
          animate(card,
            { scale: [1, 0.94], filter: ["brightness(1)", "brightness(.85)"] },
            { ease: "linear" }),
          { target: next, offset: ["start end", "start 0.18"] }
        );
      });
    }
  } catch (e) { console.warn("sticky-stack tarifs:", e); }

  /* ----------------------------------------------------------
     5. ATTERRISSAGE CN-TCP — zoom géré en CSS fixe (scale 1.34)
     pour masquer les bandes letterbox de manière identique sur
     les deux vidéos du crossfade. Pas d'animation inline ici afin
     d'éviter tout décalage de scale pendant le fondu de boucle.
     ---------------------------------------------------------- */
})();
