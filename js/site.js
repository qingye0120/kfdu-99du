/* ============================================================
   99度创客空间 · 公共交互
   ------------------------------------------------------------
   1. 导航：滚动时加毛玻璃底
   2. 移动端菜单开合
   3. 元素滚动入场（.reveal）
   4. 数字滚动（[data-count]）
   5. 页脚年份自动更新
   6. 自动高亮当前导航项
   这些都不依赖任何框架，改动时直接看对应编号。
   ============================================================ */

(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 导航滚动状态 ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. 移动端菜单 ---------- */
  var toggle = document.querySelector('.nav__toggle');
  var links = document.querySelector('.nav__links');

  function closeMenu() {
    if (!links || !toggle) return;
    links.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    /* 点链接后自动收起 */
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    /* 按 Esc 收起 */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- 3. 滚动入场 ---------- */
  var revealItems = document.querySelectorAll('.reveal');

  if (REDUCED || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 4. 数字滚动 ---------- */
  function animateNumber(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;

    if (REDUCED) {
      el.textContent = String(target);
      return;
    }

    var duration = 1200;
    var startTime = null;

    function frame(now) {
      if (!startTime) startTime = now;
      var p = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateNumber(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateNumber);
  }

  /* ---------- 5. 页脚年份 ---------- */
  var yearEls = document.querySelectorAll('[data-year]');
  yearEls.forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 6. 自动高亮当前页 ---------- */
  var current = window.location.pathname.split('/').pop() || 'index.html';
  if (!current) current = 'index.html';

  document.querySelectorAll('.nav__links a, .footer__col a').forEach(function (a) {
    var href = (a.getAttribute('href') || '').split('/').pop();
    if (href && href === current) {
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();
