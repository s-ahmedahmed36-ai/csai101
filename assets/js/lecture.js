/* CSAI 101 — lecture page renderer, bilingual.
   Arabic leads and English follows in the same block: the reader gets both,
   no switch. Reads content/lectures/NN.json + content/en/lectures/NN.json. */

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toAr = (n) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR_DIGITS[+d]);
const toArNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
const num = (n) => toArNum(n);
const pad2 = (n) => toAr(n);
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("failed to load " + path);
  return res.json();
}

/* Latin runs inside Arabic prose get their own direction so brackets and
   multi-word English phrases cannot flip or split. */
const isolateParens = (s) => s.replace(/\(([A-Za-z][A-Za-z0-9 _.,+\-*/&'’]*)\)/g, "\u2066($1)\u2069");
const isolateSpec = (s) => String(s).replace(/%[-+ 0-9.]*[sdife]/g, (m) => "\u2066" + m + "\u2069");
const dirify = (s) => isolateSpec(isolateParens(String(s == null ? "" : s))).replace(
  /[A-Za-z][A-Za-z0-9_.+\-*/=()'"#%:;,\[\]{}]*(?:[ \u00A0]+[A-Za-z0-9_.+\-*/=()'"#%:;,\[\]{}]+)*/g,
  (m) => "\u2066" + m + "\u2069");
const prose = (s) => esc(dirify(s));  /* isolate first, escape second: entities must not be split */
const en = (s) => esc(s);

function idFromURL() {
  const p = new URLSearchParams(location.search);
  return (p.get("id") || "01").replace(/[^0-9]/g, "").padStart(2, "0").slice(-2);
}

/* ---------- blocks: Arabic first, English under it ---------- */
function pairBlock(arHtml, enHtml, cls) {
  return `<div class="bi ${cls || ""}">
    <div class="bi-ar">${arHtml}</div>
    ${enHtml ? `<div class="bi-en" dir="ltr">${enHtml}</div>` : ""}
  </div>`;
}

function renderBlocks(arBlocks, enBlocks) {
  let out = "";
  let openTerms = false;
  const enAt = (i) => (enBlocks && enBlocks[i] && enBlocks[i].type === arBlocks[i].type) ? enBlocks[i] : null;

  arBlocks.forEach((b, i) => {
    const e = enAt(i);
    if (b.type === "term") {
      if (!openTerms) { out += '<dl class="terms">'; openTerms = true; }
      out += `<div class="term">
        <dt>${esc(dirify(b.t))}</dt>
        <dd>${prose(b.d)}</dd>
        ${e && e.d ? `<dd class="en">${en(e.d)}</dd>` : ""}
      </div>`;
      return;
    }
    if (openTerms) { out += "</dl>"; openTerms = false; }

    if (b.type === "explain") {
      const rows = [["يعني إيه", "What it is", b.what, e && e.what],
                    ["ليه", "Why it exists", b.why, e && e.why],
                    ["مثال", "Example", b.example, e && e.example]];
      if (b.trap) rows.push(["الغلطة", "The trap", b.trap, e && e.trap]);
      out += `<div class="explain">` + rows.map(([ka, ke, va, ve]) =>
        `<div class="ex${ka === "الغلطة" ? " ex-trap" : ""}">
           <span class="ex-k">${ka}<i>${ke}</i></span>
           <div class="ex-body">
             <p>${prose(va)}</p>
             ${ve ? `<p class="en" dir="ltr">${en(ve)}</p>` : ""}
           </div>
         </div>`).join("") + `</div>`;
    } else if (b.type === "answer") {
      const lines = String(b.text).split("\n").filter((l) => l.trim());
      const enLines = e ? String(e.text).split("\n").filter((l) => l.trim()) : [];
      out += `<div class="worked">
        <span class="label">التمرين محلول<i>Worked answer</i></span>
        <div class="worked-ar">${lines.map((l) => `<p>${prose(l)}</p>`).join("")}</div>
        ${enLines.length ? `<div class="worked-en" dir="ltr">${enLines.map((l) => `<p>${en(l)}</p>`).join("")}</div>` : ""}
      </div>`;
    } else if (b.type === "code") {
      out += `<div class="code"><button class="copy" type="button">copy</button><pre>${esc(b.lines.join("\n"))}</pre></div>`;
    } else if (b.type === "note") {
      const text = b.text.replace(/^خد بالك\s*/, "");
      out += `<div class="note">
        <span class="label">خد بالك<i>Watch out</i></span>
        <p>${prose(text)}</p>
        ${e && e.text ? `<p class="en" dir="ltr">${en(e.text)}</p>` : ""}
      </div>`;
    } else if (b.type === "text") {
      out += `<p>${prose(b.text)}</p>`;
    }
  });
  if (openTerms) out += "</dl>";
  return out;
}

function renderSlide(s, se) {
  return `
  <article class="slide" id="s${s.n}">
    <div class="slide-head">
      <span class="slide-n">${num(s.n)}</span>
      <h3>${esc(s.title_ar)}</h3>
      ${se && se.title_ar ? `<span class="en">${esc(se.title_ar)}</span>` : ""}
    </div>
    ${renderBlocks(s.blocks, se ? se.blocks : null)}
  </article>`;
}

function studyBand(data) {
  const cards = [];
  if (data.practice) {
    cards.push(`
      <a class="study-card" href="practice.html?id=${data.id}">
        <span class="k">بنك أسئلة · ${num(data.practice.count)} سؤال</span>
        <strong>اختبر نفسك على المحاضرة</strong>
        <span class="d">سؤال ورا سؤال، كل واحد جنبه رقم الشريحة وليه الإجابة صح. تصحيح فوري، والتقدّم محفوظ في المتصفح.</span>
        <span class="go">ابدأ الاختبار <span aria-hidden="true">←</span></span>
      </a>`);
  }
  if (data.lab) {
    cards.push(`
      <a class="study-card" href="lab.html?id=${data.lab.id}">
        <span class="k">شيت اللاب</span>
        <strong>${esc(data.lab.title_ar)}</strong>
        <span class="d">${esc(data.lab.summary_ar || "")}</span>
        <span class="go">افتح الشيت <span aria-hidden="true">←</span></span>
      </a>`);
  }
  if (!cards.length) return "";
  return `<section class="study">
    <div class="study-head">
      <span class="kicker">بعد ما تقرا</span>
      <h2>ثبّت اللي قريته</h2>
    </div>
    <div class="study-grid">${cards.join("")}</div>
  </section>`;
}

function renderLecture(course, lec, data, dataEn) {
  const idx = course.lectures.findIndex((l) => l.id === lec.id);
  const prev = course.lectures[idx - 1];
  const next = course.lectures[idx + 1];
  const enParts = (dataEn && dataEn.parts) || [];

  const toc = data.parts.map((p) => {
    const nums = p.slides.map((s) => s.n);
    const range = nums.length ? `${num(Math.min(...nums))}–${num(Math.max(...nums))}` : p.range;
    return `<a href="#${p.id}"><b>${range}</b>${esc(p.title_ar)}</a>`;
  }).join("");

  const parts = data.parts.map((p, pi) => {
    const pe = enParts.find((x) => x.id === p.id) || enParts[pi];
    return `
    <section class="part" id="${p.id}">
      <div class="part-head">
        <span class="range">شرائح ⁦${esc(p.range)}⁩</span>
        <h2>${esc(p.title_ar)}</h2>
        ${pe ? `<div class="en">${esc(pe.title_ar)}</div>` : ""}
      </div>
      ${p.summary_ar ? `<div class="part-sum">
        <p>${prose(p.summary_ar)}</p>
        ${pe && pe.summary_en ? `<p class="en" dir="ltr">${en(pe.summary_en)}</p>` : ""}
      </div>` : ""}
      ${p.slides.map((s, si) => renderSlide(s, pe ? pe.slides[si] : null)).join("")}
    </section>`;
  }).join("");

  const pager = (l, kind) => l ? `
    <a href="lecture.html?id=${l.id}">
      <span class="k">${kind === "prev" ? "المحاضرة السابقة" : "المحاضرة التالية"}</span>
      <span class="t">${esc(l.title_ar)}${l.status !== "published" ? " · لسه مش منزّلة" : ""}</span>
    </a>` : `<span></span>`;

  document.title = `المحاضرة ${num(data.n)}: ${data.title_ar} — CSAI 101`;

  return `
  <section class="lec-hero">
    <div class="wrap lec-hero-in">
      <div class="crumbs">
        <a href="index.html">CSAI 101</a> <span>/</span>
        <a href="index.html#lectures">المحاضرات</a> <span>/</span>
        <span>المحاضرة ${num(data.n)} من ${num(course.lectures.filter((l) => l.kind !== "intro").length)}</span>
      </div>
      <h1>${esc(data.title_ar)}</h1>
      <div class="en-title">${esc(data.title_en || (dataEn && dataEn.title_ar) || "")}</div>
      <p class="lede">${esc(data.subtitle_ar || "")}</p>
      ${dataEn && dataEn.subtitle_ar ? `<p class="lede lede-en" dir="ltr">${esc(dataEn.subtitle_ar)}</p>` : ""}
      <div class="lec-meta">
        <span>${num(data.stats.slides)} شريحة</span><span class="sep">·</span>
        <span>${num(data.stats.parts)} أجزاء</span><span class="sep">·</span>
        <span>${num(data.stats.terms)} مصطلح</span><span class="sep">·</span>
        <span>حوالي ${num(data.stats.minutes)} دقيقة قراية</span>
      </div>
      <div class="hero-actions" style="margin-top:.4rem">
        <a class="btn btn-primary" href="#p1">ابدأ القراءة <span aria-hidden="true">←</span></a>
        ${data.practice ? `<a class="btn btn-ghost" href="practice.html?id=${data.id}">اختبر نفسك</a>` : `<a class="btn btn-ghost" href="${esc(data.pdf)}" download>نزّل الـ PDF</a>`}
      </div>
    </div>
  </section>

  <div class="wrap">
    <section class="outcomes">
      <h2>بعد المحاضرة دي هتعرف</h2>
      <ul>${data.outcomes.map((o, i) => `<li>
        <span>${prose(o)}</span>
        ${dataEn && dataEn.outcomes && dataEn.outcomes[i] ? `<span class="en" dir="ltr">${en(dataEn.outcomes[i])}</span>` : ""}
      </li>`).join("")}</ul>
    </section>
    ${studyBand(data)}
  </div>

  <div class="wrap">
    <nav class="toc" aria-label="أجزاء المحاضرة">${toc}</nav>
    ${parts}
    <div class="lec-end">
      <div class="pdf-card">
        <div>
          <strong>الملف الكامل للتحميل</strong>
          <span>${num(data.stats.slides)} شريحة مشروحة، والكود، والمعجم، وأسئلة المحاضرة محلولة.</span>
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
      <h1>${lec.kind === "intro" ? esc(lec.title_ar) : "المحاضرة " + num(lec.n) + " لسه مش جاهزة"}</h1>
      <p>هتنزل هنا بنفس شكل المحاضرة الأولى: الشرح شريحة شريحة بالعربي والإنجليزي، الكود جاهز للنسخ، وملف PDF تنزّله.</p>
      <div class="hero-actions" style="justify-content:center">
        ${next ? `<a class="btn btn-primary" href="lecture.html?id=${next.id}">${next.status === "published" ? "افتح" : "شوف شرائح"} المحاضرة ${num(next.n)} <span aria-hidden="true">←</span></a>` : ""}
        ${prev ? `<a class="btn btn-line" href="lecture.html?id=${prev.id}">المحاضرة ${num(prev.n)}</a>` : `<a class="btn btn-line" href="index.html#lectures">كل المحاضرات</a>`}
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
        <li>المحاضرة الأولى هي اللي شرحها كامل على الموقع دلوقتي: شريحة شريحة، بالعربي والإنجليزي، بالكود.</li>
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
    document.title = `المحاضرة ${num(lec.n)} — CSAI 101`;
    return;
  }

  const data = await loadJSON(lec.file);
  const dataEn = await loadJSON("content/en/lectures/" + id + ".json").catch(() => null);
  app.innerHTML = renderLecture(course, lec, data, dataEn);
  wireCopyButtons();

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
