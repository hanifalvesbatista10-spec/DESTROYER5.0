import { test } from "node:test";
import assert from "node:assert/strict";
import { placarDaBarra, riscoRetorno } from "./placarBarra.js";

const SEIS = [1, 2, 3, 4, 5, 6];

test("indicou 1 a 6 e veio o 4: conta 1 acerto e ganha 30 fichas", () => {
  const p = placarDaBarra([18, 4], [SEIS, []]);
  assert.equal(p.entradas, 1);
  assert.equal(p.acertos, 1);
  assert.equal(p.saldo, 30); // R$ 60 com ficha de R$ 2
  assert.deepEqual(p.ultima, { numero: 4, acertou: true, ganho: 30 });
});

test("indicou 1 a 6 e veio o 20: perde as 6 fichas", () => {
  const p = placarDaBarra([18, 20], [SEIS, []]);
  assert.deepEqual([p.acertos, p.saldo], [0, -6]);
});

test("sem números na barra não há entrada, e a indicação atual ainda não conta", () => {
  assert.equal(placarDaBarra([18, 4, 5], [[], [], SEIS]).entradas, 0);
});

test("pior queda é medida a partir do ponto mais alto", () => {
  // -6, -6, +30, -6, -6, -6
  const p = placarDaBarra([0, 20, 21, 1, 22, 23, 24], Array(7).fill(SEIS));
  assert.equal(p.saldo, 0);
  assert.equal(p.pior, 18);
});

test("6 fichas têm risco retorno de 1 para 5", () => {
  assert.equal(riscoRetorno(6), 5);
  assert.equal(riscoRetorno(0), null);
});
