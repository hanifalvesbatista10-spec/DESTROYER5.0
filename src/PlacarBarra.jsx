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
const cel = { padding: "3px 12px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minWidth: 104 };
const rot = { fontSize: 7, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" };
const nota = { fontSize: 9, color: "#94a3b8", whiteSpace: "nowrap" };

// Duas células ao lado da barra: quantas vezes os números indicados vieram e
// quanto isso daria entrando em todas as indicações da sessão.
export default function PlacarBarra({ placar, agora }) {
  const [ficha, setFicha] = useState(fichaSalva);
  const mudar = v => {
    const f = Number(v);
    setFicha(v);
    if (f > 0) try { localStorage.setItem(CHAVE, String(f)); } catch { /* segue sem salvar */ }
  };
  const valor = Number(ficha) > 0 ? Number(ficha) : FICHA_PADRAO;
  const { entradas, acertos, saldo, fichas, pior, esperado, ultima } = placar;
  const rr = riscoRetorno(agora.length);
  const cor = saldo > 0 ? "#22c55e" : saldo < 0 ? "#f87171" : "#e2e8f0";

  return (
    <div data-placar style={{ marginLeft: "auto", display: "flex", border: "2px solid #f59e0b", borderRadius: 4, background: "#0b0b0b", fontFamily: "Arial, sans-serif", color: "#e2e8f0", lineHeight: 1.25, letterSpacing: 0 }}>
      <div style={cel} title={entradas ? `Os números indicados vieram ${acertos} vezes em ${entradas} indicações. Pelo acaso, com a mesma quantidade de fichas, viriam cerca de ${esperado.toFixed(1).replace(".", ",")}.` : "Ainda não houve indicação nesta sessão"}>
        <span style={rot}>Vieram{ultima && <span style={{ color: ultima.acertou ? "#22c55e" : "#f87171" }}> · último {ultima.acertou ? "✓" : "✗"} {ultima.numero}</span>}</span>
        <span style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>{acertos}</span>
        <span style={nota}>de {entradas}{entradas ? ` · ${pct(acertos / entradas)}` : ""}</span>
      </div>
      <div style={{ ...cel, borderLeft: "2px solid #f59e0b" }} title={`Apostado: ${reais(fichas * valor)}. Pior queda a partir do ponto mais alto: ${reais(pior * valor)}.`}>
        <label style={{ ...rot, display: "flex", alignItems: "center", gap: 4, letterSpacing: 0 }}>
          Lucro na sessão · ficha R$
          <input type="number" min="0.1" step="0.5" value={ficha} onChange={e => mudar(e.target.value)} aria-label="Valor da ficha em reais"
            style={{ width: 40, background: "#151515", color: "#fff", border: "1px solid #444", borderRadius: 2, fontSize: 10, lineHeight: 1.1, padding: "0 3px" }} />
        </label>
        <span style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1, color: cor, whiteSpace: "nowrap" }}>{comSinal(saldo * valor)}</span>
        <span style={nota}>{rr !== null ? `agora: RR 1:${rr.toFixed(1).replace(".", ",")} · risca ${reais(agora.length * valor)} p/ ganhar ${reais((36 - agora.length) * valor)}` : "agora: sem entrada"}</span>
      </div>
    </div>
  );
}
