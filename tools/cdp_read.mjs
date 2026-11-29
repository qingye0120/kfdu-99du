// -*- coding: utf-8 -*-
// 通过 CDP 读取用户本机已打开的浏览器里的页面正文。
// 用法: node tools/cdp_read.mjs "url1" "url2" ...
// 结果写入 tools/tmp/wechat_N.txt，控制台只打印摘要。
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const urls = process.argv.slice(2);
const BASE = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!urls.length) {
  console.error('用法: node tools/cdp_read.mjs "url1" "url2" ...');
  process.exit(1);
}

async function main() {
  let list;
  try {
    list = await (await fetch(BASE + '/json/list')).json();
  } catch (e) {
    console.error('CDP 连不上 127.0.0.1:9222：', e.message);
    process.exit(2);
  }

  const page = list.find((t) => t.type === 'page');
  if (!page) {
    console.error('没有找到 page target，现有 target：', JSON.stringify(list.map(t => ({ type: t.type, url: t.url }))));
    process.exit(3);
  }

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });

  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  mkdirSync('tools/tmp', { recursive: true });

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    await send('Page.navigate', { url });
    await sleep(7000);
    const res = await send('Runtime.evaluate', {
      expression: 'JSON.stringify({ title: document.title, text: document.body ? document.body.innerText : "", url: location.href })',
      returnByValue: true
    });
    let obj = { title: '', text: '', url: '' };
    try { obj = JSON.parse(res.result && res.result.result && res.result.result.value || '{}'); } catch (e) {}

    const file = resolve(`tools/tmp/wechat_${i + 1}.txt`);
    writeFileSync(file, `URL: ${url}\nFINAL: ${obj.url}\nTITLE: ${obj.title}\n\n${obj.text}\n`, 'utf8');

    const isCaptcha = /环境异常|验证|安全验证|去验证/i.test(obj.text || '') || /环境异常|验证/.test(obj.title || '');
    console.log(`[${i + 1}] ${obj.title || '(无标题)'}  ${isCaptcha ? '⚠ 疑似验证页' : ''}  chars=${(obj.text || '').length}  -> ${file}`);
    if (isCaptcha) console.log('   正文前120字: ' + (obj.text || '').slice(0, 120).replace(/\n/g, ' '));
  }

  ws.close();
  console.log('DONE');
}

main().catch((e) => { console.error('ERR', e && e.message); process.exit(1); });
