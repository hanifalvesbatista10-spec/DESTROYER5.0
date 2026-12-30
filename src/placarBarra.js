import { RACETRACK } from "./validador/engine.js";

// Placar da barra de dominância: trata cada indicação como uma entrada, com uma
// ficha em cada número. Acerto no pleno paga 35 para 1 (voltam 36 fichas).
//
// nums: números da sessão, do mais antigo ao mais novo.
// indicados[i]: números que a barra mostrava depois do giro i (valem para i + 1).
export function placarDaBarra(nums, indicados) {
  const r = { entradas: 0, acertos: 0, fichas: 0, saldo: 0, pior: 0, esperado: 0, ultima: null };
  let topo = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    const n = indicados[i].length;
    if (!n) continue;
    const acertou = indicados[i].includes(nums[i + 1]);
    const ganho = (acertou ? 36 : 0) - n;
    r.entradas++;
    r.acertos += acertou ? 1 : 0;
    r.fichas += n;
    r.esperado += n / 37;
    r.saldo += ganho;
    topo = Math.max(topo, r.saldo);
    r.pior = Math.max(r.pior, topo - r.saldo);
    r.ultima = { numero: nums[i + 1], acertou, ganho };
  }
  return r;
}

// Os números dados mais 1 vizinho de cada lado na roleta, sem repetir ficha.
export function comVizinhos(nums) {
  const t = RACETRACK.length;
  return [...new Set(nums.flatMap(n => {
    const i = RACETRACK.indexOf(n);
    return [RACETRACK[(i - 1 + t) % t], n, RACETRACK[(i + 1) % t]];
  }))];
}

// Risco retorno de uma entrada com n fichas: quanto se ganha para cada 1 arriscado.
export const riscoRetorno = n => (n ? (36 - n) / n : null);
