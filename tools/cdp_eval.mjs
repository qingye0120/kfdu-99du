// 通用 CDP 求值：node tools/cdp_eval.mjs <url> "<js expression>"
const urls = process.argv[2];
const expr = process.argv[3] || 'document.title';
const BASE = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const list = await (await fetch(BASE + '/json/list')).json();
  const page = list.find((t) => t.type === 'page');
  if (!page) throw new Error('no page target');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });

  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise((r) => {
    const mid = ++id;
    pending.set(mid, r);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.navigate', { url: urls });
  await sleep(6000);
  const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  const v = res.result && res.result.result && res.result.result.value;
  console.log(typeof v === 'string' ? v : JSON.stringify(v));
  ws.close();
}
main().catch((e) => { console.error('ERR', e.message); process.exit(1); });
