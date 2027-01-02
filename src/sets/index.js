// 大問テーマの一覧。新しい単元の大問を作ったらここに追加する
import mA1tri from "./mA-1-triangle.js";
import mA1circle from "./mA-1-circle.js";
import mA1solid from "./mA-1-solid.js";
import m11expand from "./m1-1-expand.js";
import m11root from "./m1-1-root.js";
import m11lineq from "./m1-1-lineq.js";
import m11logic from "./m1-1-logic.js";
import m14stats from "./m1-4-stats.js";
import m14corr from "./m1-4-corr.js";
import m14test from "./m1-4-test.js";
import m12trig from "./m1-2-trig.js";
import m12laws from "./m1-2-laws.js";
import m12area from "./m1-2-area.js";
import m12survey from "./m1-2-survey.js";
import m12solid from "./m1-2-solid.js";
import mA2perm from "./mA-2-perm.js";
import mA2comb from "./mA-2-comb.js";
import mA2prob from "./mA-2-prob.js";
import mA2indep from "./mA-2-indep.js";
import mA2cond from "./mA-2-cond.js";
import mA3div from "./mA-3-divisor.js";
import mA3euclid from "./mA-3-euclid.js";
import mA3base from "./mA-3-base.js";
import m21binom from "./m2-1-binom.js";
import m21divfrac from "./m2-1-divfrac.js";
import m21ineq from "./m2-1-ineq.js";
import m21cpx from "./m2-1-cpx.js";
import m21rem from "./m2-1-rem.js";
import m22line from "./m2-2-line.js";
import m22circle from "./m2-2-circle.js";
import m22locus from "./m2-2-locus.js";
import m23exp from "./m2-3-exp.js";
import m23log from "./m2-3-log.js";
import m24graph from "./m2-4-graph.js";
import m24rel from "./m2-4-rel.js";
import m24add from "./m2-4-add.js";
import m25diff from "./m2-5-diff.js";
import m25ext from "./m2-5-ext.js";
import m13 from "./m1-3.js";
import m13move from "./m1-3-move.js";
import m13ineq from "./m1-3-ineq.js";
import { TIPS, CAUTION_AT } from "./tips.js";

export const THEMES = [...m11expand, ...m11root, ...m11lineq, ...m11logic, ...m12trig, ...m12laws, ...m12area, ...m12survey, ...m12solid, ...m13, ...m13move, ...m13ineq, ...m14stats, ...m14corr, ...m14test, ...mA1tri, ...mA1circle, ...mA1solid, ...mA2perm, ...mA2comb, ...mA2prob, ...mA2indep, ...mA2cond, ...mA3div, ...mA3euclid, ...mA3base, ...m21binom, ...m21divfrac, ...m21ineq, ...m21cpx, ...m21rem, ...m22line, ...m22circle, ...m22locus, ...m23exp, ...m23log, ...m24graph, ...m24rel, ...m24add, ...m25diff, ...m25ext];
// 生徒用シートの「ポイント」（類題の解き方の1行）を小問に付ける
for (const t of THEMES) for (const it of t.items) {
  it.tip ??= TIPS[t.id]?.[it.id] || null;
  it.cautionAt ??= CAUTION_AT[t.id]?.[it.id] ?? null; // 注意を出す解答の行
}
export const themesOf = (unitId) => THEMES.filter((t) => t.unitId === unitId);
export const themeById = (id) => THEMES.find((t) => t.id === id);
