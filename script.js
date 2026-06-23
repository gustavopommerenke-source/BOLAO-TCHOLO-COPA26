// =============================================
//  BOLÃO COPA 2026 – script.js
// =============================================

const FLAGS = {
  "Brasil":        "🇧🇷", "França":        "🇫🇷", "Alemanha":      "🇩🇪",
  "Argentina":     "🇦🇷", "Portugal":      "🇵🇹", "Espanha":       "🇪🇸",
  "Inglaterra":    "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "Holanda":       "🇳🇱", "Bélgica":       "🇧🇪",
  "Marrocos":      "🇲🇦", "Croácia":       "🇭🇷", "Japão":         "🇯🇵",
  "Coreia":        "🇰🇷", "México":        "🇲🇽", "Canadá":        "🇨🇦",
  "EUA":           "🇺🇸", "Suíça":         "🇨🇭", "Austrália":     "🇦🇺",
  "Equador":       "🇪🇨", "Senegal":       "🇸🇳", "Uruguai":       "🇺🇾",
  "Turquia":       "🇹🇷", "Noruega":       "🇳🇴", "Suécia":        "🇸🇪",
  "Escócia":       "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "Irlanda":       "🇮🇪", "Gana":          "🇬🇭",
  "Costa do Marfim":"🇨🇮","Egito":         "🇪🇬", "Irã":           "🇮🇷",
  "Arábia":        "🇸🇦", "Paraguai":      "🇵🇾", "Iraque":        "🇮🇶",
  "Colômbia":      "🇨🇴", "Tchéquia":      "🇨🇿", "Angola":        "🇦🇴",
  "Bósnia":        "🇧🇦", "África do Sul": "🇿🇦", "Argélia":       "🇩🇿",
  "Tunísia":       "🇹🇳", "Catar":         "🇶🇦", "Nova Zelândia": "🇳🇿",
  "RDC":           "🇨🇩", "Cabo Verde":    "🇨🇻", "Áustria":       "🇦🇹",
  "Bulgária":      "🇧🇬", "Dinamarca":     "🇩🇰", "Polônia":       "🇵🇱"
};

function flag(name) { return FLAGS[name] || "🏳️"; }

// ---- STORAGE (localStorage as JSON "DB") ----
const STORAGE_KEY = "bolao2026_resultados";

function loadResultados() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}

function saveResultados(obj) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
}

// ---- LOAD DATA ----
let DADOS = null;
let RESULTADOS = null;

async function init() {
  try {
    const res = await fetch("dados.json");
    DADOS = await res.json();
  } catch (e) {
    document.body.innerHTML = "<p style='padding:40px;color:red'>Erro ao carregar dados.json. Verifique se o arquivo está na mesma pasta.</p>";
    return;
  }

  // Merge stored results over defaults
  const stored = loadResultados();
  RESULTADOS = stored || JSON.parse(JSON.stringify(DADOS.resultados_reais));

  setupNav();
  renderRanking();
  renderParticipanteCards();
  renderEstatisticas();
  renderAdmin();
}

// ---- NAV ----
function setupNav() {
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      btn.classList.add("active");
      const view = document.getElementById("view-" + btn.dataset.view);
      if (view) view.classList.add("active");
      // Close bracket detail when switching tabs
      const detail = document.getElementById("bracket-detail");
      if (detail) detail.classList.add("hidden");
      document.querySelectorAll(".p-card").forEach(c => c.classList.remove("selected"));
    });
  });
}

// ---- SCORING ENGINE ----
function calcScore(participante) {
  const ch = participante.chaveamento;
  const r = RESULTADOS;
  let pts = 0;
  let breakdown = { oitavas: 0, quartas: 0, semi: 0, final: 0, campeao: 0 };

  // Oitavas (1pt each)
  if (r.oitavas && r.oitavas.length) {
    ch.oitavas.forEach(m => {
      const real = r.oitavas.find(x => x.jogo === m.jogo);
      if (real && real.vencedor && real.vencedor === m.vencedor) {
        pts += DADOS.pontuacao.oitavas;
        breakdown.oitavas += DADOS.pontuacao.oitavas;
      }
    });
  }

  // Quartas (2pts each)
  if (r.quartas && r.quartas.length) {
    ch.quartas.forEach(m => {
      const real = r.quartas.find(x => x.jogo === m.jogo);
      if (real && real.vencedor && real.vencedor === m.vencedor) {
        pts += DADOS.pontuacao.quartas;
        breakdown.quartas += DADOS.pontuacao.quartas;
      }
    });
  }

  // Semi (4pts each)
  if (r.semi && r.semi.length) {
    ch.semi.forEach(m => {
      const real = r.semi.find(x => x.jogo === m.jogo);
      if (real && real.vencedor && real.vencedor === m.vencedor) {
        pts += DADOS.pontuacao.semi;
        breakdown.semi += DADOS.pontuacao.semi;
      }
    });
  }

  // Final (vencedor e perdedor = finalistas)
  if (r.final && r.final.length) {
    ch.final.forEach(m => {
      const real = r.final.find(x => x.jogo === m.jogo);
      if (real && real.vencedor && real.vencedor === m.vencedor) {
        pts += DADOS.pontuacao.final;
        breakdown.final += DADOS.pontuacao.final;
      }
    });
  }

  // Campeão (10pts)
  if (r.campeao && r.campeao === participante.campeao) {
    pts += DADOS.pontuacao.campeao;
    breakdown.campeao = DADOS.pontuacao.campeao;
  }

  return { total: pts, breakdown };
}

function getMatchStatus(predicted, realList, jogo) {
  if (!realList || !realList.length) return "pending";
  const real = realList.find(x => x.jogo === jogo);
  if (!real || !real.vencedor) return "pending";
  return real.vencedor === predicted ? "correct" : "wrong";
}

// ---- RANKING ----
function renderRanking() {
  const participantes = DADOS.participantes.map(p => ({
    ...p,
    score: calcScore(p)
  })).sort((a, b) => b.score.total - a.score.total);

  const maxPts = participantes[0]?.score.total || 1;
  const hasAnyResult = RESULTADOS.oitavas.length > 0 || RESULTADOS.campeao;

  document.getElementById("status-text").textContent = hasAnyResult
    ? `${participantes.length} participantes · Pontuação em tempo real`
    : "Aguardando resultados reais — insira em «Resultados»";

  const html = `
    <table class="ranking-table">
      <thead>
        <tr>
          <th style="width:50px" class="text-center">#</th>
          <th>Participante</th>
          <th class="text-center">Pontos</th>
          <th class="text-center hide-mobile">Oitavas</th>
          <th class="text-center hide-mobile">Quartas</th>
          <th class="text-center hide-mobile">Semi</th>
          <th class="text-center hide-mobile">Final</th>
          <th class="text-center hide-mobile">Campeão</th>
          <th class="hide-mobile"></th>
        </tr>
      </thead>
      <tbody>
        ${participantes.map((p, i) => {
          const bd = p.score.breakdown;
          const posClass = i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : "";
          const posEmoji = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "";
          const barW = maxPts > 0 ? Math.round((p.score.total / maxPts) * 100) : 0;
          return `
            <tr class="rank-row" data-id="${p.id}" onclick="openBracket('${p.id}')">
              <td><div class="rank-pos ${posClass}">${posEmoji || (i+1)}</div></td>
              <td>
                <div class="rank-name">${flag(p.campeao)} ${p.nome}</div>
                <div class="rank-campeao">Campeão: ${p.campeao}</div>
              </td>
              <td><div class="pts-cell pts-total">${p.score.total}</div></td>
              <td class="pts-cell hide-mobile">${bd.oitavas}</td>
              <td class="pts-cell hide-mobile">${bd.quartas}</td>
              <td class="pts-cell hide-mobile">${bd.semi}</td>
              <td class="pts-cell hide-mobile">${bd.final}</td>
              <td class="pts-cell hide-mobile">${bd.campeao}</td>
              <td class="bar-cell hide-mobile">
                <div class="pts-bar-bg"><div class="pts-bar-fill" style="width:${barW}%"></div></div>
              </td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>`;

  document.getElementById("ranking-table-wrapper").innerHTML = html;
}

// ---- PARTICIPANT CARDS ----
function renderParticipanteCards() {
  const wrapper = document.getElementById("participant-cards");
  wrapper.innerHTML = DADOS.participantes.map(p => {
    const sc = calcScore(p);
    return `
      <div class="p-card" data-id="${p.id}" onclick="openBracket('${p.id}')">
        <div class="p-card-name">${p.nome}</div>
        <div class="p-card-champ">${flag(p.campeao)} ${p.campeao} campeão</div>
        <div class="p-card-pts">${sc.total} <span>pts</span></div>
      </div>`;
  }).join("");
}

// ---- OPEN BRACKET ----
function openBracket(id) {
  const p = DADOS.participantes.find(x => x.id === id);
  if (!p) return;
  const sc = calcScore(p);
  const detail = document.getElementById("bracket-detail");
  detail.classList.remove("hidden");

  // Switch to participantes view
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelector('[data-view="participantes"]').classList.add("active");
  document.getElementById("view-participantes").classList.add("active");
  document.querySelectorAll(".p-card").forEach(c => {
    c.classList.toggle("selected", c.dataset.id === id);
  });

  const phaseNames = {
    oitavas: { label: "Oitavas de Final", pts: DADOS.pontuacao.oitavas, key: "oitavas" },
    quartas: { label: "Quartas de Final", pts: DADOS.pontuacao.quartas, key: "quartas" },
    semi:    { label: "Semifinais",        pts: DADOS.pontuacao.semi,    key: "semi" },
    final:   { label: "Semifinal do Chaveamento (Decisão de Vaga)",  pts: DADOS.pontuacao.final,   key: "final" }
  };

  const buildPhase = (key, label, ptsEach) => {
    const matches = p.chaveamento[key];
    const realList = RESULTADOS[key];
    return `
      <div class="phase-block">
        <div class="phase-title">
          ${label}
          <span class="phase-pts-badge">${ptsEach} PT${ptsEach > 1 ? "S" : ""} POR ACERTO</span>
        </div>
        <div class="matches-grid">
          ${matches.map(m => {
            const status = getMatchStatus(m.vencedor, realList, m.jogo);
            const tagLabel = status === "correct" ? "✓ ACERTO" : status === "wrong" ? "✗ ERRO" : "⏳ AGUARDANDO";
            const tagClass = status === "correct" ? "tag-correct" : status === "wrong" ? "tag-wrong" : "tag-pending";
            return `
              <div class="match-card ${status}">
                <div class="match-teams">
                  <span>${flag(m.time1)} ${m.time1}</span>
                  <span class="match-vs">VS</span>
                  <span>${flag(m.time2)} ${m.time2}</span>
                </div>
                <div class="match-winner">→ ${flag(m.vencedor)} ${m.vencedor}</div>
                <span class="match-result-tag ${tagClass}">${tagLabel}</span>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  };

  // Final / decisão
  const dec = p.chaveamento.decisao;
  const campStatus = RESULTADOS.campeao === dec.campeao ? "correct" : RESULTADOS.campeao ? "wrong" : "pending";
  const campTag = campStatus === "correct" ? "✓ CAMPEÃO CERTO!" : campStatus === "wrong" ? "✗ Não foi" : "⏳ Aguardando";
  const campTagClass = campStatus === "correct" ? "tag-correct" : campStatus === "wrong" ? "tag-wrong" : "tag-pending";

  const finalHtml = buildPhase("final", "Final do Chaveamento (Vaga na Grande Final)", DADOS.pontuacao.final);

  const decHtml = `
    <div class="phase-block">
      <div class="phase-title">🏆 Grande Final e Campeão</div>
      <div class="final-card">
        <div class="final-trophy">🏆</div>
        <div class="final-label">Grande Final</div>
        <div class="final-teams">
          <div class="final-team">${flag(dec.time1)} ${dec.time1}</div>
          <div class="final-vs">×</div>
          <div class="final-team">${flag(dec.time2)} ${dec.time2}</div>
        </div>
        <div class="final-label" style="margin-top:12px">Campeão apostado</div>
        <div class="final-team champion">${flag(dec.campeao)} ${dec.campeao}</div>
        <div class="final-result-tag"><span class="match-result-tag ${campTagClass}">${campTag}</span></div>
        <div style="margin-top:12px;opacity:0.7;font-size:0.8rem">Vice: ${flag(dec.vice)} ${dec.vice}</div>
      </div>
    </div>`;

  detail.innerHTML = `
    <div class="bracket-header">
      <div>
        <div class="bracket-title">${flag(p.campeao)} ${p.nome}</div>
        <div style="color:var(--gray-500);font-size:0.85rem;margin-top:4px">Campeão apostado: ${p.campeao}</div>
      </div>
      <div class="bracket-pts-badge">${sc.total} PTS</div>
      <button class="btn-close" onclick="closeBracket()">✕ Fechar</button>
    </div>
    <div class="bracket-phases">
      ${buildPhase("oitavas", "Oitavas de Final", DADOS.pontuacao.oitavas)}
      ${buildPhase("quartas", "Quartas de Final", DADOS.pontuacao.quartas)}
      ${buildPhase("semi", "Semifinais", DADOS.pontuacao.semi)}
      ${finalHtml}
      ${decHtml}
    </div>`;

  detail.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeBracket() {
  const detail = document.getElementById("bracket-detail");
  detail.classList.add("hidden");
  document.querySelectorAll(".p-card").forEach(c => c.classList.remove("selected"));
}

// ---- STATISTICS ----
function renderEstatisticas() {
  const pList = DADOS.participantes;
  const total = pList.length;

  // Champions count
  const champCount = {};
  pList.forEach(p => {
    champCount[p.campeao] = (champCount[p.campeao] || 0) + 1;
  });
  const champSorted = Object.entries(champCount).sort((a,b) => b[1]-a[1]);

  // Finalist/semifinalist counts
  const finalistCount = {};
  pList.forEach(p => {
    [p.campeao, p.vice].forEach(t => {
      finalistCount[t] = (finalistCount[t] || 0) + 1;
    });
  });
  const finSorted = Object.entries(finalistCount).sort((a,b) => b[1]-a[1]).slice(0,8);

  const semiCount = {};
  pList.forEach(p => {
    (p.semi || []).forEach(t => {
      semiCount[t] = (semiCount[t] || 0) + 1;
    });
  });
  const semiSorted = Object.entries(semiCount).sort((a,b) => b[1]-a[1]).slice(0,8);

  // Quartas
  const quartasCount = {};
  pList.forEach(p => {
    (p.quartas || []).forEach(t => {
      quartasCount[t] = (quartasCount[t] || 0) + 1;
    });
  });
  const quartasSorted = Object.entries(quartasCount).sort((a,b) => b[1]-a[1]).slice(0,8);

  function statRows(arr, max) {
    return arr.map(([country, count]) => `
      <div class="stat-item">
        <span class="stat-country">${flag(country)} ${country}</span>
        <div class="stat-bar-wrap">
          <div class="stat-bar-bg">
            <div class="stat-bar-fill" style="width:${Math.round(count/max*100)}%"></div>
          </div>
        </div>
        <span class="stat-count">${count}</span>
      </div>`).join("");
  }

  const maxChamp = champSorted[0]?.[1] || 1;
  const maxFin   = finSorted[0]?.[1] || 1;
  const maxSemi  = semiSorted[0]?.[1] || 1;
  const maxQuart = quartasSorted[0]?.[1] || 1;

  document.getElementById("stats-content").innerHTML = `
    <div class="stats-grid">
      <div class="stats-card">
        <div class="stats-card-title">🏆 Campeões Apostados</div>
        ${statRows(champSorted, maxChamp)}
      </div>
      <div class="stats-card">
        <div class="stats-card-title">🥈 Finalistas Apostados</div>
        ${statRows(finSorted, maxFin)}
      </div>
      <div class="stats-card">
        <div class="stats-card-title">⚽ Semifinalistas Apostados</div>
        ${statRows(semiSorted, maxSemi)}
      </div>
      <div class="stats-card">
        <div class="stats-card-title">🔵 Quartasfinalists Apostados</div>
        ${statRows(quartasSorted, maxQuart)}
      </div>
    </div>`;
}

// ---- ADMIN ----
function renderAdmin() {
  const r = RESULTADOS;
  const pList = DADOS.participantes;

  // Collect all unique matchups from all participants for reference
  function allWinners(phase) {
    const set = new Set();
    pList.forEach(p => {
      (p.chaveamento[phase] || []).forEach(m => set.add(m.vencedor));
    });
    return [...set].sort();
  }

  function phaseForm(phase, label, ptsEach, maxJogo) {
    const rows = [];
    for (let j = 1; j <= maxJogo; j++) {
      const cur = (r[phase] || []).find(x => x.jogo === j);
      const val = cur?.vencedor || "";
      // Collect what participants said for this jogo
      const options = new Set();
      pList.forEach(p => {
        const m = (p.chaveamento[phase] || []).find(x => x.jogo === j);
        if (m) { options.add(m.time1); options.add(m.time2); options.add(m.vencedor); }
      });
      // Show who the participants picked as winner
      const papsWinners = pList
        .map(p => (p.chaveamento[phase] || []).find(x => x.jogo === j))
        .filter(Boolean)
        .map(m => m.vencedor);
      const hint = [...new Set(papsWinners)].join(" / ");

      rows.push(`
        <div class="admin-field">
          <label class="admin-label">Jogo ${j} — vencedor <small style="font-weight:400;color:#aaa">(palpites: ${hint})</small></label>
          <input class="admin-input" id="admin-${phase}-${j}" type="text" placeholder="Digite o vencedor..." value="${val}" list="teams-list" />
        </div>`);
    }

    return `
      <div class="admin-phase">
        <div class="admin-phase-title">${label} <small style="font-size:0.75rem;color:var(--gray-500)">(${ptsEach} pts por acerto)</small></div>
        ${rows.join("")}
        <button class="btn-save" onclick="savePhase('${phase}', ${maxJogo})">Salvar ${label}</button>
      </div>`;
  }

  const champVal = r.campeao || "";
  const vice2Val = r.final_2o || "";

  document.getElementById("admin-content").innerHTML = `
    <datalist id="teams-list">
      ${Object.keys(FLAGS).map(t => `<option value="${t}">`).join("")}
    </datalist>
    <div class="admin-grid">
      ${phaseForm("oitavas", "Oitavas de Final", DADOS.pontuacao.oitavas, 16)}
      ${phaseForm("quartas", "Quartas de Final", DADOS.pontuacao.quartas, 8)}
      ${phaseForm("semi", "Semifinais", DADOS.pontuacao.semi, 4)}
      ${phaseForm("final", "Final do Chaveamento", DADOS.pontuacao.final, 2)}
      <div class="admin-phase">
        <div class="admin-phase-title">🏆 Grande Final</div>
        <div class="admin-field">
          <label class="admin-label">Campeão Real</label>
          <input class="admin-input" id="admin-campeao" type="text" placeholder="País campeão..." value="${champVal}" list="teams-list" />
        </div>
        <div class="admin-field">
          <label class="admin-label">Vice-Campeão (2º lugar)</label>
          <input class="admin-input" id="admin-vice" type="text" placeholder="País vice..." value="${vice2Val}" list="teams-list" />
        </div>
        <button class="btn-save" onclick="saveFinal()">Salvar Grande Final</button>
      </div>
    </div>`;
}

function savePhase(phase, maxJogo) {
  if (!RESULTADOS[phase]) RESULTADOS[phase] = [];
  for (let j = 1; j <= maxJogo; j++) {
    const el = document.getElementById(`admin-${phase}-${j}`);
    if (!el) continue;
    const v = el.value.trim();
    const idx = RESULTADOS[phase].findIndex(x => x.jogo === j);
    if (v) {
      if (idx >= 0) RESULTADOS[phase][idx].vencedor = v;
      else RESULTADOS[phase].push({ jogo: j, vencedor: v });
    } else {
      if (idx >= 0) RESULTADOS[phase].splice(idx, 1);
    }
  }
  persistAndRefresh();
  showToast(`${phase.charAt(0).toUpperCase() + phase.slice(1)} salvas!`);
}

function saveFinal() {
  const c = document.getElementById("admin-campeao").value.trim();
  const v = document.getElementById("admin-vice").value.trim();
  RESULTADOS.campeao = c || null;
  RESULTADOS.final_2o = v || null;
  persistAndRefresh();
  showToast("Grande Final salva!");
}

function persistAndRefresh() {
  saveResultados(RESULTADOS);
  renderRanking();
  renderParticipanteCards();
  renderEstatisticas();
}

function showToast(msg) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

// ---- START ----
init();
