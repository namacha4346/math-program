// 入口のパスワード画面
// 注意：ブラウザの中で確認するだけの簡易的なしくみです。コードを読める人はすり抜けられます。
// パスワードの変更は `npm run set-password -- 新しいパスワード`（src/gate-config.js が書き換わる）
import { SALT, HASH } from "./gate-config.js";

const KEY = "math-program-gate";
const gate = document.getElementById("gate");
const app = document.getElementById("app");

async function hash(pw) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${SALT}:${pw}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function saved() {
  try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY); } catch { return null; }
}

function open(remember, h) {
  try { (remember ? localStorage : sessionStorage).setItem(KEY, h); } catch { /* 保存できなくても開く */ }
  gate.hidden = true;
  app.hidden = false;
  if (remember || localStorage.getItem(KEY)) addForget();
}

function addForget() {
  if (document.getElementById("forget")) return;
  const p = document.createElement("p");
  p.id = "forget";
  p.className = "forget no-print";
  p.innerHTML = 'この端末にはパスワードが保存されています。<button type="button">この端末から削除</button>';
  p.querySelector("button").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* 何もしない */ }
    p.textContent = "この端末からパスワードを削除しました。次に開くときは入力が必要です。";
  });
  app.append(p);
}

if (saved() === HASH) open(false, HASH);
else {
  gate.hidden = false;
  document.getElementById("gate-pw").focus();
}

document.getElementById("gate-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const pw = document.getElementById("gate-pw");
  const err = document.getElementById("gate-err");
  if (!window.crypto?.subtle) { err.textContent = "このブラウザでは開けません。別のブラウザで試してください。"; return; }
  const h = await hash(pw.value);
  if (h === HASH) open(document.getElementById("gate-remember").checked, h);
  else { err.textContent = "パスワードが違います。"; pw.select(); }
});
