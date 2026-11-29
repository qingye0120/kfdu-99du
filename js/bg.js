/* ============================================================
   99度创客空间 · 背景粒子层
   ------------------------------------------------------------
   作用：在页面最底层画一层缓慢漂移的光点和连线，
        让「科技感」来自动效而不是堆图片。
   特点：无依赖、自动适配屏幕、尊重「减少动态效果」设置、
        切到后台自动暂停（省电）。
   ============================================================ */

(function () {
  'use strict';

  var canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  var W = 0;
  var H = 0;
  var points = [];
  var rafId = null;
  var running = false;

  var LINK_DIST = 132;   // 两点连线的最大距离
  var SPEED = 0.16;      // 漂移速度（越小越安静）

  /* 生成点阵：按屏幕面积决定数量，手机少一点 */
  function buildPoints() {
    var count = Math.round((W * H) / 21000);
    count = Math.max(22, Math.min(78, count));

    points = [];
    for (var i = 0; i < count; i++) {
      points.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * SPEED * 2,
        vy: (Math.random() - 0.5) * SPEED * 2,
        r: Math.random() * 1.3 + 0.5,
        /* 12% 的点用暖色，呼应「温度」 */
        warm: Math.random() < 0.12
      });
    }
  }

  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildPoints();
    if (REDUCED) draw(); // 静态也画一帧
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* 连线 */
    for (var i = 0; i < points.length; i++) {
      for (var j = i + 1; j < points.length; j++) {
        var dx = points[i].x - points[j].x;
        var dy = points[i].y - points[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < LINK_DIST) {
          var alpha = (1 - dist / LINK_DIST) * 0.30;
          ctx.strokeStyle = 'rgba(96, 165, 250, ' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
    }

    /* 光点 */
    for (var k = 0; k < points.length; k++) {
      var p = points[k];
      var color = p.warm ? '245, 158, 11' : '34, 211, 238';

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + color + ', 0.75)';
      ctx.fill();

      /* 小光晕 */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + color + ', 0.05)';
      ctx.fill();
    }
  }

  function step() {
    if (!running) return;

    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      p.x += p.vx;
      p.y += p.vy;

      /* 出界回弹，保证点始终在画面内 */
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }

    draw();
    rafId = window.requestAnimationFrame(step);
  }

  function start() {
    if (running || REDUCED) return;
    running = true;
    step();
  }

  function stop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = null;
  }

  /* —— 启动 —— */
  resize();
  start();

  if (REDUCED) draw();

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resize();
      if (REDUCED) draw();
    }, 180);
  });

  /* 页面切到后台时暂停动画 */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });
})();
