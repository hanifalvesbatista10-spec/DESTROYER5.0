// Coluna GRUPO = Cor + Par/Ímpar + Alto/Baixo (lógica em src/grupos.js).
// Roda depois de todos os outros patches, porque usa trechos criados por eles.
// Se um trecho não for encontrado, para com erro em vez de falhar em silêncio.
export default function grupoColumnPatch() {
  return {
    name: 'destroyer-grupo-column-patch',
    enforce: 'pre',
    transform(code, id) {
      const normalized = id.replace(/\\/g, '/');
      if (!normalized.endsWith('/src/App.jsx')) return null;
      let src = code;

      const troca = (de, para, vezes = 1) => {
        const partes = src.split(de);
        if (partes.length - 1 !== vezes)
          throw new Error(`vite-grupo-column: esperava ${vezes} vez(es) e achei ${partes.length - 1}: ${de.slice(0, 90)}`);
        src = partes.join(para);
      };
      const depois = (de, extra) => troca(de, de + extra);

      depois('import { maisFamiliares } from "./validador/familiaridade.js";',
        '\nimport { GRUPOS, GRUPO_CELL, distancias, grupoDe, grupoDominante, grupoSaturado } from "./grupos.js";\nimport Grupos from "./Grupos.jsx";\nconst GRUPO_IDS = GRUPOS.map(g => g.id);');

      // Dados, célula e definição da coluna.
      troca('opo:getOpo(n), pca:getPCA(n) };', 'opo:getOpo(n), pca:getPCA(n), grupo:grupoDe(n) };');
      depois('  if (key==="pca")       return e.pca || getPCA(e.num);', '\n  if (key==="grupo")     return e.grupo;');
      depois('  if (key==="pca")    return PCA_CELL[e.pca || getPCA(e.num)] || PCA_CELL["—"];', '\n  if (key==="grupo")  return GRUPO_CELL[e.grupo] || GRUPO_CELL["—"];');
      depois('  { key:"pca",       label:"P/C/A",toggleable:true,  mode:"always"   },', '\n  { key:"grupo",     label:"GRUPO",toggleable:true,  mode:"always"   },');
      troca('["lado","cor","altobaixo","paridade","parte","cavalo","regiao","pca"].includes(col.key) ? 42 :',
        '["lado","cor","altobaixo","paridade","parte","cavalo","regiao","pca"].includes(col.key) ? 42 : col.key==="grupo" ? 72 :');

      // A célula mostra há quantos giros o mesmo grupo tinha saído antes.
      depois('  const colDominance = useMemo(() => {\n    if (entries.length < 3) return {};\n    const last5 = entries.slice(-6);\n    const result = {};',
        '\n    const grupoDom = grupoDominante(entries.map(e=>e.num));\n    if (grupoDom) result.grupo = { val:grupoDom.id, pct:Math.round(grupoDom.vezes/grupoDom.de*100) };');
      troca('  const colDominance = useMemo(() => {',
        '  const distanciaDoGrupo = useMemo(() => distancias(entries.map(e=>e.num)), [entries]);\n\n  const colDominance = useMemo(() => {');
      troca('                      {CELL_VAL(e,ckey)}\n                    </td>',
        '                      {CELL_VAL(e,ckey)}\n                      {ckey==="grupo" && distanciaDoGrupo[e.id-1]!=null && <span title={`O mesmo grupo tinha saído ${distanciaDoGrupo[e.id-1]} giro(s) antes`} style={{fontSize:8,opacity:0.75,marginLeft:4}}>{distanciaDoGrupo[e.id-1]}</span>}\n                    </td>');

      // As linhas seguem a mesma ordem do cabeçalho; antes usavam outra, e os títulos
      // de COR, A/B, P/I e P/C/A ficavam em cima da coluna errada.
      troca('(focusRuas ? visibleCols : cols).map((col,ci) => {', '(focusRuas ? visibleCols : orderedCols).map((col,ci) => {');

      // Barra de dominância: cartão clicável com limite proporcional. Não entra no
      // cruzamento dos números: com 80% ele já estaria contido em Cor, P/I e A/B.
      troca('Object.entries(colDominance).filter(([k])=>!excludedDom.has(k)).forEach(([k,v]) => { allDomVals[k] = v.val; });',
        'Object.entries(colDominance).filter(([k])=>k!=="grupo"&&!excludedDom.has(k)).forEach(([k,v]) => { allDomVals[k] = v.val; });');
      troca('"opo","grupoDezena","gp","pca"].includes(col.key)', '"opo","grupoDezena","gp","pca","grupo"].includes(col.key)');
      troca('                      color: col.key==="cor"?(dom.val==="Vermelho"?"#ff6666"', '                      color: col.key==="grupo"?GRUPO_CELL[dom.val].text:col.key==="cor"?(dom.val==="Vermelho"?"#ff6666"');
      troca('                      background: col.key==="cor"?(dom.val==="Vermelho"?"#CC0000"', '                      background: col.key==="grupo"?GRUPO_CELL[dom.val].bg:col.key==="cor"?(dom.val==="Vermelho"?"#CC0000"');

      // Probabilidade (5 puxados), pulso da coluna e regras de sequência.
      depois('    {label:"Dúzia",  key:"duzia",  vals:["D1","D2","D3"], pal:DUZIA_CELL},', '\n    {label:"Grupo",  key:"grupo",  vals:GRUPO_IDS, pal:GRUPO_CELL},');
      depois('    check("parte",["P1","P2"]); check("regiao",["Tier","Orphelins","Voisins"]);', ' check("grupo",GRUPO_IDS);');
      depois('  {k:"pca",     fn:e=>e.pca,     label:"P/C/A",pal:PCA_CELL},', '\n  {k:"grupo",   fn:e=>e.grupo,   label:"GRP", pal:GRUPO_CELL},');

      // Filtros: botões, clique na célula e números do resultado.
      depois('            { label:"P/C/A",  key:"pca",     vals:["P1.P.B","P1.V.B","P2.P.A","P2.V.A"], pal:PCA_CELL },',
        '\n            { label:"GRUPO",  key:"grupo",   vals:GRUPO_IDS, pal:GRUPO_CELL },');
      troca('"gp","fra","terminal","pca"];', '"gp","fra","terminal","pca","grupo"];');
      troca('            ruaPar:n=>getRuaParidade(n),\n          };', '            ruaPar:n=>getRuaParidade(n), grupo:n=>grupoDe(n),\n          };');
      depois('                    if (ckey === "pca" && (e.pca || getPCA(e.num)) !== "—") return {key:"pca", val:e.pca || getPCA(e.num)};',
        '\n                    if (ckey === "grupo" && e.grupo !== "—") return {key:"grupo", val:e.grupo};');

      // Foco repetição e foco saturação, com limites proporcionais ao tamanho do grupo.
      depois('      { keys:["ruaPar"], get:e=>getRuaParidade(e.num), kind:"binary" },', '\n      { keys:["grupo"], get:e=>e.grupo, kind:"grupo" },');
      troca('      if (group.kind === "binary") {', '      if (group.kind === "grupo") {\n        pass = !!grupoSaturado(recent.map(e=>e.num));\n      } else if (group.kind === "binary") {');
      troca('    top.forEach(item => item.keys.forEach(k=>keys.add(k)));\n\n    return { keys, top, waiting:false };',
        '    top.forEach(item => item.keys.forEach(k=>keys.add(k)));\n    // O grupo entra além do TOP 3, sem tirar o lugar de ninguém.\n    const grupo = grupoSaturado(recent.map(e=>e.num));\n    if (grupo) keys.add("grupo");\n\n    return { keys, top, grupo, waiting:false };');
      troca('                  : (saturationFocusAnalysis.top.length', '                  : (saturationFocusAnalysis.grupo ? `GRUPO ${saturationFocusAnalysis.grupo.id} ${saturationFocusAnalysis.grupo.vezes} dos últimos 10 · ` : "") + (saturationFocusAnalysis.top.length');
      troca('" · "+saturationFocusAnalysis.top.length+"/3"', '" · "+saturationFocusAnalysis.top.length+"/3"+(saturationFocusAnalysis.grupo?" + GRUPO":"")');

      // Análise direcionada.
      troca('const DIRECTED_FILTERS = [\n', 'GRUPOS.forEach(g => { FILTER_STYLE["g_"+g.id] = {...GRUPO_CELL[g.id], border:GRUPO_CELL[g.id].text}; });\nconst DIRECTED_FILTERS = [\n  { group:"GRUPO", items:GRUPOS.map(g=>({id:"g_"+g.id,label:g.id,match:n=>grupoDe(n)===g.id})) },\n');

      // Painel de análise, logo acima do filtro manual.
      troca('        {/* Filtro manual de características */}\n',
        '        <Grupos sessoes={[entries.map(e=>e.num)]} filterSel={filterSel} onSelect={selectProbabilityFilter}/>\n\n        {/* Filtro manual de características */}\n');

      return { code: src, map: null };
    },
  };
}
