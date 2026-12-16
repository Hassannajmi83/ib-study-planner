// boundaries.js
// Grade boundaries from the May 2025 session (Zone A), as overall percentages.
// Each row is [grade, lowest %, highest %]. Boundaries move every session, so
// treat these as a planning guide. Corrections are welcome as a pull request.

const BOUNDARY_SESSION = "May 2025, Zone A";

const BOUNDARIES = {
  "Biology": {
    SL: [[7,77,100], [6,64,76], [5,52,63], [4,39,51], [3,26,38], [2,13,25], [1,0,12]],
    HL: [[7,76,100], [6,62,75], [5,49,61], [4,36,48], [3,25,35], [2,13,24], [1,0,12]]
  },
  "Business Management": {
    SL: [[7,75,100], [6,63,74], [5,48,62], [4,36,47], [3,26,35], [2,12,25], [1,0,12]],
    HL: [[7,73,100], [6,61,72], [5,48,60], [4,35,47], [3,24,34], [2,12,23], [1,0,11]]
  },
  "Chemistry": {
    SL: [[7,71,100], [6,60,70], [5,49,59], [4,38,48], [3,28,37], [2,16,27], [1,0,15]],
    HL: [[7,74,100], [6,63,73], [5,51,62], [4,40,50], [3,26,39], [2,15,25], [1,0,14]]
  },
  "Computer Science": {
    SL: [[7,74,100], [6,64,73], [5,54,63], [4,44,53], [3,29,43], [2,14,28], [1,0,13]],
    HL: [[7,74,100], [6,64,73], [5,53,63], [4,43,52], [3,31,42], [2,15,30], [1,0,14]]
  },
  "Economics": {
    SL: [[7,75,100], [6,64,74], [5,54,63], [4,43,53], [3,30,42], [2,15,29], [1,0,14]],
    HL: [[7,77,100], [6,65,76], [5,54,64], [4,42,53], [3,29,41], [2,14,28], [1,0,13]]
  },
  "English A Literature": {
    SL: [[7,73,100], [6,60,72], [5,49,59], [4,35,48], [3,25,34], [2,13,24], [1,0,12]],
    HL: [[7,76,100], [6,62,75], [5,50,61], [4,37,49], [3,27,36], [2,14,26], [1,0,13]]
  },
  "English B": {
    SL: [[7,86,100], [6,71,85], [5,54,70], [4,39,53], [3,25,38], [2,12,24], [1,0,11]],
    HL: [[7,91,100], [6,76,90], [5,60,75], [4,46,59], [3,28,45], [2,13,27], [1,0,12]]
  },
  "Geography": {
    SL: [[7,78,100], [6,66,77], [5,53,65], [4,42,52], [3,28,41], [2,13,27], [1,0,12]],
    HL: [[7,75,100], [6,64,74], [5,53,63], [4,43,52], [3,30,42], [2,14,29], [1,0,13]]
  },
  "History": {
    SL: [[7,77,100], [6,63,76], [5,49,62], [4,35,48], [3,25,34], [2,11,24], [1,0,10]],
    HL: [[7,74,100], [6,61,73], [5,49,60], [4,36,48], [3,25,35], [2,11,24], [1,0,10]]
  },
  "Mathematics AA": {
    SL: [[7,65,100], [6,52,64], [5,38,51], [4,25,37], [3,15,24], [2,7,14], [1,0,6]],
    HL: [[7,73,100], [6,60,72], [5,48,59], [4,34,47], [3,24,33], [2,12,23], [1,0,11]]
  },
  "Physics": {
    SL: [[7,63,100], [6,53,62], [5,42,52], [4,32,41], [3,20,31], [2,12,19], [1,0,11]],
    HL: [[7,67,100], [6,56,66], [5,45,55], [4,35,44], [3,24,34], [2,13,23], [1,0,12]]
  },
  "Psychology": {
    SL: [[7,71,100], [6,58,70], [5,49,57], [4,36,48], [3,26,35], [2,12,25], [1,0,11]],
    HL: [[7,68,100], [6,57,67], [5,45,56], [4,33,44], [3,21,32], [2,10,20], [1,0,9]]
  }
};

function gradeFor(rows, mark){
  for (const [grade, lo, hi] of rows){
    if (mark >= lo && mark <= hi) return grade;
  }
  return null;
}

// Marks needed to reach the next grade up, or null if already at 7.
function toNext(rows, mark){
  const grade = gradeFor(rows, mark);
  if (grade === null || grade === 7) return null;
  const next = rows.find(r => r[0] === grade + 1);
  return next ? { grade: grade + 1, need: next[1] - mark } : null;
}

document.addEventListener("DOMContentLoaded", () => {
  const subjectEl = document.getElementById("subjectSelect");
  const markEl = document.getElementById("markInput");
  const out = document.getElementById("markResult");
  const titleEl = document.getElementById("boundaryTitle");
  const lists = { SL: document.getElementById("slList"), HL: document.getElementById("hlList") };
  const esc = IBHub.escapeHtml;

  Object.keys(BOUNDARIES).forEach(name => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    subjectEl.appendChild(opt);
  });

  const saved = (() => { try { return JSON.parse(localStorage.getItem("ibhub.boundaries.v1")) || {}; } catch (e) { return {}; } })();
  if (saved.subject && BOUNDARIES[saved.subject]) subjectEl.value = saved.subject;
  if (saved.mark !== undefined) markEl.value = saved.mark;

  function render(){
    const subject = subjectEl.value;
    const data = BOUNDARIES[subject];
    const raw = markEl.value.trim();
    const mark = raw === "" ? null : Math.round(Number(raw));
    const valid = mark !== null && Number.isFinite(mark) && mark >= 0 && mark <= 100;

    titleEl.textContent = subject;
    ["SL", "HL"].forEach(level => {
      const hit = valid ? gradeFor(data[level], mark) : null;
      lists[level].innerHTML = data[level].map(([g, lo, hi]) => `
        <div class="gradeRow${g === hit ? " hit" : ""}">
          <b>${g}</b><span class="muted">${lo}–${hi}%</span>
        </div>`).join("");
    });

    if (raw === ""){
      out.innerHTML = `<p class="muted" style="margin:0">Type your overall percentage to see the grade it gets.</p>`;
    } else if (!valid){
      out.innerHTML = `<p class="muted" style="margin:0">Enter a percentage between 0 and 100.</p>`;
    } else {
      const cell = level => {
        const g = gradeFor(data[level], mark);
        const n = toNext(data[level], mark);
        const next = n ? `${n.need}% more for a ${n.grade}` : "Top grade";
        return `<div><div class="small">${level}</div><div class="resultBig">${g}</div><div class="small">${next}</div></div>`;
      };
      out.innerHTML = `<div class="grid grid-2" style="gap:14px">${cell("SL")}${cell("HL")}</div>
        <p class="small" style="margin:12px 0 0">${esc(subject)} at ${mark}%.</p>`;
    }
    try { localStorage.setItem("ibhub.boundaries.v1", JSON.stringify({ subject, mark: raw })); } catch (e) {}
  }

  subjectEl.addEventListener("change", render);
  markEl.addEventListener("input", render);
  document.getElementById("sessionLabel").textContent = BOUNDARY_SESSION;
  render();
});
