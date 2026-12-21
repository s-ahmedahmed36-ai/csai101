/* CSAI 101 — lab sheet renderer.
   Reads ?id=NN, loads content/labs/NN.json and builds the page.
   Adding a lab never touches this file. */

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toAr = (n) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR_DIGITS[+d]);
const LANG_EN = LANG === "en";
const num = (n) => (LANG_EN ? String(n) : toArNum(n));
const toArNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("failed to load " + path);
  return res.json();
}

const idFromURL = () => (new URLSearchParams(location.search).get("id") || "01")
  .replace(/[^0-9]/g, "").padStart(2, "0").slice(-2);

function codeBlock(lines, label) {
  return `<div class="code">
    <button class="copy" type="button">copy</button>
    ${label ? `<span class="code-label">${esc(label)}</span>` : ""}
    <pre dir="ltr">${esc(lines)}</pre>
  </div>`;
}

function fixItem(it, ie) {
  return `
  <article class="lab-task">
    <div class="lab-task-head">
      <span class="lab-num">${num(it.n)}</span>
      <div>
        <h3>كود فيه أخطاء<i>This code has errors</i></h3>
        <span class="lab-tag">${t("lab_fix_tag")}</span>
      </div>
    </div>
    ${codeBlock(it.code, t("lab_wrong_code"))}
    <details class="reveal">
      <summary>${t("lab_reveal_fix")}</summary>
      <div class="reveal-body">
        ${codeBlock(it.answer, t("lab_right_code"))}
        <ul class="errs">
          ${it.errors.map((e, i2) => `<li>
            <div class="err-bad"><code dir="ltr">${esc(e.bad)}</code><span aria-hidden="true">→</span><code dir="ltr">${esc(e.fix)}</code></div>
            <p>${esc(e.why_ar)}</p>
            ${ie && ie.errors && ie.errors[i2] ? `<p class="en" dir="ltr">${esc(ie.errors[i2].why_ar)}</p>` : ""}
          </li>`).join("")}
        </ul>
      </div>
    </details>
  </article>`;
}

function writeItem(it, ie) {
  return `
  <article class="lab-task">
    <div class="lab-task-head">
      <span class="lab-num">${num(it.n)}</span>
      <div>
        <h3 class="lab-en" dir="ltr">${esc(it.en)}</h3>
      </div>
    </div>
    <p class="lab-hint">${esc(it.hint_ar)}</p>
    ${ie && ie.hint_ar ? `<p class="lab-hint en" dir="ltr">${esc(ie.hint_ar)}</p>` : ""}
    <details class="reveal">
      <summary>${t("lab_reveal_write")}</summary>
      <div class="reveal-body">
        ${codeBlock(it.code, t("lab_solution"))}
        <div class="run">
          <div class="run-col">
            <span class="run-label">${t("lab_inputs")}</span>
            <pre dir="ltr">${esc((it.inputs || []).join("\n"))}</pre>
          </div>
          <div class="run-col">
            <span class="run-label">${t("lab_output")}</span>
            <pre dir="ltr">${esc(it.run || "")}</pre>
          </div>
        </div>
      </div>
    </details>
  </article>`;
}

function renderLab(data, dataEn) {
  const enSec = (id) => (dataEn && dataEn.sections || []).find((s) => s.id === id) || null;
  const counts = data.sections.map((s) => s.items.length);
  const meta = [
    `<bdi>${t("lab_meta_fix")}: ${num(counts[0])}</bdi>`,
    `<bdi>${t("lab_meta_prog")}: ${num(counts[1] || 0)}</bdi>`,
    `<bdi>${t("lab_meta_tested")}</bdi>`,
  ].join(" · ");

  const sections = data.sections.map((s, i) => {
    const se = enSec(s.id);
    return `
    <section class="lab-section" id="${s.id}">
      <div class="part-head">
        <span class="range">${t("lab_part")} ${num(i + 1)}</span>
        <h2>${esc(s.title_ar)}</h2>
        <div class="en">${esc(se ? se.title_ar : s.title_en)}</div>
      </div>
      ${s.sub_ar ? `<p class="lab-sub">${esc(s.sub_ar)}</p>` : ""}
      ${se && se.sub_ar ? `<p class="lab-sub en" dir="ltr">${esc(se.sub_ar)}</p>` : ""}
      ${s.items.map((it, k) => s.kind === "fix" ? fixItem(it, se ? se.items[k] : null) : writeItem(it, se ? se.items[k] : null)).join("")}
    </section>`;
  }).join("");

  document.title = `${data.title_ar} — CSAI 101`;

  return `
  <section class="lec-hero">
    <div class="wrap lec-hero-in">
      <div class="crumbs">
        <a href="index.html">CSAI 101</a> <span>/</span>
        <a href="lecture.html?id=${data.lecture}">${t("crumb_lecture")} ${num(data.lecture)}</a> <span>/</span>
        <span>${t("crumb_lab")}</span>
      </div>
      <h1>${esc(data.title_ar)}</h1>
      ${!LANG_EN && data.title_en ? `<div class="en-title">${esc(data.title_en)}</div>` : ""}
      <p class="lede">${esc(data.intro_ar)}</p>
      ${dataEn && dataEn.intro_ar ? `<p class="lede lede-en" dir="ltr">${esc(dataEn.intro_ar)}</p>` : ""}
      <div class="lec-meta"><span>${meta}</span></div>
      <div class="hero-actions" style="margin-top:.4rem">
        <a class="btn btn-primary" href="#${data.sections[0].id}">${t("lab_start")} <span aria-hidden="true" class="arw">←</span></a>
        <a class="btn btn-ghost" href="practice.html?id=${data.lecture}">${t("test_yourself")}</a>
      </div>
    </div>
  </section>

  <div class="wrap">
    <nav class="toc" aria-label="أجزاء اللاب">
      ${data.sections.map((s) => `<a href="#${s.id}">${esc(s.title_ar)}</a>`).join("")}
      <a href="lecture.html?id=${data.lecture}">${t("lab_explain_link")}</a>
    </nav>
    ${sections}
    <div class="lec-end">
      <div class="pdf-card">
        <div>
          <strong>${t("lab_done_t")}</strong>
          <span>${t("lab_done_d")}</span>
        </div>
        <a class="btn btn-ink" href="practice.html?id=${data.lecture}">${t("test_yourself")}</a>
      </div>
      <div class="pager">
        <a href="lecture.html?id=${data.lecture}"><span class="k">${t("lab_full_explain")}</span><span class="t">${esc(data.title_ar)}</span></a>
        <a href="index.html#lectures"><span class="k">${t("lab_all_lectures")}</span><span class="t">CSAI 101</span></a>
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
  const id = idFromURL();
  const data = await loadJSON("content/labs/" + id + ".json");
  const dataEn = await loadJSON("content/en/labs/" + id + ".json").catch(() => null);
  app.innerHTML = renderLab(data, dataEn);
  wireCopyButtons();
  if (location.hash) {
    const go = () => {
      const t = document.querySelector(location.hash);
      if (t) t.scrollIntoView({ block: "start" });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }
}

boot().catch((e) => {
  console.error(e);
  document.getElementById("app").innerHTML =
    '<div class="wrap"><div class="soon"><span class="badge">'+t("soon_badge")+'</span><h1>'+t("lab_not_ready_t")+'</h1><p>'+t("lab_not_ready_d")+'</p><a class="btn btn-line" href="lab.html?id=01">Lab 01</a></div></div>';
});
