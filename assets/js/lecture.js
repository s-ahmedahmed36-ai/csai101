/* CSAI 101 — lecture page renderer.
   Reads ?id=NN, loads content/course.json + content/lectures/NN.json and builds the page.
   Adding a lecture never touches this file. */

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toAr = (n) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR_DIGITS[+d]);
const toArNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("failed to load " + path);
  return res.json();
}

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
      out += `<div class="term"><dt>${esc(b.t)}</dt><dd>${esc(b.d)}</dd></div>`;
      continue;
    }
    if (openTerms) { out += "</dl>"; openTerms = false; }
    if (b.type === "code") {
      out += `<div class="code"><button class="copy" type="button">copy</button><pre>${esc(b.lines.join("\n"))}</pre></div>`;
    } else if (b.type === "note") {
      const text = b.text.replace(/^خد بالك\s*/, "");
      out += `<div class="note"><span class="label">خد بالك</span><p>${esc(text)}</p></div>`;
    } else if (b.type === "text") {
      out += `<p>${esc(b.text)}</p>`;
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

function renderLecture(course, lec, data) {
  const idx = course.lectures.findIndex((l) => l.id === lec.id);
  const prev = course.lectures[idx - 1];
  const next = course.lectures[idx + 1];

  const toc = data.parts.map((p) => {
    const nums = p.slides.map((s) => s.n);
    const range = nums.length ? `${toArNum(Math.min(...nums))}–${toArNum(Math.max(...nums))}` : p.range;
    return `<a href="#${p.id}"><b>${range}</b>${esc(p.title_ar)}</a>`;
  }).join("");

  const parts = data.parts.map((p) => `
    <section class="part" id="${p.id}">
      <div class="part-head">
        <span class="range">شرائح ${esc(p.range)}</span>
        <h2>${esc(p.title_ar)}</h2>
        ${p.title_en ? `<div class="en">${esc(p.title_en)}</div>` : ""}
      </div>
      ${p.slides.map(renderSlide).join("")}
    </section>`).join("");

  const pager = (l, kind) => l ? `
    <a href="lecture.html?id=${l.id}">
      <span class="k">${kind === "prev" ? "المحاضرة السابقة" : "المحاضرة التالية"}</span>
      <span class="t">${esc(l.title_ar)}${l.status !== "published" ? " · لسه مش منزّلة" : ""}</span>
    </a>` : `<span></span>`;

  document.title = `المحاضرة ${toArNum(data.n)}: ${data.title_ar} — CSAI 101`;

  return `
  <section class="lec-hero">
    <div class="wrap lec-hero-in">
      <div class="crumbs">
        <a href="index.html">CSAI 101</a> <span>/</span>
        <a href="index.html#lectures">المحاضرات</a> <span>/</span>
        <span>المحاضرة ${toArNum(data.n)} من ${toArNum(course.lectures.length)}</span>
      </div>
      <h1>${esc(data.title_ar)}</h1>
      <div class="en-title">Lecture ${esc(data.id)} — ${esc(data.title_en)}</div>
      <p class="lede">${esc(data.subtitle_ar || "")}</p>
      <div class="lec-meta">
        <span>${toArNum(data.stats.slides)} شريحة</span><span class="sep">·</span>
        <span>${toArNum(data.stats.parts)} أجزاء</span><span class="sep">·</span>
        <span>${toArNum(data.stats.terms)} مصطلح</span><span class="sep">·</span>
        <span>حوالي ${toArNum(data.stats.minutes)} دقيقة قراية</span>
      </div>
      <div class="hero-actions" style="margin-top:.4rem">
        <a class="btn btn-primary" href="#p1">ابدأ القراءة <span aria-hidden="true">←</span></a>
        <a class="btn btn-ghost" href="${esc(data.pdf)}" download>نزّل الـ PDF</a>
      </div>
    </div>
  </section>

  <div class="wrap">
    <section class="outcomes">
      <h2>بعد المحاضرة دي هتعرف</h2>
      <ul>${data.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
    </section>
  </div>

  <div class="wrap">
    <nav class="toc" aria-label="أجزاء المحاضرة">${toc}</nav>
    ${parts}
    <div class="lec-end">
      <div class="pdf-card">
        <div>
          <strong>الملف الكامل للتحميل</strong>
          <span>${toArNum(data.stats.slides)} شريحة مشروحة، والكود، والمعجم، وأسئلة المحاضرة محلولة.</span>
        </div>
        <a class="btn btn-ink" href="${esc(data.pdf)}" download>نزّل الـ PDF</a>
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
      <span class="badge">لسه مش منزّلة</span>
      <h1>${lec.kind === "intro" ? esc(lec.title_ar) : "المحاضرة " + toArNum(lec.n) + " لسه مش جاهزة"}</h1>
      <p>هتنزل هنا بنفس شكل المحاضرة الأولى: الشرح شريحة شريحة، الكود جاهز للنسخ، وملف PDF تنزّله.</p>
      <div class="hero-actions" style="justify-content:center">
        ${next ? `<a class="btn btn-primary" href="lecture.html?id=${next.id}">${next.status === "published" ? "افتح" : "شوف شرائح"} المحاضرة ${toArNum(next.n)} <span aria-hidden="true">←</span></a>` : ""}
        ${prev ? `<a class="btn btn-line" href="lecture.html?id=${prev.id}">المحاضرة ${toArNum(prev.n)}</a>` : `<a class="btn btn-line" href="index.html#lectures">كل المحاضرات</a>`}
      </div>
    </div>
  </div>`;
}

function renderDeck(course, lec) {
  const idx = course.lectures.findIndex((l) => l.id === lec.id);
  const next = course.lectures.slice(idx + 1).find((l) => l.status === "published" || l.status === "deck");
  const prev = course.lectures.slice(0, idx).reverse().find((l) => l.status === "published" || l.status === "deck");
  const label = lec.kind === "intro" ? esc(lec.title_ar) : "المحاضرة " + toArNum(lec.n);
  return `
  <section class="lec-hero">
    <div class="wrap lec-hero-in">
      <div class="crumbs">
        <a href="index.html">CSAI 101</a> <span>/</span>
        <a href="index.html#lectures">المحاضرات</a> <span>/</span>
        <span>${label}</span>
      </div>
      <h1>${esc(lec.title_ar)}</h1>
      ${lec.title_en ? `<div class="en-title">${esc(lec.title_en)}</div>` : ""}
      <p class="lede">${esc(lec.summary_ar || "شرائح المحاضرة الأصلية، زي ما نزلت من الكورس.")}</p>
      <div class="hero-actions" style="margin-top:.4rem">
        <a class="btn btn-primary" href="${esc(lec.deck)}" download>نزّل شرائح المحاضرة <span aria-hidden="true">←</span></a>
        <a class="btn btn-ghost" href="index.html#lectures">كل المحاضرات</a>
      </div>
    </div>
  </section>

  <div class="wrap">
    <section class="outcomes">
      <h2>الشرح المكتوب لسه بيتكتب</h2>
      <ul>
        <li>المحاضرة الأولى هي اللي شرحها كامل على الموقع دلوقتي: شريحة شريحة، بالمصري، بالكود.</li>
        <li>المحاضرة دي شرائحها جاهزة تفتحها وتذاكر منها، والشرح بتاعها هينزل هنا بنفس شكل المحاضرة الأولى.</li>
      </ul>
    </section>

    <div class="lec-end">
      <div class="pdf-card">
        <div>
          <strong>شرائح المحاضرة (PDF)</strong>
          <span>الملف الأصلي للمحاضرة، تحمله وتفتحه على أي جهاز.</span>
        </div>
        <a class="btn btn-ink" href="${esc(lec.deck)}" download>نزّل الشرائح</a>
      </div>
      <div class="pager">
        ${prev ? `<a href="lecture.html?id=${prev.id}"><span class="k">المحاضرة السابقة</span><span class="t">${esc(prev.title_ar)}</span></a>` : "<span></span>"}
        ${next ? `<a href="lecture.html?id=${next.id}"><span class="k">المحاضرة التالية</span><span class="t">${esc(next.title_ar)}</span></a>` : "<span></span>"}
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
  const course = await loadJSON("content/course.json");
  const id = idFromURL();
  const lec = course.lectures.find((l) => l.id === id) || course.lectures[0];

  if (lec.status === "deck" && lec.deck) {
    app.innerHTML = renderDeck(course, lec);
    document.title = `${lec.title_ar} — CSAI 101`;
    return;
  }

  if (lec.status !== "published" || !lec.file) {
    app.innerHTML = renderSoon(course, lec);
    document.title = `المحاضرة ${toArNum(lec.n)} — CSAI 101`;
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
    '<div class="wrap"><div class="soon"><h1>مش قادر يحمّل المحاضرة</h1><p>جرّب تحديث الصفحة، أو ارجع لقائمة المحاضرات.</p><a class="btn btn-line" href="index.html#lectures">كل المحاضرات</a></div></div>';
});
