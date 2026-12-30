import { useMemo, useState } from "react";
import { GRUPO_CELL, analisarGrupos, grupoSaturado } from "./grupos.js";

const pct = x => `${(x * 100).toFixed(1).replace(".", ",")}%`;
const num = x => x.toFixed(1).replace(".", ",");
const cell = { padding: "4px 6px", borderTop: "1px solid #1d1d1d", fontSize: 11, textAlign: "left", whiteSpace: "nowrap" };

function Etiqueta({ g, onSelect, ativo }) {
  const c = GRUPO_CELL[g.id];
  const estilo = { background: c.bg, color: c.text, border: ativo ? "2px solid #FFD700" : `1px solid ${c.text}88`, borderRadius: 2, padding: "2px 7px", fontSize: 10, fontWeight: "bold", fontFamily: "Arial, sans-serif" };
  if (!onSelect) return <span style={estilo} title={g.nome}>{g.id}</span>;
  return <button type="button" onClick={() => onSelect("grupo", g.id)} title={`${g.nome}: clique para filtrar`} style={{ ...estilo, cursor: "pointer" }}>{g.id}</button>;
}

// Análise dos 8 grupos (cor + par/ímpar + alto/baixo), do mais consolidado ao menos.
// Usado na tabela (sessão atual) e no Validador (todo o histórico).
export default function Grupos({ sessoes, filterSel, onSelect, sempreAberto = false }) {
  const [aberto, setAberto] = useState(sempreAberto);
  const lista = useMemo(() => analisarGrupos(sessoes), [sessoes]);
  if (!lista.length) return null;
  const total = sessoes.reduce((a, s) => a + s.length, 0);
  const saturado = grupoSaturado(sessoes[sessoes.length - 1]);
  const topo = lista[0];
  const ativo = id => [].concat(filterSel?.grupo || []).includes(id);

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #262626", borderRadius: 3, padding: "6px 8px", marginBottom: 4, fontFamily: "Arial, sans-serif", color: "#bbb", fontSize: 11, textAlign: "left" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {!sempreAberto && (
          <button type="button" onClick={() => setAberto(a => !a)} aria-expanded={aberto}
            style={{ background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: 2, padding: "2px 8px", fontSize: 10, fontWeight: "bold", cursor: "pointer" }}>
            {aberto ? "▾" : "▸"} GRUPOS
          </button>
        )}
        {topo.blocos > 0 ? <>
          <span>Mais consolidado:</span>
          <Etiqueta g={topo} onSelect={onSelect} ativo={ativo(topo.id)} />
          <b style={{ color: "#ddd" }}>{topo.nums.join(" ")}</b>
          <span>{pct(topo.taxa)} (normal {pct(topo.acaso)}) · a cada {num(topo.cada ?? 0)} giros · {topo.semVir === 0 ? "saiu agora" : `há ${topo.semVir} sem vir`}</span>
        </> : <span>Com {total} número(s) ainda não dá para dizer qual está consolidado (precisa de 50).</span>}
        {saturado && <span style={{ color: "#fdba74", fontWeight: "bold" }}>🔥 {saturado.id} saturado: {saturado.vezes} dos últimos 10</span>}
      </div>

      {aberto && (
        <div style={{ overflowX: "auto", marginTop: 6 }}>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead><tr style={{ color: "#888" }}>
              <th style={cell}>Grupo</th><th style={cell}>Números</th><th style={cell}>Saiu</th>
              <th style={cell} title="Em quantos blocos de 50 giros o grupo saiu mais que o normal">Blocos acima</th>
              <th style={cell}>Vem a cada</th><th style={cell}>Sem vir</th>
              <th style={cell} title="Distância que mais se repetiu acima do que o acaso daria">Ritmo</th>
            </tr></thead>
            <tbody>{lista.map(g => (
              <tr key={g.id}>
                <td style={cell}><Etiqueta g={g} onSelect={onSelect} ativo={ativo(g.id)} /></td>
                <td style={cell}>{g.nums.join(" ")}</td>
                <td style={cell}><span style={{ color: g.razao > 1 ? "#86efac" : "#fca5a5" }}>{g.vezes}× · {pct(g.taxa)}</span> <span style={{ color: "#777" }}>normal {pct(g.acaso)}</span></td>
                <td style={cell}>{g.blocos ? `${g.blocosAcima} de ${g.blocos}` : "—"}</td>
                <td style={cell}>{g.cada ? num(g.cada) : "—"} <span style={{ color: "#777" }}>normal {num(g.cadaNormal)}</span></td>
                <td style={cell}>{g.semVir}</td>
                <td style={cell}>{g.ritmo ? <>a cada <b style={{ color: "#fde68a" }}>{g.ritmo.cada}</b>: {g.ritmo.vezes}× <span style={{ color: "#777" }}>(acaso {num(g.ritmo.esperado)})</span></> : "—"}</td>
              </tr>
            ))}</tbody>
          </table>
          <div style={{ fontSize: 10, color: "#777", marginTop: 6 }}>
            Isto descreve o que já saiu. Se algum grupo serve para entrar, quem responde é o VALIDADOR.
          </div>
        </div>
      )}
    </div>
  );
}
