import { test } from "node:test";
import assert from "node:assert/strict";
import { GRUPOS, analisarGrupos, apostasDeGrupo, distancias, grupoDe, grupoDominante, grupoSaturado } from "./grupos.js";

// Listas do mais antigo ao mais novo.
const nums = id => GRUPOS.find(g => g.id === id).nums;

test("pretos ímpares baixos são 11, 13, 15 e 17", () => {
  assert.deepEqual(nums("PRT.Í.B"), [11, 13, 15, 17]);
  assert.deepEqual(nums("PRT.P.B"), [2, 4, 6, 8, 10]);
  assert.deepEqual(nums("PRT.Í.A"), [29, 31, 33, 35]);
  assert.deepEqual(nums("PRT.P.A"), [20, 22, 24, 26, 28]);
});

test("os 8 grupos cobrem do 1 ao 36 sem repetir, e o zero fica fora", () => {
  assert.equal(GRUPOS.length, 8);
  assert.deepEqual(GRUPOS.flatMap(g => g.nums).sort((a, b) => a - b), Array.from({ length: 36 }, (_, i) => i + 1));
  assert.equal(grupoDe(0), "—");
});

test("saturado com 4 dos últimos 10, dominante com 3 dos últimos 6", () => {
  const s = [1, 30, 11, 2, 13, 20, 15, 29, 17, 36];
  assert.deepEqual(grupoSaturado(s), { id: "PRT.Í.B", vezes: 4, de: 10 });
  assert.equal(grupoSaturado([1, 30, 11, 2, 13, 20, 15, 29, 32, 36]), null);
  assert.equal(grupoDominante([11, 2, 13, 20, 15, 1]).id, "PRT.Í.B");
  assert.equal(grupoDominante([11, 2, 13, 20, 1, 1]), null);
});

test("distância conta de um giro ao outro do mesmo grupo", () => {
  assert.deepEqual(distancias([11, 2, 0, 20, 30, 13, 15]), [null, null, null, null, null, 5, 1]);
});

test("um grupo que vem a cada 5 giros é apontado como consolidado e com ritmo 5", () => {
  const outros = [1, 20, 32, 0, 5, 22, 36, 0, 9, 24, 34, 0];
  let k = 0;
  const s = Array.from({ length: 100 }, (_, i) => (i % 5 === 4 ? [11, 13, 15, 17][(i / 5 | 0) % 4] : outros[k++ % outros.length]));
  const g = analisarGrupos([s]).find(x => x.id === "PRT.Í.B");
  assert.equal(g.ritmo.cada, 5);
  assert.equal(g.blocosAcima, g.blocos);
  assert.equal(g.semVir, 0);
  // mais 4 giros sem ele: o próximo completa 5
  assert.deepEqual(apostasDeGrupo([...s, 0, 0, 0, 0]).ritmo.nums, [11, 13, 15, 17]);
});

test("a distância não atravessa de uma sessão para outra", () => {
  assert.equal(analisarGrupos([[11, 2], [13, 2]]).find(g => g.id === "PRT.Í.B").cada, null);
});

test("sem números não há análise", () => {
  assert.deepEqual(analisarGrupos([[]]), []);
  assert.deepEqual(apostasDeGrupo([]), {});
});
