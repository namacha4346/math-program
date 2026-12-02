import assert from "node:assert/strict";
import { test } from "node:test";
import { applyFormat } from "../src/formats.js";
import { createGraph } from "../src/lib/graph.js";
import { rng } from "../src/lib/rng.js";
import { makeSet } from "../src/set.js";
import { themeById } from "../src/sets/index.js";

function renderGraph(config) {
  const elements = {
    svg: { addEventListener() {} },
    ".graph-param": {},
    ".graph-info": {},
  };
  const previousWindow = globalThis.window;
  globalThis.window = {};
  try {
    createGraph({ querySelector: (selector) => elements[selector] }).set(config);
    return { svg: elements.svg.innerHTML, info: elements[".graph-info"].innerHTML };
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
}

const param = themeById("m1-3-set-param");
const area = themeById("m1-3-set-area");
const ineq = themeById("m1-3-set-ineq");

test("最大・最小をとる点が二つあれば両方を示す", () => {
  for (const [a, marker, label] of [[1, "pmax", "最大値"], [-1, "pmin", "最小値"]]) {
    const { svg, info } = renderGraph({ f: (x) => a * x ** 2, domain: () => [-1, 1] });
    assert.ok(info.includes(`${label} <code>${a}</code>（<code>x = -1,\\ 1</code>）`));
    assert.equal(svg.split(`<circle class="${marker}"`).length - 1, 2);
  }
  const { info } = renderGraph({ f: (x) => x ** 2, domain: () => [0, 2] });
  assert.match(info, /最小値 <code>0<\/code>（<code>x = 0<\/code>）/);
});

test("長方形の定義域には端点を含まず、最小値を表示しない", () => {
  const { svg, info } = renderGraph(area.graph({ P: 16 }));
  assert.match(info, /0 &lt; x &lt; 16/);
  assert.match(info, /最大値 <code>64<\/code>（<code>x = 8<\/code>）、最小値なし/);
  assert.doesNotMatch(svg, /<circle class="pmin"/);
});

test("共有点の途中式で定数項と問題の文字を区別する", () => {
  const item = param.items.find(({ id }) => id === "roots-at");
  const problem = applyFormat(item.make({ a0: -8, c: 12 }), "normal", rng(1));
  assert.match(problem.steps[1].text, /b'\^2 - C/);
  assert.match(problem.steps[1].text, /b' = 8\$、\$C = 4/);
  assert.equal(problem.answer, "$x = -8 \\pm 2\\sqrt{15}$");
});

test("整数解を数える穴埋め・会話文で同じ答えを再掲しない", () => {
  const item = ineq.items.find(({ id }) => id === "int-count");
  for (const [r1, r2] of [[2, 7], [-1, 3], [5, 11]]) {
    for (const format of ["fill", "dialogue"]) {
      const problem = applyFormat(item.make({ r1, r2 }), format, rng(1), "fill");
      assert.ok(problem.answer.includes(`ア：$${r1 + 1}$　イ：$${r1 + 2}$`));
      for (const block of problem.blocks) {
        for (const [, math] of block.text.matchAll(/\$([^$]*)\$/g)) {
          const numbers = (math.match(/-?\d+/g) ?? []).map(Number);
          assert.ok(!numbers.includes(r1 + 1) && !numbers.includes(r1 + 2), block.text);
        }
      }
    }
  }
});

test("小問ごとの目標は入力順にかかわらず高い順に適用する", () => {
  const opts = { n: 2, T: 55, target: [0.3, 0.9] };
  const result = makeSet(param, opts, 1);
  const sorted = makeSet(param, { ...opts, target: [0.9, 0.3] }, 1);
  assert.deepEqual(result.subs, sorted.subs);
  assert.ok(Math.abs(result.subs[0].p - 0.9) < 0.01);
  assert.ok(Math.abs(result.subs[1].p - 0.3) < 0.01);
  assert.deepEqual(opts.target, [0.3, 0.9]);
});
