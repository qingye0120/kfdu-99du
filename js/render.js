/* ============================================================
   99度创客空间 · 数据渲染引擎
   ------------------------------------------------------------
   从 data/*.js 读取数据，渲染到页面上。零依赖、可用 file:// 打开。
   页面里放一个 <div data-render="members|projects|notes">，
   本脚本会自动识别并渲染对应的内容。
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isPending(name) {
    name = String(name || '');
    return name.indexOf('待补') !== -1 || name.indexOf('待填') !== -1 || name.charAt(0) === '（';
  }

  /* 分类 → 主题色（封面渐变 / 徽标色） */
  var CAT_THEME = {
    '智能硬件': 'cat-cyan',
    '软件应用': 'cat-blue',
    '文化创意': 'cat-violet',
    '电子商务': 'cat-amber',
    '比赛':     'cat-red',
    '课程':     'cat-cyan',
    '工具':     'cat-blue',
    '复盘':     'cat-violet',
    '招新':     'cat-amber'
  };
  function catClass(c) { return CAT_THEME[c] || 'cat-blue'; }

  function coverHTML(p) {
    if (p.cover) {
      return '<img class="project-cover__img" src="' + esc(p.cover) + '" alt="' + esc(p.title) + '" loading="lazy">';
    }
    var initial = esc((p.title || '?').replace(/^[（(].*?[）)]\s*/, '').charAt(0) || '?');
    return '<div class="project-cover__ph ' + catClass(p.category) + '"><span>' + initial + '</span>' +
           '<i>' + esc(p.category || '') + '</i></div>';
  }

  function badgeHTML(text, cls) {
    return '<span class="badge ' + cls + '">' + esc(text) + '</span>';
  }

  /* ============================================================
     渲染：历届成员
     ============================================================ */
  function renderMembers(root) {
    var M = window.MEMBERS;
    if (!M) { root.innerHTML = '<p class="empty">数据文件 data/members.js 未加载。</p>'; return; }

    var html = '';
    if (M.intro) html += '<p class="list-intro">' + esc(M.intro) + '</p>';

    /* —— 指导老师（公开）—— */
    if (M.teachers && M.teachers.length) {
      html += '<section class="generation">';
      html += '  <div class="generation__head">';
      html += '    <span class="generation__year mono">师</span>';
      html += '    <div><h2 class="generation__title">指导老师</h2>';
      html += '      <p class="generation__roles">' + esc(M.teachersNote || '') + '</p></div>';
      html += '  </div>';
      html += '  <div class="member-grid">';
      M.teachers.forEach(function (name) {
        var initial = esc(String(name || '?').charAt(0));
        html += '  <div class="member-card"><div class="avatar" aria-hidden="true">' + initial + '</div>';
        html += '    <div class="member-card__body"><div class="member-card__name">' + esc(name) + '</div>';
        html += '      <div class="member-card__role">指导老师</div></div></div>';
      });
      html += '  </div></section>';
    }

    /* —— 历届时间线（公开）—— */
    html += '<section class="generation">';
    html += '  <div class="generation__head">';
    html += '    <span class="generation__year mono">届</span>';
    html += '    <div><h2 class="generation__title">历届时间线</h2></div>';
    html += '  </div>';
    (M.generations || []).forEach(function (g) {
      html += '  <div class="timeline-item">';
      html += '    <div class="timeline-item__year mono">' + esc(g.year) + '</div>';
      html += '    <div class="timeline-item__body">';
      html += '      <h3>' + esc(g.title) + '</h3>';
      html += '      <p>' + esc(g.note || '') + '</p>';
      html += '    </div>';
      html += '  </div>';
    });
    html += '  <p class="list-intro" style="margin-top:20px">成员名单（姓名 + 院系）→ ' +
            '<a href="inner.html" style="color:var(--cyan)">内部区</a>，仅负责人可见。</p>';
    html += '</section>';

    root.innerHTML = html;
  }

  /* ============================================================
     渲染：作品库（带分类筛选 + 关键词搜索）
     ============================================================ */
  function renderProjects(root) {
    var list = window.PROJECTS || [];
    var cats = ['全部'];
    list.forEach(function (p) {
      if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
    });

    /* 工具栏 */
    var bar = '<div class="filter-bar">';
    bar += '<div class="chips" role="tablist" aria-label="分类筛选">';
    cats.forEach(function (c, i) {
      bar += '<button type="button" class="chip' + (i === 0 ? ' is-active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    });
    bar += '</div>';
    bar += '<label class="search"><span class="sr-only">搜索作品</span>' +
           '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>' +
           '<input type="search" placeholder="搜索作品 / 技术 / 标签…" data-search></label>';
    bar += '</div>';

    var grid = '<div class="project-grid" data-grid></div>';

    root.innerHTML = bar + grid;

    var gridEl = root.querySelector('[data-grid]');
    var state = { cat: '全部', q: '' };

    function matches(p) {
      if (state.cat !== '全部' && p.category !== state.cat) return false;
      if (!state.q) return true;
      var hay = (p.title + ' ' + p.summary + ' ' + (p.tags || []).join(' ') + ' ' + p.tech + ' ' + p.reflection).toLowerCase();
      return hay.indexOf(state.q) !== -1;
    }

    function draw() {
      var found = list.filter(matches);
      if (!found.length) {
        gridEl.innerHTML = '<p class="empty">没有匹配的作品。换个关键词，或先把真实作品填进 data/projects.js。</p>';
        return;
      }
      gridEl.innerHTML = found.map(function (p) {
        var scope = p.scope === 'school'
          ? badgeHTML('学校档案', 'badge--amber')
          : badgeHTML('工作室', 'badge--cyan');

        var meta = [esc(p.year), esc(p.gen || '')].filter(Boolean).join(' · ');

        var tags = (p.tags || []).map(function (t) {
          return '<span class="tag">' + esc(t) + '</span>';
        }).join('');

        var extra = '';
        if (p.tech || p.reflection || p.award || p.source) {
          extra = '<details class="detail">' +
                  '  <summary>看复盘与出处</summary>' +
                  '  <div class="detail__body">';
          if (p.award) extra += '<p><b>获奖</b>：' + esc(p.award) + '</p>';
          if (p.tech)  extra += '<p><b>技术</b>：' + esc(p.tech) + '</p>';
          if (p.reflection) extra += '<p><b>复盘</b>：' + esc(p.reflection) + '</p>';
          if (p.source) extra += '<p><b>出处</b>：<a href="' + esc(p.source) + '" target="_blank" rel="noopener">' + esc(p.source) + '</a></p>';
          extra += '  </div></details>';
        }

        return '<article class="project-card">' +
               '  <div class="project-cover">' + coverHTML(p) + '</div>' +
               '  <div class="project-card__body">' +
               '    <div class="project-card__meta mono">' + meta + '</div>' +
               '    <h3 class="project-card__title">' + esc(p.title) + '</h3>' +
               '    <p class="project-card__summary">' + esc(p.summary) + '</p>' +
               '    <div class="project-card__badges">' + scope + badgeHTML(p.category || '', 'badge--ghost') + '</div>' +
               '    <div class="project-card__tags">' + tags + '</div>' +
               extra +
               '  </div>' +
               '</article>';
      }).join('');
    }

    /* 事件 */
    root.querySelectorAll('.chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('.chip').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        state.cat = btn.getAttribute('data-cat');
        draw();
      });
    });

    var input = root.querySelector('[data-search]');
    input.addEventListener('input', function () {
      state.q = input.value.trim().toLowerCase();
      draw();
    });

    draw();
  }

  /* ============================================================
     渲染：传承档案（带分类筛选 + 搜索）
     ============================================================ */
  function renderNotes(root) {
    var N = window.NOTES;
    if (!N) { root.innerHTML = '<p class="empty">数据文件 data/notes.js 未加载。</p>'; return; }

    var cats = ['全部'].concat(N.categories || []);
    var bar = '<div class="filter-bar">';
    bar += '<div class="chips" role="tablist" aria-label="分类筛选">';
    cats.forEach(function (c, i) {
      bar += '<button type="button" class="chip' + (i === 0 ? ' is-active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    });
    bar += '</div>';
    bar += '<label class="search"><span class="sr-only">搜索档案</span>' +
           '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>' +
           '<input type="search" placeholder="搜索标题 / 简介…" data-search></label>';
    bar += '</div>';
    var listEl = '<div class="note-list" data-list></div>';
    root.innerHTML = bar + listEl;

    var listWrap = root.querySelector('[data-list]');
    var state = { cat: '全部', q: '' };

    function matches(n) {
      if (state.cat !== '全部' && n.category !== state.cat) return false;
      if (!state.q) return true;
      return (n.title + ' ' + n.summary).toLowerCase().indexOf(state.q) !== -1;
    }

    function draw() {
      var found = (N.items || []).filter(matches);
      if (!found.length) {
        listWrap.innerHTML = '<p class="empty">没有匹配的档案。</p>';
        return;
      }
      listWrap.innerHTML = found.map(function (n) {
        var pending = isPending(n.title);
        var file = n.file
          ? '<a class="note-item__file" href="' + esc(n.file) + '">下载附件</a>'
          : '';
        var ext = n.external
          ? '<a class="note-item__file" href="' + esc(n.external) + '" target="_blank" rel="noopener">外部参考 ↗</a>'
          : '';
        return '<article class="note-item' + (pending ? ' is-pending' : '') + '">' +
               '  <div class="note-item__side"><span class="note-item__year mono">' + esc(n.year) + '</span></div>' +
               '  <div class="note-item__main">' +
               '    <div class="note-item__top">' +
                      badgeHTML(n.category || '', catClass(n.category)) +
               '      <span class="note-item__gen mono">' + esc(n.gen || '') + '</span>' +
               '    </div>' +
               '    <h3 class="note-item__title">' + esc(n.title) + '</h3>' +
               '    <p class="note-item__summary">' + esc(n.summary) + '</p>' +
               '    <div class="note-item__actions">' + file + ext + '</div>' +
               '  </div>' +
               '</article>';
      }).join('');
    }

    root.querySelectorAll('.chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('.chip').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        state.cat = btn.getAttribute('data-cat');
        draw();
      });
    });
    var input = root.querySelector('[data-search]');
    input.addEventListener('input', function () {
      state.q = input.value.trim().toLowerCase();
      draw();
    });

    draw();
  }

  /* ============================================================
     渲染：给下一届的信
     ============================================================ */
  function renderLetters(root) {
    var L = window.LETTERS;
    if (!L) return; // 页面没引 data/letters.js 就不渲染

    var html = '';
    if (L.intro) html += '<p class="list-intro">' + esc(L.intro) + '</p>';
    html += '<div class="letter-list">';
    (L.letters || []).forEach(function (letter) {
      html += '<article class="letter">';
      html += '  <div class="letter__from mono">' + esc(letter.from) +
              ' <span aria-hidden="true">→</span> ' + esc(letter.to) + '</div>';
      html += '  <h3 class="letter__title">' + esc(letter.title || '') + '</h3>';
      (letter.body || []).forEach(function (p) {
        html += '  <p class="letter__p">' + esc(p) + '</p>';
      });
      html += '  <div class="letter__meta mono">' + esc(letter.year) + '</div>';
      html += '</article>';
    });
    html += '</div>';
    root.innerHTML = html;
  }

  /* ============================================================
     渲染：成果展示画廊（3D 打印照片）
     ============================================================ */
  function renderGallery(root) {
    var G = window.GALLERY;
    if (!G || !G.length) { root.innerHTML = ''; return; }

    var limit = parseInt(root.getAttribute('data-limit'), 10);
    var shown = (limit > 0) ? G.slice(0, limit) : G;

    var html = '<div class="gallery' + (root.getAttribute('data-cols') ? ' gallery--c' + root.getAttribute('data-cols') : '') + '">';
    shown.forEach(function (item, i) {
      html += '<button type="button" class="gallery__item" data-i="' + i + '" aria-label="' + esc(item.alt) + '">' +
              '<img src="' + esc(item.src) + '" alt="' + esc(item.alt) + '" loading="lazy">' +
              '</button>';
    });
    html += '</div>';
    root.innerHTML = html;

    /* 灯箱 */
    var overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.hidden = true;
    overlay.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="关闭">×</button>' +
      '<button class="lightbox__prev" type="button" aria-label="上一张">‹</button>' +
      '<img class="lightbox__img" alt="">' +
      '<button class="lightbox__next" type="button" aria-label="下一张">›</button>' +
      '<div class="lightbox__count mono"></div>';
    document.body.appendChild(overlay);

    var imgEl = overlay.querySelector('.lightbox__img');
    var countEl = overlay.querySelector('.lightbox__count');
    var cur = 0;

    function show(i) {
      cur = (i + shown.length) % shown.length;
      imgEl.src = shown[cur].src;
      imgEl.alt = shown[cur].alt;
      countEl.textContent = (cur + 1) + ' / ' + shown.length;
      overlay.hidden = false;
      document.body.style.overflow = 'hidden';
    }
    function hide() {
      overlay.hidden = true;
      document.body.style.overflow = '';
    }

    root.addEventListener('click', function (e) {
      var btn = e.target.closest('.gallery__item');
      if (btn) show(parseInt(btn.getAttribute('data-i'), 10));
    });
    overlay.querySelector('.lightbox__close').addEventListener('click', hide);
    overlay.querySelector('.lightbox__prev').addEventListener('click', function () { show(cur - 1); });
    overlay.querySelector('.lightbox__next').addEventListener('click', function () { show(cur + 1); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) hide(); });
    document.addEventListener('keydown', function (e) {
      if (overlay.hidden) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  /* ============================================================
     渲染：联系与加入方式
     ============================================================ */
  function renderContact(root) {
    var C = window.CONTACT;
    if (!C) return;

    var html = '<div class="contact-grid">';

    html += '<article class="contact-card">' +
            '<p class="contact-card__label">Location</p>' +
            '<h3 class="contact-card__value">' + esc(C.address || '（待填）') + '</h3>' +
            (C.mapNote ? '<p class="contact-card__note">' + esc(C.mapNote) + '</p>' : '') +
            '</article>';

    html += '<article class="contact-card">' +
            '<p class="contact-card__label">Scan</p>' +
            '<h3 class="contact-card__value">扫码访问本网站</h3>' +
            (C.siteQr ? '<img class="contact-card__qr" src="' + esc(C.siteQr) + '" alt="网站二维码" loading="lazy">' : '') +
            '</article>';

    var group = C.wechatGroup || C.qqGroup || '（招新季公布）';
    html += '<article class="contact-card">' +
            '<p class="contact-card__label">Join</p>' +
            '<h3 class="contact-card__value">' + esc(group) + '</h3>' +
            (C.wechatQr ? '<img class="contact-card__qr" src="' + esc(C.wechatQr) + '" alt="群二维码" loading="lazy">' : '') +
            '</article>';

    html += '</div>';
    if (C.note) html += '<p class="list-intro" style="margin-top:18px">' + esc(C.note) + '</p>';
    root.innerHTML = html;
  }

  /* ============================================================
     自动分发（支持一页多个 data-render 容器）
     ============================================================ */
  var RENDERERS = {
    members: renderMembers,
    projects: renderProjects,
    notes: renderNotes,
    letters: renderLetters,
    gallery: renderGallery,
    contact: renderContact
  };

  function boot() {
    document.querySelectorAll('[data-render]').forEach(function (root) {
      var kind = root.getAttribute('data-render');
      var fn = RENDERERS[kind];
      if (fn) fn(root);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
