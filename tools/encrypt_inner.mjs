#!/usr/bin/env node
/**
 * 内部区加密工具
 * ------------------------------------------------------------
 * 把一份明文 JSON 加密成 data/inner.enc.js（浏览器端用 WebCrypto 解密）。
 *
 * 用法：
 *   node tools/encrypt_inner.mjs <明文json> <密码> [输出文件]
 * 例：
 *   node tools/encrypt_inner.mjs data/inner.example.json "你的密码"
 *
 * 安全须知：
 *   - 明文 JSON 不要放进公开仓库；加密后建议删除或移出仓库。
 *   - 密码只在负责人之间口头相传，不要写进任何文件。
 *   - 客户端加密能挡住「路过的人」，但挡不住专门破解的人；
 *     真要高安全，后期换 Cloudflare Access / 带鉴权的后端。
 */
import { pbkdf2Sync, randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [src, password, out] = process.argv.slice(2);

if (!src || !password) {
  console.error('用法: node tools/encrypt_inner.mjs <明文json> <密码> [输出文件]');
  process.exit(1);
}

const json = readFileSync(resolve(src), 'utf8');
JSON.parse(json); // 先校验 JSON 合法

const salt = randomBytes(16);
const iv = randomBytes(12);
const iterations = 210000; // 越大越抗暴力破解，也越慢（浏览器端可接受）

const key = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([cipher.update(json, 'utf8'), cipher.final()]);
const tag = cipher.getAuthTag();
const payload = Buffer.concat([ct, tag]); // WebCrypto 要求 tag 紧跟在密文后

const b64 = (b) => b.toString('base64');
const js =
  'window.INNER_DATA = {\n' +
  '  salt: "' + b64(salt) + '",\n' +
  '  iv: "' + b64(iv) + '",\n' +
  '  iterations: ' + iterations + ',\n' +
  '  data: "' + b64(payload) + '"\n' +
  '};\n';

// 自校验：用同样的密钥把密文解回去，确认能还原（防止拼接错误）
const decipher = createDecipheriv('aes-256-gcm', key, iv);
decipher.setAuthTag(tag);
const check = Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
if (check !== json) {
  console.error('自校验失败：解密结果与明文不一致，中止写入。');
  process.exit(1);
}

const target = resolve(out || 'data/inner.enc.js');
writeFileSync(target, js, 'utf8');
console.log('已写入:', target);
console.log('自校验通过（解密还原一致）。密码本身未写入任何文件。');
