// 問題生成器の一覧。新しい単元を作ったらここに追加する
import m13 from "./m1-3.js";

export const GENERATORS = [...m13];
export const generatorsOf = (unitId) => GENERATORS.filter((g) => g.unitId === unitId);
export const generatorById = (id) => GENERATORS.find((g) => g.id === id);
