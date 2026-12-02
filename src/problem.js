// 問題の作成と類題の作成
import { rng, newSeed } from "./lib/rng.js";
import { generatorById } from "./generators/index.js";

export const LEVEL_ORDER = ["basic", "standard", "applied", "advanced"];

export function makeProblem(gen, level, seed = newSeed()) {
  const p = gen.generate(level, rng(seed));
  return { ...p, generatorId: gen.id, unitId: gen.unitId, topicId: gen.topicId, kind: gen.kind, level, seed };
}

// 類題：同じ生成器で、難度を shift（-1/0/+1）だけずらして作り直す
export function similarLevel(problem, shift = 0, allowed = LEVEL_ORDER) {
  const gen = generatorById(problem.generatorId);
  const levels = LEVEL_ORDER.filter((l) => gen.levels.includes(l) && allowed.includes(l));
  const i = Math.max(0, Math.min(levels.length - 1, levels.indexOf(problem.level) + shift));
  return levels[i];
}

export function makeSimilar(problem, shift = 0, allowed = LEVEL_ORDER, seed = newSeed()) {
  return makeProblem(generatorById(problem.generatorId), similarLevel(problem, shift, allowed), seed);
}
