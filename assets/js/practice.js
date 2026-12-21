/* CSAI 101 — practice mode.
   Questions live in content/questions/NN.json.
   Progress per lecture is kept in localStorage so he can close the tab and come back. */

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toArNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
const toAr = (n) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR_DIGITS[+d]);
const LANG_EN = LANG === "en";
const num = (n) => (LANG_EN ? String(n) : toArNum(n));
const pick = (q, k) => (LANG_EN && q[k + "_en"] ? q[k + "_en"] : q[k]);
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

/* code-looking fragments stay LTR inside an RTL sentence */
const isolateParens = (s) => s.replace(/\(([A-Za-z][A-Za-z0-9 _.,+\-*/&'’]*)\)/g, "\u2066($1)\u2069");
const isolateSpec = (s) => String(s).replace(/%[-+ 0-9.]*[sdife]/g, (m) => "\u2066" + m + "\u2069");
const dirify = (s) => isolateSpec(isolateParens(String(s == null ? "" : s))).replace(
  /[A-Za-z][A-Za-z0-9_.+\-*/=()'"#%:;,\[\]{}]*(?:[ \u00A0]+[A-Za-z0-9_.+\-*/=()'"#%:;,\[\]{}]+)*/g,
  (m) => "\u2066" + m + "\u2069");  // LTR isolate: fixes bidi without adding markup

const isAscii = (s) => !/[\u0600-\u06FF]/.test(String(s || ""));
const maybeLtr = (s, html) => isAscii(s) ? `<span dir="ltr">${html}</span>` : html;

const unentity = (s) => String(s == null ? "" : s)
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&amp;/g, "&");

function rich(text) {
  // backticked fragments stay code; everything else is prose and gets its
  // Latin runs isolated so English phrases inside Arabic read correctly.
  // HTML-like runs (<h1>, </p>) are isolated too, otherwise bidi reorders the
  // brackets and the tag reads as if a character were missing.
  return unentity(text).split("`").map((part, i) =>
    i % 2 ? `<code dir="ltr" class="inline-code">${esc(part)}</code>`
          : esc(dirify(part)).replace(/&lt;\/?[A-Za-z0-9!][^&]*?&gt;/g, (m) => `<code dir="ltr" class="inline-code">${m}</code>`)
  ).join("");
}

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("failed to load " + path);
  return res.json();
}

const idFromURL = () => (new URLSearchParams(location.search).get("id") || "01")
  .replace(/[^0-9]/g, "").padStart(2, "0").slice(-2);

/* ---------------- state ---------------- */
const KEY = (id) => "csai101:practice:" + id;

function loadState(id) {
  try {
    const raw = localStorage.getItem(KEY(id));
    if (raw) return JSON.parse(raw);
  } catch (e) { /* private mode, ignore */ }
  return { order: [], index: 0, answers: {} };
}

function saveState(id, st) {
  try { localStorage.setItem(KEY(id), JSON.stringify(st)); } catch (e) { /* ignore */ }
}

/* ---------------- render ---------------- */
function topBar(st, total, score) {
  const done = st.index;
  const pct = Math.round((done / total) * 100);
  return `
  <div class="prac-top">
    <div class="prac-top-in">
      <div class="prac-count"><bdi>${t("prac_question")} <b>${num(Math.min(done + 1, total))}</b> ${t("prac_of")} ${num(total)}</bdi></div>
      <div class="prac-score">
        <span class="ok"><bdi>${t("prac_right")} ${num(score.right)}</bdi></span>
        <span class="bad"><bdi>${t("prac_wrong")} ${num(score.wrong)}</bdi></span>
      </div>
    </div>
    <div class="prac-bar"><i style="width:${pct}%"></i></div>
  </div>`;
}

function questionView(q, st, total, score, picked) {
  const answered = picked != null;
  const isRight = answered && picked === q.answer;
  const options = pick(q, "options");
  const opts = options.map((o, i) => {
    let cls = "opt";
    if (answered) {
      if (i === q.answer) cls += " is-right";
      else if (i === picked) cls += " is-wrong";
      else cls += " is-dim";
    }
    return `<button class="${cls}" data-i="${i}" ${answered ? "disabled" : ""}>
      <span class="opt-key">${(LANG_EN ? ["A", "B", "C", "D"] : ["أ", "ب", "ج", "د"])[i]}</span>
      <span class="opt-text">${maybeLtr(o, rich(o))}${q.options_en && q.options_en[i] && q.options_en[i] !== o ? `<i class="opt-en" dir="ltr">${rich(q.options_en[i])}</i>` : ""}</span>
    </button>`;
  }).join("");

  return `
  ${topBar(st, total, score)}
  <div class="wrap">
    <div class="prac-card">
      <div class="prac-slide">${t("slide_word")} ${num(q.slide)}${q.type ? ` · ${esc(typeLabel(q.type))}` : ""}</div>
      <h2 class="prac-q">${rich(pick(q, "q"))}</h2>
      ${q.q_en ? `<p class="prac-q-en" dir="ltr">${rich(q.q_en)}</p>` : ""}
      <div class="opts">${opts}</div>
      ${answered ? `
      <div class="fb ${isRight ? "fb-ok" : "fb-bad"}">
        <div class="fb-head">${isRight ? t("prac_correct") : t("prac_incorrect")}</div>
        <p class="fb-why">${rich(q.why)}</p>
        ${q.why_en ? `<p class="fb-why en" dir="ltr">${rich(q.why_en)}</p>` : ""}
        ${!isRight ? `<p class="fb-answer">${t("prac_answer_is")} <b>${rich(options[q.answer])}</b>${q.options_en ? `<span class="en" dir="ltr">${rich(q.options_en[q.answer])}</span>` : ""}</p>` : ""}
        ${q.src ? `<p class="fb-src"><span>${t("prac_source")}</span> <span dir="ltr">${rich(q.src)}</span></p>` : ""}
      </div>
      <button class="btn btn-primary prac-next" id="next">${st.index + 1 >= total ? t("prac_result") : t("prac_next")}</button>
      ` : ""}
    </div>
  </div>`;
}

function typeLabel(t) {
  const map = LANG_EN
    ? { recall: "recall", apply: "apply", code: "code", trap: "common trap", arith: "arithmetic", trace: "trace", error: "error", combined: "combined" }
    : { recall: "تعريف", apply: "تطبيق", code: "كود", trap: "غلطة شائعة", arith: "حساب", trace: "تتبّع", error: "خطأ", combined: "مركّب" };
  return map[t] || "";
}

function resultView(questions, st, score) {
  const answered = questions.filter((q) => st.answers[q.id] != null);
  const right = answered.filter((q) => st.answers[q.id] === q.answer);
  const wrong = answered.filter((q) => st.answers[q.id] !== q.answer);
  const pct = answered.length ? Math.round((right.length / answered.length) * 100) : 0;
  const verdict = pct >= 85 ? t("prac_v_good") : pct >= 60 ? t("prac_v_mid") : t("prac_v_low");

  return `
  <div class="wrap">
    <section class="res">
      <div class="res-score">${num(pct)}٪</div>
      <div class="res-line">${num(right.length)} ${t("prac_right")} ${t("prac_of")} ${num(answered.length)} ${t("u_questions")}</div>
      <p class="res-verdict">${verdict}</p>
      <div class="res-actions">
        ${wrong.length ? `<button class="btn btn-primary" id="redo-wrong">${t("prac_redo")} (${num(wrong.length)})</button>` : ""}
        <button class="btn btn-line" id="restart">${t("prac_restart")}</button>
        <a class="btn btn-line" href="lecture.html?id=01">${t("prac_back")}</a>
      </div>
    </section>
    ${wrong.length ? `
    <section class="res-wrong">
      <h2>${t("prac_wrong_title")}</h2>
      ${wrong.map((q) => `
        <article class="wrong-card">
          <div class="prac-slide">${t("slide_word")} ${num(q.slide)}</div>
          <p class="wrong-q">${rich(pick(q, "q"))}</p>
          ${q.q_en ? `<p class="wrong-q en" dir="ltr">${rich(q.q_en)}</p>` : ""}
          <p class="wrong-a">${t("prac_answer_is")} <b>${rich(pick(q, "options")[q.answer])}</b>${q.options_en ? `<span class="en" dir="ltr">${rich(q.options_en[q.answer])}</span>` : ""}</p>
          <p class="wrong-why">${rich(q.why)}</p>
          ${q.why_en ? `<p class="wrong-why en" dir="ltr">${rich(q.why_en)}</p>` : ""}
        </article>`).join("")}
    </section>` : ""}
  </div>`;
}

/* ---------------- run ---------------- */
function shuffledIds(all) {
  const ids = all.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

async function boot() {
  const app = document.getElementById("app");
  const id = idFromURL();
  const data = await loadJSON("content/questions/" + id + ".json");
  const lecture = await loadJSON("content/lectures/" + id + ".json").catch(() => null);
  const all = data.questions;

  let st = loadState(id);
  if (!st.order || st.order.length !== all.length) {
    st.order = shuffledIds(all);
    st.index = 0;
    st.answers = st.answers || {};
  }

  const byId = Object.fromEntries(all.map((q) => [q.id, q]));
  const scoreOf = (answers) => {
    let right = 0, wrong = 0;
    for (const [qid, a] of Object.entries(answers)) {
      if (byId[qid] == null) continue;
      if (a === byId[qid].answer) right++; else wrong++;
    }
    return { right, wrong };
  };

  let picked = null;

  function draw() {
    const total = st.order.length;
    if (st.index >= total) {
      app.innerHTML = resultView(all, st, scoreOf(st.answers));
      wireResult();
      return;
    }
    const q = byId[st.order[st.index]];
    const prevAnswer = st.answers[q.id];
    app.innerHTML = questionView(q, st, total, scoreOf(st.answers), picked != null ? picked : (prevAnswer != null ? prevAnswer : null));
    if (picked == null && prevAnswer != null) picked = prevAnswer;
    wireQuestion(q);
  }

  function wireQuestion(q) {
    app.querySelectorAll(".opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (picked != null) return;
        picked = Number(btn.dataset.i);
        st.answers[q.id] = picked;
        saveState(id, st);
        draw();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    const next = document.getElementById("next");
    if (next) next.addEventListener("click", () => {
      st.index += 1;
      picked = null;
      saveState(id, st);
      draw();
      window.scrollTo({ top: 0 });
    });
  }

  function wireResult() {
    const redo = document.getElementById("redo-wrong");
    if (redo) redo.addEventListener("click", () => {
      const wrongIds = all.filter((q) => st.answers[q.id] != null && st.answers[q.id] !== q.answer).map((q) => q.id);
      st.order = wrongIds;
      st.index = 0;
      st.answers = {};
      picked = null;
      saveState(id, st);
      draw();
      window.scrollTo({ top: 0 });
    });
    const restart = document.getElementById("restart");
    if (restart) restart.addEventListener("click", () => {
      st = { order: shuffledIds(all), index: 0, answers: {} };
      picked = null;
      saveState(id, st);
      draw();
      window.scrollTo({ top: 0 });
    });
  }

  if (lecture) {
    document.title = (LANG_EN ? "Test yourself: " : "اختبر نفسك: ") + lecture.title_ar + " — CSAI 101";
  }
  draw();
}

boot().catch((e) => {
  console.error(e);
  document.getElementById("app").innerHTML =
    '<div class="wrap"><div class="soon"><h1>'+t("prac_not_ready_t")+'</h1><p>'+t("prac_not_ready_d")+'</p><a class="btn btn-line" href="lecture.html?id=01">'+t("prac_back")+'</a></div></div>';
});
