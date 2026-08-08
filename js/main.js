/* ============================================================
   Скрипт сайта-приглашения на свадьбу
   - обратный отсчёт до даты мероприятия
   - плавное появление секций при прокрутке
   ============================================================ */

(function () {
  "use strict";

  // ---------- КОНФИГУРАЦИЯ ----------
  // Меняйте дату и время мероприятия здесь (месяц от 0 до 11!)
  var WEDDING_DATE = new Date(2026, 8, 12, 17, 30, 0); // 12 сентября 2026, 17:30
  // =================================

  // ---------- Таймер обратного отсчёта ----------
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function updateCountdown() {
    var daysEl    = document.getElementById("days");
    var hoursEl   = document.getElementById("hours");
    var minutesEl = document.getElementById("minutes");
    var secondsEl = document.getElementById("seconds");
    var noteEl    = document.querySelector(".countdown-note");

    var diff = WEDDING_DATE.getTime() - Date.now();

    if (diff <= 0) {
      daysEl.textContent    = "00";
      hoursEl.textContent   = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      if (noteEl) noteEl.textContent = "Этот день настал! \u2665";
      return;
    }

    var days    = Math.floor(diff / (1000 * 60 * 60 * 24));
    var hours   = Math.floor(diff / (1000 * 60 * 60)) % 24;
    var minutes = Math.floor(diff / (1000 * 60)) % 60;
    var seconds = Math.floor(diff / 1000) % 60;

    daysEl.textContent    = pad(days);
    hoursEl.textContent   = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---------- Звёздное небо ----------
  function buildStars() {
    var stars = document.querySelector(".depth .stars") || document.querySelector(".sky");
    if (!stars) return;

    // Количество звёзд зависит от ширины экрана (меньше на мобильных)
    var count = window.innerWidth < 640 ? 60 : 120;

    for (var i = 0; i < count; i++) {
      var star = document.createElement("span");
      star.className = "star";

      // Случайное положение по всему экрану
      var left = Math.random() * 100;
      var top = Math.random() * 100;

      // Размер: 1–3px, редко — крупнее
      var size = Math.random() < 0.86 ? (Math.random() * 2 + 1) : (Math.random() * 2 + 3);

      // Небольшая доля звёзд — тёплого золотого тона
      if (Math.random() < 0.12) star.classList.add("star--gold");

      star.style.left = left + "%";
      star.style.top = top + "%";
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.setProperty("--dur", (Math.random() * 3 + 2).toFixed(2) + "s");
      star.style.setProperty("--delay", (Math.random() * 4).toFixed(2) + "s");

      stars.appendChild(star);
    }
  }

  buildStars();

  // ---------- Параллакс фона ----------
  // Весь слой фона (небо-звёзды + луна + горы) поднимается при скролле
  // медленнее контента (коэффициент 0.2 = 20%). Смещение прогрессивно
  // растёт от верха до самого низа страницы, поэтому эффект длится
  // весь скролл, а не «схлопывается» в первые секунды.
  function parallax() {
    var depth = document.querySelector(".depth");
    if (!depth) return;

    var factor = 0.2;   // фон движется медленнее контента (20%)

    // «Бюджет» смещения: максимум, на который фон уедет вверх за весь скролл.
    // Небольшой, чтобы внизу оставался запас и не оголялся край.
    var budget = window.innerHeight * 0.35;

    var doc = document.documentElement;
    var maxScroll = doc.scrollHeight - window.innerHeight;

    // Доля проскролленной страницы: 0 вверху → 1 внизу
    var progress = maxScroll > 0 ? Math.min(window.pageYOffset || doc.scrollTop, maxScroll) / maxScroll : 0;

    var shift = progress * budget * factor;

    depth.style.transform = "translateY(-" + shift + "px)";
  }

  // rAF-троттлинг, чтобы не дёргать на каждом событии scroll
  var ticking = false;
  function requestParallax() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        parallax();
        ticking = false;
      });
    }
  }

  window.addEventListener("scroll", requestParallax, { passive: true });
  parallax();

  // ---------- Анимация появления при прокрутке ----------
  var revealEls = document.querySelectorAll(".reveal");

  function checkReveal() {
    var trigger = window.innerHeight * 0.85;
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top < trigger) {
        el.classList.add("visible");
      }
    });
  }

  window.addEventListener("scroll", checkReveal, { passive: true });
  window.addEventListener("load", checkReveal);
  checkReveal();
})();