import { useState } from "react";
import { riscoRetorno } from "./placarBarra.js";

const CHAVE = "destroyer.ficha.v1";
const FICHA_PADRAO = 2;
function fichaSalva() {
  try { const f = Number(localStorage.getItem(CHAVE)); if (f > 0) return f; } catch { /* usa a padrão */ }
  return FICHA_PADRAO;
}
const reais = v => `${v < 0 ? "−" : ""}R$ ${Math.abs(v).toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const comSinal = v => (v > 0 ? "+" : "") + reais(v);
const pct = x => `${(x * 100).toFixed(1).replace(".", ",")}%`;
const cel = { padding: "8px 16px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, minWidth: 150 };
const rot = { fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" };
const nota = { fontSize: 13, color: "#94a3b8", whiteSpace: "nowrap" };

// Placares ao lado da barra: quantas vezes os números vieram e quanto isso daria
// entrando em todas as indicações da sessão. A ficha é a mesma em todos.
export default function PlacarBarra({ placares }) {
  const [ficha, setFicha] = useState(fichaSalva);
  const mudar = v => {
    const f = Number(v);
    setFicha(v);
    if (f > 0) try { localStorage.setItem(CHAVE, String(f)); } catch { /* segue sem salvar */ }
  };
  const valor = Number(ficha) > 0 ? Number(ficha) : FICHA_PADRAO;
  return (
    <div style={{ marginLeft: "auto", display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
      {placares.map(p => <Placar key={p.titulo} {...p} valor={valor} ficha={ficha} mudar={mudar} />)}
    </div>
  );
}

function Placar({ titulo, cor, placar, agora, listar, valor, ficha, mudar }) {
  const { entradas, acertos, saldo, fichas, pior, esperado, ultima } = placar;
  const rr = riscoRetorno(agora.length);
  const corSaldo = saldo > 0 ? "#22c55e" : saldo < 0 ? "#f87171" : "#e2e8f0";
  return (
    <div data-placar={titulo} style={{ display: "flex", border: `3px solid ${cor}`, borderRadius: 4, background: "#0b0b0b", fontFamily: "Arial, sans-serif", color: "#e2e8f0", lineHeight: 1.25, letterSpacing: 0 }}>
      <div style={cel} title={entradas ? `Os números vieram ${acertos} vezes em ${entradas} indicações. Pelo acaso, com a mesma quantidade de fichas, viriam cerca de ${esperado.toFixed(1).replace(".", ",")}.` : "Ainda não houve indicação nesta sessão"}>
        <span style={rot}><b style={{ color: cor }}>{titulo}</b> · vieram{ultima && <span style={{ color: ultima.acertou ? "#22c55e" : "#f87171" }}> · último {ultima.acertou ? "✓" : "✗"} {ultima.numero}</span>}</span>
        <span style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.1 }}>{acertos}</span>
        <span style={nota}>de {entradas}{entradas ? ` · ${pct(acertos / entradas)}` : ""}</span>
      </div>
      <div style={{ ...cel, borderLeft: `2px solid ${cor}` }} title={`Apostado: ${reais(fichas * valor)}. Pior queda a partir do ponto mais alto: ${reais(pior * valor)}.`}>
        <label style={{ ...rot, display: "flex", alignItems: "center", gap: 4, letterSpacing: 0 }}>
          Lucro na sessão · ficha R$
          <input type="number" min="0.1" step="0.5" value={ficha} onChange={e => mudar(e.target.value)} aria-label={`Valor da ficha em reais (${titulo})`}
            style={{ width: 54, background: "#151515", color: "#fff", border: "1px solid #444", borderRadius: 2, fontSize: 13, lineHeight: 1.2, padding: "1px 4px" }} />
        </label>
        <span style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.1, color: corSaldo, whiteSpace: "nowrap" }}>{comSinal(saldo * valor)}</span>
        <span style={nota}>{rr !== null ? <>agora: {listar && <b style={{ color: "#fff" }}>{agora.join(" ")} · </b>}RR 1:{rr.toFixed(1).replace(".", ",")} · risca {reais(agora.length * valor)} p/ ganhar {reais((36 - agora.length) * valor)}</> : "agora: sem entrada"}</span>
      </div>
    </div>
  );
}
