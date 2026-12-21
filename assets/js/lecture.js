/* CSAI 101 — lecture page renderer.
   Reads ?id=NN, loads content/course.json + content/lectures/NN.json and builds the page.
   Adding a lecture never touches this file. */

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toAr = (n) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR_DIGITS[+d]);
const toArNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
const LANG_EN = LANG === "en";
const num = (n) => (LANG_EN ? String(n) : toArNum(n));
const pad2 = (n) => (LANG_EN ? String(n).padStart(2, "0") : toAr(n));
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("failed to load " + path);
  return res.json();
}

/* Latin runs inside an Arabic sentence get their own direction, so brackets,
   parentheses and multi-word English phrases do not flip on the page. */
const isolateParens = (s) => s.replace(/\(([A-Za-z][A-Za-z0-9 _.,+\-*/&'’]*)\)/g, "\u2066($1)\u2069");
const dirify = (s) => isolateParens(String(s == null ? "" : s)).replace(
  /[A-Za-z][A-Za-z0-9_.+\-*/=()'"#%:;,\[\]{}]*(?:[ \u00A0]+[A-Za-z0-9_.+\-*/=()'"#%:;,\[\]{}]+)*/g,
  (m) => "\u2066" + m + "\u2069");  // LTR isolate: fixes bidi without adding markup
const prose = (s) => dirify(esc(s));

function idFromURL() {
  const p = new URLSearchParams(location.search);
  const raw = (p.get("id") || "01").trim();
  return raw.replace(/[^0-9]/g, "").padStart(2, "0").slice(-2);
}

/* ---------- blocks ---------- */
function renderBlocks(blocks) {
  let out = "";
  let openTerms = false;
  for (const b of blocks) {
    if (b.type === "term") {
      if (!openTerms) { out += '<dl class="terms">'; openTerms = true; }
      out += `<div class="term"><dt>${dirify(esc(b.t))}</dt><dd>${prose(b.d)}</dd></div>`;
      continue;
    }
    if (openTerms) { out += "</dl>"; openTerms = false; }
    if (b.type === "explain") {
      const rows = [[t("ex_what"), b.what], [t("ex_why"), b.why], [t("ex_example"), b.example]];
      if (b.trap) rows.push([t("ex_trap"), b.trap]);
      out += `<div class="explain">` + rows.map(([k, v]) =>
        `<div class="ex${k === t("ex_trap") ? " ex-trap" : ""}"><span class="ex-k">${k}</span><p>${prose(v)}</p></div>`
      ).join("") + `</div>`;
    } else if (b.type === "answer") {
      out += `<div class="worked"><span class="label">${t("worked_label")}</span>` +
        String(b.text).split("\n").map((ln) => ln.trim() ? `<p>${prose(ln)}</p>` : "").join("") +
        `</div>`;
    } else if (b.type === "code") {
      out += `<div class="code"><button class="copy" type="button">copy</button><pre>${esc(b.lines.join("\n"))}</pre></div>`;
    } else if (b.type === "note") {
      const text = b.text.replace(/^خد بالك\s*/, "");
      out += `<div class="note"><span class="label">${t("note_label")}</span><p>${prose(text)}</p></div>`;
    } else if (b.type === "text") {
      out += `<p>${prose(b.text)}</p>`;
    }
  }
  if (openTerms) out += "</dl>";
  return out;
}

function renderSlide(s) {
  return `
  <article class="slide" id="s${s.n}">
    <div class="slide-head">
      <span class="slide-n">${toAr(s.n)}</span>
      <h3>${esc(s.title_ar)}</h3>
      ${s.title_en ? `<span class="en">${esc(s.title_en)}</span>` : ""}
    </div>
    ${renderBlocks(s.blocks)}
  </article>`;
}

function studyBand(data) {
  const cards = [];
  if (data.practice) {
    cards.push(`
      <a class="study-card" href="practice.html?id=${data.id}">
        <span class="k">${t("bank_kicker")} · ${num(data.practice.count)} ${t("u_questions")}</span>
        <strong>${t("study_practice_t")}</strong>
        <span class="d">${t("study_practice_d")}</span>
        <span class="go">${t("study_practice_go")} <span aria-hidden="true" class="arw">←</span></span>
      </a>`);
  }
  if (data.lab) {
    cards.push(`
      <a class="study-card" href="lab.html?id=${data.lab.id}">
        <span class="k">${t("study_lab_k")}</span>
        <strong>${esc(data.lab.title_ar)}</strong>
        <span class="d">${esc(data.lab.summary_ar || "")}</span>
        <span class="go">${t("study_lab_go")} <span aria-hidden="true" class="arw">←</span></span>
      </a>`);
  }
  if (!cards.length) return "";
  return `<section class="study">
    <div class="study-head">
      <span class="kicker">${t("study_kicker")}</span>
      <h2>${t("study_title")}</h2>
    </div>
    <div class="study-grid">${cards.join("")}</div>
  </section>`;
}

function renderLecture(course, lec, data) {
  const idx = course.lectures.findIndex((l) => l.id === lec.id);
  const prev = course.lectures[idx - 1];
  const next = course.lectures[idx + 1];

  const toc = data.parts.map((p) => {
    const nums = p.slides.map((s) => s.n);
    const range = nums.length ? `${num(Math.min(...nums))}–${num(Math.max(...nums))}` : p.range;
    return `<a href="#${p.id}"><b>${range}</b>${esc(p.title_ar)}</a>`;
  }).join("");

  const parts = data.parts.map((p) => `
    <section class="part" id="${p.id}">
      <div class="part-head">
        <span class="range">${t("part_slides")} ${esc(p.range)}</span>
        <h2>${esc(p.title_ar)}</h2>
        ${p.title_en ? `<div class="en">${esc(p.title_en)}</div>` : ""}
      </div>
      ${p.slides.map(renderSlide).join("")}
    </section>`).join("");

  const pager = (l, kind) => l ? `
    <a href="lecture.html?id=${l.id}">
      <span class="k">${kind === "prev" ? t("prev_lecture") : t("next_lecture")}</span>
      <span class="t">${esc(l.title_ar)}${l.status !== "published" ? " · " + t("soon_badge") : ""}</span>
    </a>` : `<span></span>`;

  document.title = LANG_EN ? `Lecture ${data.n}: ${data.title_ar} — CSAI 101` : `المحاضرة ${num(data.n)}: ${data.title_ar} — CSAI 101`;

  return `
  <section class="lec-hero">
    <div class="wrap lec-hero-in">
      <div class="crumbs">
        <a href="index.html">CSAI 101</a> <span>/</span>
        <a href="index.html#lectures">${t("crumb_all")}</a> <span>/</span>
        <span>${t("crumb_lecture")} ${num(data.n)} ${LANG_EN ? "of" : "من"} ${num(course.lectures.filter((l) => l.kind !== "intro").length)}</span>
      </div>
      <h1>${esc(data.title_ar)}</h1>
      ${!LANG_EN && data.title_en ? `<div class="en-title">Lecture ${esc(data.id)} — ${esc(data.title_en)}</div>` : ""}
      <p class="lede">${esc(data.subtitle_ar || "")}</p>
      <div class="lec-meta">
        <span>${num(data.stats.slides)} ${t("u_slides")}</span><span class="sep">·</span>
        <span>${num(data.stats.parts)} ${t("u_parts")}</span><span class="sep">·</span>
        <span>${num(data.stats.terms)} ${t("u_terms")}</span><span class="sep">·</span>
        <span>${t("u_minutes")} ${num(data.stats.minutes)} ${t("u_min")}</span>
      </div>
      <div class="hero-actions" style="margin-top:.4rem">
        <a class="btn btn-primary" href="#p1">${t("read_start")} <span aria-hidden="true" class="arw">←</span></a>
        ${data.practice ? `<a class="btn btn-ghost" href="practice.html?id=${data.id}">${t("test_yourself")}</a>` : `<a class="btn btn-ghost" href="${esc(data.pdf)}" download>${t("download_pdf")}</a>`}
      </div>
    </div>
  </section>

  <div class="wrap">
    <section class="outcomes">
      <h2>${t("outcomes_title")}</h2>
      <ul>${data.outcomes.map((o) => `<li>${prose(o)}</li>`).join("")}</ul>
    </section>
    ${studyBand(data)}
  </div>

  <div class="wrap">
    <nav class="toc" aria-label="أجزاء المحاضرة">${toc}</nav>
    ${parts}
    <div class="lec-end">
      <div class="pdf-card">
        <div>
          <strong>${t("pdf_card_t")}</strong>
          <span>${num(data.stats.slides)} ${t("pdf_card_d")}</span>
        </div>
        <a class="btn btn-ink" href="${esc(data.pdf)}" download>${t("download")}</a>
      </div>
      <div class="pager">
        ${pager(prev, "prev")}
        ${pager(next, "next")}
      </div>
    </div>
  </div>`;
}

function renderSoon(course, lec) {
  const idx = course.lectures.findIndex((l) => l.id === lec.id);
  const next = course.lectures.slice(idx + 1).find((l) => l.status === "published" || l.status === "deck");
  const prev = course.lectures.slice(0, idx).reverse().find((l) => l.status === "published" || l.status === "deck");
  return `
  <div class="wrap">
    <div class="soon">
      <span class="badge">${t("soon_badge")}</span>
      <h1>${lec.kind === "intro" ? esc(lec.title_ar) : (LANG_EN ? "Lecture " + num(lec.n) + " is not ready yet" : "المحاضرة " + num(lec.n) + " لسه مش جاهزة")}</h1>
      <p>${t("soon_body")}</p>
      <div class="hero-actions" style="justify-content:center">
        ${next ? `<a class="btn btn-primary" href="lecture.html?id=${next.id}">${next.status === "published" ? t("open_word") : t("see_slides_word")} ${LANG_EN ? "Lecture" : "المحاضرة"} ${num(next.n)} <span aria-hidden="true" class="arw">←</span></a>` : ""}
        ${prev ? `<a class="btn btn-line" href="lecture.html?id=${prev.id}">${LANG_EN ? "Lecture" : "المحاضرة"} ${num(prev.n)}</a>` : `<a class="btn btn-line" href="index.html#lectures">${t("nav_lectures")}</a>`}
      </div>
    </div>
  </div>`;
}

function renderDeck(course, lec) {
  const idx = course.lectures.findIndex((l) => l.id === lec.id);
  const next = course.lectures.slice(idx + 1).find((l) => l.status === "published" || l.status === "deck");
  const prev = course.lectures.slice(0, idx).reverse().find((l) => l.status === "published" || l.status === "deck");
  const label = lec.kind === "intro" ? esc(lec.title_ar) : "المحاضرة " + num(lec.n);
  return `
  <section class="lec-hero">
    <div class="wrap lec-hero-in">
      <div class="crumbs">
        <a href="index.html">CSAI 101</a> <span>/</span>
        <a href="index.html#lectures">${t("crumb_all")}</a> <span>/</span>
        <span>${label}</span>
      </div>
      <h1>${esc(lec.title_ar)}</h1>
      ${lec.title_en ? `<div class="en-title">${esc(lec.title_en)}</div>` : ""}
      <p class="lede">${esc(lec.summary_ar || t("deck_lede"))}</p>
      <div class="hero-actions" style="margin-top:.4rem">
        <a class="btn btn-primary" href="${esc(lec.deck)}" download>${t("deck_download")} <span aria-hidden="true" class="arw">←</span></a>
        <a class="btn btn-ghost" href="index.html#lectures">${t("nav_lectures")}</a>
      </div>
    </div>
  </section>

  <div class="wrap">
    <section class="outcomes">
      <h2>${t("deck_soon_t")}</h2>
      <ul>
        <li>${t("deck_soon_1")}</li>
        <li>${t("deck_soon_2")}</li>
      </ul>
    </section>

    <div class="lec-end">
      <div class="pdf-card">
        <div>
          <strong>${t("deck_card_t")}</strong>
          <span>${t("deck_card_d")}</span>
        </div>
        <a class="btn btn-ink" href="${esc(lec.deck)}" download>${t("deck_download")}</a>
      </div>
      <div class="pager">
        ${prev ? `<a href="lecture.html?id=${prev.id}"><span class="k">${t("prev_lecture")}</span><span class="t">${esc(prev.title_ar)}</span></a>` : "<span></span>"}
        ${next ? `<a href="lecture.html?id=${next.id}"><span class="k">${t("next_lecture")}</span><span class="t">${esc(next.title_ar)}</span></a>` : "<span></span>"}
      </div>
    </div>
  </div>`;
}

function wireCopyButtons() {
  document.querySelectorAll(".copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pre = btn.parentElement.querySelector("pre");
      try {
        await navigator.clipboard.writeText(pre.textContent);
      } catch (e) {
        const r = document.createRange();
        r.selectNodeContents(pre);
        const sel = getSelection();
        sel.removeAllRanges(); sel.addRange(r);
      }
      btn.textContent = "copied";
      btn.classList.add("done");
      setTimeout(() => { btn.textContent = "copy"; btn.classList.remove("done"); }, 1400);
    });
  });
}

async function boot() {
  const app = document.getElementById("app");
  const course = await loadJSON(LANG_EN ? "content/en/course.json" : "content/course.json");
  const id = idFromURL();
  const lec = course.lectures.find((l) => l.id === id) || course.lectures[0];

  if (lec.status === "deck" && lec.deck) {
    app.innerHTML = renderDeck(course, lec);
    document.title = `${lec.title_ar} — CSAI 101`;
    return;
  }

  if (lec.status !== "published" || !lec.file) {
    app.innerHTML = renderSoon(course, lec);
    document.title = `المحاضرة ${num(lec.n)} — CSAI 101`;
    return;
  }

  const data = await loadJSON(lec.file);
  app.innerHTML = renderLecture(course, lec, data);
  wireCopyButtons();

  // the page is rendered after load, so the browser cannot honour a deep link by itself
  if (location.hash) {
    const go = () => {
      const target = document.querySelector(location.hash);
      if (target) target.scrollIntoView({ block: "start" });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }
}

boot().catch((e) => {
  console.error(e);
  document.getElementById("app").innerHTML =
    '<div class="wrap"><div class="soon"><h1>مش قادر يحمّل المحاضرة</h1><p>جرّب تحديث الصفحة، أو ارجع لقائمة المحاضرات.</p><a class="btn btn-line" href="index.html#lectures">${t("nav_lectures")}</a></div></div>';
});
