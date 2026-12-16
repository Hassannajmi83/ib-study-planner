// points.js
// IB Diploma points calculator: six subjects (1-7) plus core points from the
// TOK x EE matrix, checked against the diploma passing conditions published
// by the IB (ibo.org, "DP passing criteria").

const LETTERS = ["A", "B", "C", "D", "E"];

// Core points. Rows are EE, columns are TOK. null means a failing condition
// (an E in either TOK or the EE).
const CORE_MATRIX = {
  A: { A: 3, B: 3, C: 2, D: 2, E: null },
  B: { A: 3, B: 2, C: 2, D: 1, E: null },
  C: { A: 2, B: 2, C: 1, D: 0, E: null },
  D: { A: 2, B: 1, C: 0, D: 0, E: null },
  E: { A: null, B: null, C: null, D: null, E: null }
};

const DEFAULT_SUBJECTS = [
  { name: "Group 1 (e.g. English A)", level: "HL", grade: "" },
  { name: "Group 2 (e.g. French B)", level: "SL", grade: "" },
  { name: "Group 3 (e.g. Economics)", level: "HL", grade: "" },
  { name: "Group 4 (e.g. Chemistry)", level: "HL", grade: "" },
  { name: "Group 5 (e.g. Math AA)", level: "SL", grade: "" },
  { name: "Group 6 or elective", level: "SL", grade: "" }
];

const KEY = "ibhub.points.v1";

function corePoints(tok, ee){
  if (!tok || !ee) return undefined;
  return CORE_MATRIX[ee][tok];
}

// Returns { total, subjectTotal, core, checks: [{ ok, text }], complete }
function evaluate(subjects, tok, ee, cas){
  const graded = subjects.filter(s => s.grade !== "");
  const grades = graded.map(s => Number(s.grade));
  const complete = graded.length === 6 && tok && ee;
  const subjectTotal = grades.reduce((a, b) => a + b, 0);
  const core = corePoints(tok, ee);
  const total = subjectTotal + (core || 0);

  const hl = graded.filter(s => s.level === "HL").map(s => Number(s.grade)).sort((a, b) => b - a);
  const sl = graded.filter(s => s.level === "SL").map(s => Number(s.grade));
  const hlCount = subjects.filter(s => s.level === "HL").length;

  // With four HL subjects, only the best three count toward the HL minimum,
  // and the fourth counts as SL for the SL minimum. With two SL subjects the
  // SL minimum drops from 9 to 5.
  const hlPoints = hl.slice(0, 3).reduce((a, b) => a + b, 0);
  const slPoints = sl.reduce((a, b) => a + b, 0);
  const slNeed = hlCount === 4 ? 5 : 9;

  const twos = grades.filter(g => g === 2).length;
  const threeOrBelow = grades.filter(g => g <= 3).length;

  const checks = [
    { ok: total >= 24, text: `At least 24 points in total (you have ${total})` },
    { ok: core !== null, text: "No E in TOK or the Extended Essay" },
    { ok: !grades.includes(1), text: "No grade 1 in any subject" },
    { ok: twos <= 2, text: `No more than two grade 2s (you have ${twos})` },
    { ok: threeOrBelow <= 3, text: `No more than three grades of 3 or below (you have ${threeOrBelow})` },
    { ok: hlPoints >= 12, text: `At least 12 points from HL subjects${hlCount === 4 ? ", best three" : ""} (you have ${hlPoints})` },
    { ok: slPoints >= slNeed, text: `At least ${slNeed} points from SL subjects (you have ${slPoints})` },
    { ok: !!cas, text: "CAS requirements met" }
  ];

  return { total, subjectTotal, core, checks, complete, hlCount };
}

document.addEventListener("DOMContentLoaded", () => {
  const rowsEl = document.getElementById("subjectRows");
  const tokEl = document.getElementById("tok");
  const eeEl = document.getElementById("ee");
  const casEl = document.getElementById("cas");
  const out = document.getElementById("pointsOut");
  const matrixEl = document.getElementById("matrix");
  const esc = IBHub.escapeHtml;

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || !Array.isArray(state.subjects) || state.subjects.length !== 6){
    state = { subjects: DEFAULT_SUBJECTS.map(s => ({ ...s })), tok: "", ee: "", cas: true };
  }

  const gradeOptions = ['<option value="">–</option>']
    .concat([7, 6, 5, 4, 3, 2, 1].map(g => `<option value="${g}">${g}</option>`)).join("");

  rowsEl.innerHTML = state.subjects.map((s, i) => `
    <div class="subjRow">
      <input aria-label="Subject ${i + 1} name" data-i="${i}" data-f="name" value="${esc(s.name)}" />
      <select aria-label="Subject ${i + 1} level" data-i="${i}" data-f="level">
        <option${s.level === "HL" ? " selected" : ""}>HL</option>
        <option${s.level === "SL" ? " selected" : ""}>SL</option>
      </select>
      <select aria-label="Subject ${i + 1} grade" data-i="${i}" data-f="grade">${gradeOptions}</select>
    </div>`).join("");
  rowsEl.querySelectorAll('[data-f="grade"]').forEach(el => { el.value = state.subjects[el.dataset.i].grade; });

  const letterOptions = '<option value="">–</option>' + LETTERS.map(l => `<option>${l}</option>`).join("");
  tokEl.innerHTML = letterOptions;
  eeEl.innerHTML = letterOptions;
  tokEl.value = state.tok;
  eeEl.value = state.ee;
  casEl.checked = state.cas !== false;

  function renderMatrix(){
    let html = "<thead><tr><th>EE \\ TOK</th>" + LETTERS.map(l => `<th>${l}</th>`).join("") + "</tr></thead><tbody>";
    LETTERS.forEach(ee => {
      html += `<tr><th>${ee}</th>`;
      LETTERS.forEach(tok => {
        const v = CORE_MATRIX[ee][tok];
        const hit = ee === state.ee && tok === state.tok;
        html += `<td class="${hit ? "hit" : ""}">${v === null ? "✕" : v}</td>`;
      });
      html += "</tr>";
    });
    matrixEl.innerHTML = html + "</tbody>";
  }

  function render(){
    const r = evaluate(state.subjects, state.tok, state.ee, state.cas);
    const passed = r.checks.every(c => c.ok);
    let verdict;
    if (!r.complete) verdict = `<span class="pill">Fill in all six grades, TOK and EE</span>`;
    else if (passed) verdict = `<span class="pill good">Diploma conditions met</span>`;
    else verdict = `<span class="pill bad">A failing condition applies</span>`;

    let warn = "";
    if (r.hlCount < 3 || r.hlCount > 4){
      warn = `<p class="small" style="margin-top:10px">The diploma normally needs three or four HL subjects. You have ${r.hlCount}.</p>`;
    }

    out.innerHTML = `
      <div class="countdown" style="gap:28px">
        <div><div class="small">Total</div><div class="resultBig">${r.total}<span class="muted" style="font-size:18px"> / 45</span></div></div>
        <div><div class="small">Subjects</div><div style="font-size:22px;font-weight:700">${r.subjectTotal} / 42</div></div>
        <div><div class="small">Core</div><div style="font-size:22px;font-weight:700">${r.core === undefined ? "–" : r.core === null ? "✕" : r.core} / 3</div></div>
      </div>
      <div style="margin-top:14px">${verdict}</div>
      ${warn}
      <ul class="checkList">
        ${r.checks.map(c => `<li><span class="${c.ok ? "ok" : "no"}" aria-hidden="true">${c.ok ? "✓" : "✕"}</span><span>${c.text}</span></li>`).join("")}
      </ul>`;
    renderMatrix();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  rowsEl.addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.i === undefined) return;
    state.subjects[el.dataset.i][el.dataset.f] = el.value;
    render();
  });
  tokEl.addEventListener("change", () => { state.tok = tokEl.value; render(); });
  eeEl.addEventListener("change", () => { state.ee = eeEl.value; render(); });
  casEl.addEventListener("change", () => { state.cas = casEl.checked; render(); });
  document.getElementById("pointsReset").addEventListener("click", () => {
    localStorage.removeItem(KEY);
    location.reload();
  });

  render();
});
