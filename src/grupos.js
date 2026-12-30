// Grupos: cor + par/ímpar + alto/baixo. São 8 grupos de 4 ou 5 números; o zero
// fica de fora. Ex.: pretos ímpares baixos = 11, 13, 15, 17.
const RED = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

export function grupoDe(n) {
  if (n === 0) return "—";
  return `${RED.has(n) ? "VRM" : "PRT"}.${n % 2 ? "Í" : "P"}.${n <= 18 ? "B" : "A"}`;
}

const NOMES = {
  "PRT.Í.B": "Pretos ímpares baixos", "PRT.P.B": "Pretos pares baixos",
  "PRT.Í.A": "Pretos ímpares altos", "PRT.P.A": "Pretos pares altos",
  "VRM.Í.B": "Vermelhos ímpares baixos", "VRM.P.B": "Vermelhos pares baixos",
  "VRM.Í.A": "Vermelhos ímpares altos", "VRM.P.A": "Vermelhos pares altos",
};
export const GRUPOS = Object.keys(NOMES).map(id => ({
  id, nome: NOMES[id], nums: Array.from({ length: 36 }, (_, i) => i + 1).filter(n => grupoDe(n) === id),
}));

export const GRUPO_CELL = {
  "PRT.Í.B": { bg: "#1f2937", text: "#7dd3fc" }, "PRT.P.B": { bg: "#27272a", text: "#a5b4fc" },
  "PRT.Í.A": { bg: "#1c1917", text: "#fdba74" }, "PRT.P.A": { bg: "#262626", text: "#86efac" },
  "VRM.Í.B": { bg: "#881337", text: "#bae6fd" }, "VRM.P.B": { bg: "#9f1239", text: "#e0e7ff" },
  "VRM.Í.A": { bg: "#7f1d1d", text: "#fed7aa" }, "VRM.P.A": { bg: "#991b1b", text: "#bbf7d0" },
  "—": { bg: "#111", text: "#444" },
};

// Um grupo sai em média 1 vez a cada 10 giros, então os limites das outras
// colunas (70% ou 80%) nunca seriam atingidos: aqui eles são proporcionais.
export const SATURADO_MIN = 4; // dos últimos 10
export const DOMINANTE_MIN = 3; // dos últimos 6

// Grupo que mais saiu na janela, se atingiu o mínimo (empate: o mais recente).
function maisFrequente(nums, janela, minimo) {
  const ult = nums.slice(-janela).map(grupoDe);
  const vezes = id => ult.filter(g => g === id).length;
  const id = GRUPOS.map(g => g.id).sort((a, b) => vezes(b) - vezes(a) || ult.lastIndexOf(b) - ult.lastIndexOf(a))[0];
  return vezes(id) >= minimo ? { id, vezes: vezes(id), de: ult.length } : null;
}
export const grupoSaturado = nums => (nums.length < 10 ? null : maisFrequente(nums, 10, SATURADO_MIN));
export const grupoDominante = nums => (nums.length < 6 ? null : maisFrequente(nums, 6, DOMINANTE_MIN));

// Há quantos giros o mesmo grupo tinha saído antes, para cada giro da sessão.
export function distancias(nums) {
  const ultima = {};
  return nums.map((n, i) => {
    const g = grupoDe(n);
    if (g === "—") return null;
    const d = g in ultima ? i - ultima[g] : null;
    ultima[g] = i;
    return d;
  });
}

const BLOCO = 50;
const RITMO_MAX = 15, RITMO_VEZES = 5, RITMO_RAZAO = 1.5;

// Distância que mais se repete acima do que o acaso daria ("vem a cada 5").
function ritmoDe(dists, p) {
  let melhor = null;
  for (let d = 1; d <= RITMO_MAX; d++) {
    const vezes = dists.filter(x => x === d).length;
    const esperado = dists.length * p * (1 - p) ** (d - 1);
    if (vezes >= RITMO_VEZES && vezes / esperado >= RITMO_RAZAO && (!melhor || vezes / esperado > melhor.razao))
      melhor = { cada: d, vezes, esperado, razao: vezes / esperado };
  }
  return melhor;
}

// Resumo dos 8 grupos nas sessões dadas (do mais antigo ao mais novo), do mais
// consolidado ao menos: primeiro quem ficou acima do normal em mais blocos de
// 50 giros, depois quem saiu mais em relação ao esperado.
export function analisarGrupos(sessoes) {
  const seqs = sessoes.filter(s => s.length);
  const total = seqs.reduce((a, s) => a + s.length, 0);
  if (!total) return [];
  const blocos = [];
  for (const s of seqs) for (let i = 0; i + BLOCO <= s.length; i += BLOCO) blocos.push(s.slice(i, i + BLOCO).map(grupoDe));
  const dist = seqs.map(distancias);
  const atual = seqs[seqs.length - 1];

  return GRUPOS.map(({ id, nome, nums }) => {
    const p = nums.length / 37;
    const vezes = seqs.reduce((a, s) => a + s.filter(n => grupoDe(n) === id).length, 0);
    const dists = seqs.flatMap((s, k) => dist[k].filter((d, i) => d !== null && grupoDe(s[i]) === id));
    const acima = blocos.filter(b => b.filter(g => g === id).length > BLOCO * p).length;
    const ultima = atual.map(grupoDe).lastIndexOf(id);
    return {
      id, nome, nums, vezes, taxa: vezes / total, acaso: p, razao: vezes / total / p,
      z: (vezes - total * p) / Math.sqrt(total * p * (1 - p)),
      blocosAcima: acima, blocos: blocos.length,
      cada: dists.length ? dists.reduce((a, b) => a + b, 0) / dists.length : null, cadaNormal: 1 / p,
      semVir: ultima < 0 ? atual.length : atual.length - 1 - ultima,
      ritmo: ritmoDe(dists, p),
    };
  }).sort((a, b) => b.blocosAcima - a.blocosAcima || b.razao - a.razao);
}

// Apostas dos grupos para o próximo giro da sessão, só com o que já saiu nela.
export const ESTRATEGIAS_GRUPO = {
  consolidado: "Grupo mais consolidado da sessão",
  saturado: `Grupo saturado (${SATURADO_MIN}+ dos últimos 10)`,
  ritmo: "Grupo no ritmo (distância que mais se repete)",
};
const MIN_SESSAO = 50;
export function apostasDeGrupo(nums) {
  const out = {};
  const numsDe = id => GRUPOS.find(g => g.id === id).nums;
  const sat = grupoSaturado(nums);
  if (sat) out.saturado = { ids: [sat.id], nums: numsDe(sat.id), detalhe: `${sat.id} saiu ${sat.vezes} vezes nos últimos 10` };
  if (nums.length < MIN_SESSAO) return out;
  const lista = analisarGrupos([nums]);
  const top = lista[0];
  if (top.razao > 1) out.consolidado = { ids: [top.id], nums: top.nums, detalhe: `${top.id} saiu ${top.vezes} vezes na sessão, ${top.razao.toFixed(1).replace(".", ",")}x o normal` };
  // no próximo giro a distância será semVir + 1
  const noRitmo = lista.filter(g => g.ritmo && g.ritmo.cada === g.semVir + 1).sort((a, b) => b.ritmo.razao - a.ritmo.razao)[0];
  if (noRitmo) out.ritmo = { ids: [noRitmo.id], nums: noRitmo.nums, detalhe: `${noRitmo.id} costuma voltar a cada ${noRitmo.ritmo.cada} giros (${noRitmo.ritmo.vezes} vezes) e o próximo giro completa ${noRitmo.ritmo.cada}` };
  return out;
}
