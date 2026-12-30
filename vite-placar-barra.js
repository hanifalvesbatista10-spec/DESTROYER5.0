// Placar ao lado da barra de dominância (src/PlacarBarra.jsx). Roda por último:
// tira o cálculo da dominância de dentro da tela para poder refazê-lo em cada giro
// da sessão. Para com erro se um trecho não for encontrado.
export default function placarBarraPatch() {
  return {
    name: 'destroyer-placar-barra-patch',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/src/App.jsx')) return null;
      let src = code;
      const troca = (de, para) => {
        const n = src.split(de).length - 1;
        if (n !== 1) throw new Error(`vite-placar-barra: esperava 1 vez e achei ${n}: ${de.slice(0, 90)}`);
        src = src.replace(de, () => para);
      };

      const ini = '  const colDominance = useMemo(() => {\n';
      const fim = '    return result;\n  }, [entries]);\n';
      const a = src.indexOf(ini), b = src.indexOf(fim, a);
      if (a < 0 || b < 0) throw new Error('vite-placar-barra: cálculo da dominância não encontrado');
      const corpo = src.slice(a + ini.length, b);
      src = src.slice(0, a) + `  const colDominance = useMemo(() => calcDominancia(entries), [entries]);
  // O que a barra mostrava depois de cada giro, com as características que estão ligadas agora.
  const indicadosPorGiro = useMemo(() => entries.map((_, i) =>
    numerosDaBarra(calcDominancia(entries.slice(Math.max(0, i - 5), i + 1)), excludedDom)), [entries, excludedDom]);
  // O número dourado de cada giro (mesma regra do aro) com 1 vizinho de cada lado.
  const douradosPorGiro = useMemo(() => douradosDaSessao(entries, indicadosPorGiro), [entries, indicadosPorGiro]);
  const placares = useMemo(() => {
    const nums = entries.map(e=>e.num);
    return [
      {titulo:"Barra", cor:"#f59e0b", placar:placarDaBarra(nums, indicadosPorGiro), agora:indicadosPorGiro.at(-1)},
      {titulo:"Dourado + 1 viz", cor:"#FFD700", placar:placarDaBarra(nums, douradosPorGiro), agora:douradosPorGiro.at(-1), listar:true},
    ];
  }, [entries, indicadosPorGiro, douradosPorGiro]);
  const placarJsx = entries.length > 0 && <PlacarBarra placares={placares}/>;
` + src.slice(b + fim.length);

      troca('import Grupos from "./Grupos.jsx";', 'import Grupos from "./Grupos.jsx";\nimport PlacarBarra from "./PlacarBarra.jsx";\nimport { comVizinhos, placarDaBarra } from "./placarBarra.js";');
      troca('export default function DestroyerRaceTable() {', `function calcDominancia(entries) {
${corpo}    return result;
}
// Características de cada número, lidas pela própria regra da dominância.
const DOM_DO_NUMERO = Array.from({length:37}, (_, n) => calcDominancia(Array(6).fill(buildEntry(n, n))));
// Números que a barra mostra: batem com todas as dominâncias ligadas, no máximo 12.
function numerosDaBarra(dom, desligadas) {
  const chaves = Object.keys(dom).filter(k => k !== "grupo" && !desligadas.has(k));
  if (!chaves.length) return [];
  const nums = DOM_DO_NUMERO.flatMap((d, n) => chaves.every(k => d[k]?.val === dom[k].val) ? [n] : []);
  return nums.length <= 12 ? nums : [];
}
function douradosDaSessao(entries, indicados) {
  return entries.map((e, i) => indicados[i].length
    ? comVizinhos(maisFamiliares(indicados[i], getHistorico(entries, i, e.num).map(h => h.num)).nums) : []);
}

export default function DestroyerRaceTable() {`);

      // Dentro da barra, à direita dos números; sem dominância, numa linha própria.
      troca('        {/* Barra de toggle */}\n', '        {Object.keys(colDominance).length === 0 && placarJsx && <div style={{display:"flex",padding:"3px 0"}}>{placarJsx}</div>}\n\n        {/* Barra de toggle */}\n');
      const setas = src.indexOf('{matchNums.length > 0 && matchNums.length <= 12 && (');
      const fecha = '              )}\n            </div>\n          );\n        })()}';
      const f = src.indexOf(fecha, setas);
      if (setas < 0 || f < 0) throw new Error('vite-placar-barra: fim da barra não encontrado');
      src = src.slice(0, f) + '              )}\n              {placarJsx}\n            </div>\n          );\n        })()}' + src.slice(f + fecha.length);

      return { code: src, map: null };
    },
  };
}
