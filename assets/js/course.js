/* CSAI 101 — course hub renderer.
   Everything on this page comes from content/course.json.
   To add a lecture: drop content/lectures/NN.json and add one entry there. */

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toAr = (n) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR_DIGITS[+d]);
const toArNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("failed to load " + path);
  return res.json();
}

function lectureCard(lec) {
  const published = lec.status === "published";
  const deck = lec.status === "deck";
  const intro = lec.kind === "intro";
  const open = published || deck;

  const el = document.createElement(open ? "a" : "div");
  el.className = "lec " + (published ? "is-open" : deck ? "is-deck" : "is-soon");
  if (open) el.href = "lecture.html?id=" + lec.id;

  const pill = published
    ? '<span class="pill pill-open">الشرح كامل</span>'
    : deck
      ? '<span class="pill pill-deck">الشرائح متاحة</span>'
      : '<span class="pill pill-soon">قريبًا</span>';

  let body;
  if (published) {
    body = `<p>${lec.summary_ar || ""}</p>
      <div class="lec-foot"><span>${lec.meta || ""}</span>
      <span class="lec-open-link">افتح المحاضرة <span aria-hidden="true">←</span></span></div>`;
  } else if (deck) {
    body = `<p>شرائح المحاضرة الأصلية جاهزة تفتحها. الشرح المكتوب لسه بيتكتب.</p>
      <div class="lec-foot"><span>شرائح PDF</span>
      <span class="lec-open-link">افتح المحاضرة <span aria-hidden="true">←</span></span></div>`;
  } else if (intro) {
    body = `<p>${lec.summary_ar || ""}</p>
      <div class="lec-foot"><span>شرائح PDF</span>
      <span class="lec-open-link">افتح <span aria-hidden="true">←</span></span></div>`;
  } else {
    body = `<p class="soon-line">هتنزل هنا أول ما تخلص.</p>`;
  }

  el.innerHTML = `
    <div class="lec-top">
      <span class="lec-num${intro ? " lec-num-intro" : ""}">${intro ? "مقدمة" : toAr(lec.n)}</span>
      ${pill}
    </div>
    <h3>${lec.title_ar}</h3>
    ${lec.title_en ? `<div class="en">${lec.title_en}</div>` : ""}
    ${body}`;
  return el;
}

function introStrip(lec) {
  const el = document.createElement("a");
  el.className = "intro-strip";
  el.href = "lecture.html?id=" + lec.id;
  el.innerHTML = `
    <div class="intro-strip-main">
      <span class="intro-kicker">ابدأ من هنا</span>
      <h3>${lec.title_ar}</h3>
      <div class="en">${lec.title_en || ""}</div>
      <p>${lec.summary_ar || ""}</p>
    </div>
    <span class="intro-strip-go">افتح المقدمة <span aria-hidden="true">←</span></span>`;
  return el;
}

async function renderHub() {
  const course = await loadJSON("content/course.json");
  const grid = document.getElementById("lectureGrid");
  const strip = document.getElementById("introStrip");
  const intro = course.lectures.find((l) => l.kind === "intro");
  const numbered = course.lectures.filter((l) => l.kind !== "intro");
  if (strip) {
    strip.innerHTML = "";
    if (intro) strip.appendChild(introStrip(intro));
  }
  if (grid) {
    grid.innerHTML = "";
    numbered.forEach((lec) => grid.appendChild(lectureCard(lec)));
  }

  const published = course.lectures.filter((l) => l.status === "published");
  let slides = 0, terms = 0;
  for (const lec of published) {
    if (!lec.file) continue;
    try {
      const data = await loadJSON(lec.file);
      slides += data.stats?.slides || 0;
      terms += data.stats?.terms || 0;
    } catch (e) { /* a missing lecture file must not break the hub */ }
  }

  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("statLectures", toArNum(numbered.length));
  set("statReady", toArNum(published.length));
  if (slides) set("statSlides", toArNum(slides));
  if (terms) set("statTerms", toArNum(terms));
  set("footYear", "2026");
}

renderHub().catch((e) => {
  console.error(e);
  const grid = document.getElementById("lectureGrid");
  if (grid) grid.innerHTML = '<p>مش قادر يحمّل قائمة المحاضرات. جرّب تحديث الصفحة.</p>';
});
