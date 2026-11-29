/* ============================================================
   99度创客空间 · 内部区密码门
   ------------------------------------------------------------
   用 WebCrypto 在浏览器本地解密：
     PBKDF2(SHA-256) 派生出 AES-256-GCM 密钥 → 解密 → 渲染。
   服务器只托管密文（data/inner.enc.js），不存密码、不存明文。
   重新加密看 tools/encrypt_inner.mjs。
   注意：需要安全上下文（http://127.0.0.1 或 https）。
   ============================================================ */

(function () {
  'use strict';

  var form = document.getElementById('gateForm');
  var input = document.getElementById('gatePass');
  var errEl = document.getElementById('gateError');
  var contentEl = document.getElementById('gateContent');

  if (!form || !input) return;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fromB64(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function setError(msg) {
    errEl.textContent = msg || '';
  }

  function render(data) {
    var html = '<p class="list-intro">更新于 ' + esc(data.updated || '') +
               ' · <a href="inner.html" class="mono">重新锁定</a></p>';

    (data.sections || []).forEach(function (s) {
      html += '<section class="generation" style="margin-top:8px">';
      html += '<h2 class="generation__title">' + esc(s.title) + '</h2>';
      html += '<ul class="inner-list" style="list-style:none;margin:14px 0 0;display:grid;gap:10px">';
      (s.items || []).forEach(function (item) {
        html += '<li class="inner-note">' + esc(item) + '</li>';
      });
      html += '</ul></section>';
    });

    contentEl.innerHTML = html;
    contentEl.hidden = false;
    form.hidden = true;
  }

  function unlock(password) {
    var D = window.INNER_DATA;
    if (!D) { setError('没有找到密文 data/inner.enc.js。'); return; }

    var encoder = new TextEncoder();
    var pw = encoder.encode(password);
    var salt = fromB64(D.salt);
    var iv = fromB64(D.iv);
    var cipher = fromB64(D.data);

    window.crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits'])
      .then(function (baseKey) {
        return window.crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: salt, iterations: D.iterations, hash: 'SHA-256' },
          baseKey, 256
        );
      })
      .then(function (bits) {
        return window.crypto.subtle.importKey('raw', bits, { name: 'AES-GCM' }, false, ['decrypt']);
      })
      .then(function (key) {
        return window.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: iv, tagLength: 128 }, key, cipher
        );
      })
      .then(function (plain) {
        var data = JSON.parse(new TextDecoder().decode(plain));
        setError('');
        input.value = '';
        render(data);
      })
      .catch(function () {
        setError('密码不对，再试一次。');
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var val = input.value;
    if (!val) { setError('请输入密码。'); return; }
    unlock(val);
  });
})();
