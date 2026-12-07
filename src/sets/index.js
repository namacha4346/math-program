// 大問テーマの一覧。新しい単元の大問を作ったらここに追加する
import m11expand from "./m1-1-expand.js";
import m11root from "./m1-1-root.js";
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
import m13 from "./m1-3.js";
import m13move from "./m1-3-move.js";
import m13ineq from "./m1-3-ineq.js";

export const THEMES = [...m11expand, ...m11root,...m12trig, ...m12laws, ...m12area, ...m12survey, ...m12solid, ...m13, ...m13move, ...m13ineq, ...mA2perm, ...mA2comb, ...mA2prob, ...mA2indep, ...mA2cond];
export const themesOf = (unitId) => THEMES.filter((t) => t.unitId === unitId);
export const themeById = (id) => THEMES.find((t) => t.id === id);
