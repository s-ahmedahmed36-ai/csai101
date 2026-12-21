/* CSAI 101 — language layer.
   One switch for the whole site: عربي / English.
   The choice is stored and every page follows it; layout direction flips with it. */

const LANG_KEY = "csai101:lang";

const STR = {
  ar: {
    dir: "rtl",
    nav_lectures: "كل المحاضرات",
    nav_home: "الرئيسية",
    nav_lecture: "المحاضرة",
    brand_sub: "أساسيات البرمجة وعلوم الحاسب",
    hero_eyebrow: "Zewail City · CSAI 101 · Fall 2026",
    hero_h1: "كل محاضرات البايثون<br><em>في مكان واحد.</em>",
    hero_lead: "شرح كل كلمة ومصطلح في المحاضرة، بالمصري، وبنفس ترتيب الشرائح. المصطلح سايبه إنجليزي لأنه هو اللي هيجيلك في الامتحان — وجنبه معناه وليه هو هنا. الكود كله جاهز تنسخه، وكل محاضرة ليها ملف PDF تنزّله وتذاكر منه من غير نت.",
    hero_cta1: "افتح المحاضرة الأولى",
    hero_cta2: "شوف الـ ١٢ محاضرة",
    stat_lectures: "محاضرة في الكورس",
    stat_ready: "منزّلة بالكامل",
    stat_slides: "شريحة مشروحة",
    stat_terms: "مصطلح بمعناه",
    sec_lectures_kicker: "المحاضرات",
    sec_lectures_title: "١٢ محاضرة، من أول برنامج لآخر الكورس",
    sec_lectures_lead: "«الشرح كامل» معناها المحاضرة جاهزة بالكامل: الشرح شريحة شريحة والكود والـ PDF. «الشرائح متاحة» معناها تقدر تنزّل شرائح المحاضرة الأصلية، والشرح المكتوب هينزل هنا بعدها. الباقي هينزل أول ما يخلص.",
    sec_how_kicker: "إزاي تستخدم الموقع",
    sec_how_title: "اقرا، جرّب، ونزّل",
    sec_how_lead: "كل محاضرة مبنية بنفس الترتيب اللي بتمشي بيه المحاضرة نفسها.",
    step1_t: "اقرا الشرح شريحة شريحة",
    step1_d: "كل شريحة في المحاضرة ليها بلوك: يعني إيه، وليه، ومثال، وبعدها المصطلحات اللي فيها بمعناها.",
    step2_t: "خد الكود جاهز",
    step2_d: "أي كود في المحاضرة موجود في بلوك تقدر تنسخه بزرار واحد، وتشغّله عندك زي ما هو.",
    step3_t: "خد بالك من الغلطة",
    step3_d: "في كل جزء تقريبًا ملاحظة «خد بالك» — دي الغلطة اللي الطلبة بيقعوا فيها في النقطة دي بالظبط.",
    step4_t: "اختبر نفسك",
    step4_d: "٢٠٠ سؤال على المحاضرة الأولى، كل واحد جنبه رقم الشريحة، وتصحيح فوري، وشيت اللاب بالحل والتشغيل.",
    footer_note: "الشرح مبني على شرائح المحاضرات من إعداد د. أحمد حمدي عبد الجواد",
    crumb_all: "المحاضرات",
    crumb_lecture: "المحاضرة",
    crumb_lab: "شيت اللاب",
    read_start: "ابدأ القراءة",
    download_pdf: "نزّل الـ PDF",
    test_yourself: "اختبر نفسك",
    outcomes_title: "بعد المحاضرة دي هتعرف",
    part_slides: "شرائح",
    note_label: "خد بالك",
    worked_label: "التمرين محلول",
    pdf_card_t: "الملف الكامل للتحميل",
    pdf_card_d: "شريحة مشروحة، والكود، والمعجم، وأسئلة المحاضرة محلولة.",
    download: "نزّل الـ PDF",
    prev_lecture: "المحاضرة السابقة",
    next_lecture: "المحاضرة التالية",
    soon_badge: "لسه مش منزّلة",
    soon_title: "لسه مش جاهزة",
    soon_body: "هتنزل هنا بنفس شكل المحاضرة الأولى: الشرح شريحة شريحة، الكود جاهز للنسخ، وملف PDF تنزّله.",
    deck_download: "نزّل شرائح المحاضرة",
    deck_card_t: "شرائح المحاضرة (PDF)",
    deck_card_d: "الملف الأصلي للمحاضرة، تحمله وتفتحه على أي جهاز.",
    deck_soon_t: "الشرح المكتوب لسه بيتكتب",
    deck_soon_1: "المحاضرة الأولى هي اللي شرحها كامل على الموقع دلوقتي: شريحة شريحة، بالمصري، بالكود.",
    deck_soon_2: "المحاضرة دي شرائحها جاهزة تفتحها وتذاكر منها، والشرح بتاعها هينزل هنا بنفس شكل المحاضرة الأولى.",
    deck_slides_meta: "شرائح PDF",
    open_lecture: "افتح المحاضرة",
    study_kicker: "بعد ما تقرا",
    study_title: "ثبّت اللي قريته",
    study_practice_t: "اختبر نفسك على المحاضرة",
    study_practice_d: "سؤال ورا سؤال، كل واحد جنبه رقم الشريحة وليه الإجابة صح. تصحيح فوري، والتقدّم محفوظ في المتصفح.",
    study_practice_go: "ابدأ الاختبار",
    study_lab_k: "شيت اللاب",
    study_lab_go: "افتح الشيت",
    prac_question: "سؤال",
    prac_of: "من",
    prac_right: "صح",
    prac_wrong: "غلط",
    prac_next: "السؤال اللي بعده",
    prac_result: "شوف النتيجة",
    prac_correct: "صح",
    prac_incorrect: "غلط",
    prac_answer_is: "الإجابة الصح:",
    prac_source: "المصدر من الشرح:",
    prac_v_good: "جاهز للمحاضرة دي.",
    prac_v_mid: "كويس، بس فيه حاجات ترجع لها.",
    prac_v_low: "ارجع للشرح تاني قبل ما تكمل.",
    prac_redo: "أعد الأسئلة الغلط",
    prac_restart: "ابدأ من الأول",
    prac_back: "ارجع للمحاضرة",
    prac_wrong_title: "اللي غلطت فيه",
    prac_loading: "بيحمّل الأسئلة…",
    prac_not_ready_t: "الأسئلة لسه مش جاهزة للمحاضرة دي",
    prac_not_ready_d: "المحاضرة الأولى هي اللي فيها بنك أسئلة دلوقتي.",
    lab_part: "الجزء",
    lab_fix_t: "كود فيه أخطاء",
    lab_fix_tag: "صحّحه",
    lab_reveal_fix: "شوف الحل والأخطاء",
    lab_reveal_write: "شوف الحل والتشغيل",
    lab_wrong_code: "الكود الغلط",
    lab_right_code: "الكود الصح",
    lab_solution: "الحل",
    lab_inputs: "المدخلات",
    lab_output: "اللي بيطلع على الشاشة",
    lab_start: "ابدأ من التصحيح",
    lab_explain_link: "شرح المحاضرة",
    lab_loading: "بيحمّل شيت اللاب…",
    lab_not_ready_t: "شيت اللاب ده لسه مش منزّل",
    lab_not_ready_d: "شيت اللاب الأول هو اللي جاهز دلوقتي، وكل شيت بينزل مع محاضرته.",
    lab_done_t: "خلصت اللاب؟",
    lab_done_d: "روح للمحاضرة تاني، أو جرّب ٢٠٠ سؤال على نفس الشرائح.",
    lab_all_lectures: "كل المحاضرات",
    lab_full_explain: "الشرح الكامل",
    lab_meta_fix: "تصحيح أخطاء",
    lab_meta_prog: "برامج",
    lab_meta_tested: "كل حل مشغّل ومجرّب",
    load_error_t: "مش قادر يحمّل المحاضرة",
    load_error_d: "جرّب تحديث الصفحة، أو ارجع لقائمة المحاضرات.",
    lang_switch: "English",
    page_titles: { hub: "CSAI 101 — كل المحاضرات", lecture: "محاضرة", practice: "اختبر نفسك", lab: "شيت اللاب" }
  },
  en: {
    dir: "ltr",
    nav_lectures: "All lectures",
    nav_home: "Home",
    nav_lecture: "Lecture",
    brand_sub: "Programming & Computer Science Fundamentals",
    hero_eyebrow: "Zewail City · CSAI 101 · Fall 2026",
    hero_h1: "Every Python lecture<br><em>in one place.</em>",
    hero_lead: "Every word and every term in the lecture, explained in plain language and in the same order as the slides. The term stays in English because that is what shows up in the exam — with its meaning next to it and why it is there. All the code is ready to copy, and every lecture has a PDF you can download and study from offline.",
    hero_cta1: "Open the first lecture",
    hero_cta2: "See all 12 lectures",
    stat_lectures: "lectures in the course",
    stat_ready: "fully published",
    stat_slides: "slides explained",
    stat_terms: "terms defined",
    sec_lectures_kicker: "Lectures",
    sec_lectures_title: "12 lectures, from the first program to the end of the course",
    sec_lectures_lead: "“Full explanation” means the lecture is complete: slide by slide, with the code and the PDF. “Slides available” means you can download the original deck and the written explanation will land here later. The rest arrive as they are finished.",
    sec_how_kicker: "How to use the site",
    sec_how_title: "Read, practise, download",
    sec_how_lead: "Every lecture follows the same order the lecture itself follows.",
    step1_t: "Read it slide by slide",
    step1_d: "Each slide gets a block: what it is, why it exists, an example, then the terms it uses with their meanings.",
    step2_t: "Take the code",
    step2_d: "Any code in the lecture sits in a block you can copy with one button and run as it is.",
    step3_t: "Watch the trap",
    step3_d: "Almost every part has a “watch out” note: the exact mistake students make at that point.",
    step4_t: "Test yourself",
    step4_d: "200 questions on the first lecture, each tagged with its slide, marked instantly, plus the lab sheet with solutions and real output.",
    footer_note: "Explanations built on the lecture slides prepared by Dr. Ahmed Hamdy Abdel-Gawad",
    crumb_all: "Lectures",
    crumb_lecture: "Lecture",
    crumb_lab: "Lab sheet",
    read_start: "Start reading",
    download_pdf: "Download the PDF",
    test_yourself: "Test yourself",
    outcomes_title: "By the end of this lecture you can",
    part_slides: "Slides",
    note_label: "Watch out",
    worked_label: "Worked answer",
    pdf_card_t: "The full file",
    pdf_card_d: "slides explained, the code, the glossary, and the lecture questions answered.",
    download: "Download the PDF",
    prev_lecture: "Previous lecture",
    next_lecture: "Next lecture",
    soon_badge: "Not published yet",
    soon_title: "Not ready yet",
    soon_body: "It will arrive here in the same shape as the first lecture: slide by slide, code ready to copy, and a PDF to download.",
    deck_download: "Download the slides",
    deck_card_t: "Lecture slides (PDF)",
    deck_card_d: "The original deck, ready to open on any device.",
    deck_soon_t: "The written explanation is still being written",
    deck_soon_1: "The first lecture is the one fully explained on the site right now: slide by slide, with the code.",
    deck_soon_2: "This lecture's slides are ready to study from, and its written explanation will land here in the same shape as the first lecture.",
    deck_slides_meta: "PDF slides",
    open_lecture: "Open the lecture",
    study_kicker: "After you read",
    study_title: "Lock it in",
    study_practice_t: "Test yourself on this lecture",
    study_practice_d: "One question at a time, each tagged with its slide and explained. Instant marking, and your progress is saved in the browser.",
    study_practice_go: "Start the test",
    study_lab_k: "Lab sheet",
    study_lab_go: "Open the sheet",
    prac_question: "Question",
    prac_of: "of",
    prac_right: "right",
    prac_wrong: "wrong",
    prac_next: "Next question",
    prac_result: "See the result",
    prac_correct: "Correct",
    prac_incorrect: "Not quite",
    prac_answer_is: "Correct answer:",
    prac_source: "From the lecture:",
    prac_v_good: "You are ready for this lecture.",
    prac_v_mid: "Solid, but a few things need another look.",
    prac_v_low: "Go back through the explanation before moving on.",
    prac_redo: "Redo the ones I missed",
    prac_restart: "Start over",
    prac_back: "Back to the lecture",
    prac_wrong_title: "What you missed",
    prac_loading: "Loading the questions…",
    prac_not_ready_t: "The questions are not ready for this lecture yet",
    prac_not_ready_d: "The first lecture is the one with a question bank right now.",
    lab_part: "Part",
    lab_fix_t: "This code has errors",
    lab_fix_tag: "Fix it",
    lab_reveal_fix: "Show the fix and the errors",
    lab_reveal_write: "Show the solution and the run",
    lab_wrong_code: "The broken code",
    lab_right_code: "The fixed code",
    lab_solution: "Solution",
    lab_inputs: "Input",
    lab_output: "On screen",
    lab_start: "Start with the fixes",
    lab_explain_link: "The lecture",
    lab_loading: "Loading the lab sheet…",
    lab_not_ready_t: "This lab sheet is not published yet",
    lab_not_ready_d: "Lab 01 is the one ready now, and each sheet arrives with its lecture.",
    lab_done_t: "Finished the lab?",
    lab_done_d: "Go back through the lecture, or try 200 questions on the same slides.",
    lab_all_lectures: "All lectures",
    lab_full_explain: "Full explanation",
    lab_meta_fix: "code fixes",
    lab_meta_prog: "programs",
    lab_meta_tested: "every solution run and tested",
    load_error_t: "Could not load the lecture",
    load_error_d: "Try refreshing the page, or go back to the lecture list.",
    lang_switch: "عربي",
    page_titles: { hub: "CSAI 101 — all lectures", lecture: "Lecture", practice: "Test yourself", lab: "Lab sheet" }
  }
};


Object.assign(STR.ar, {
  pill_open: "الشرح كامل", pill_deck: "الشرائح متاحة", pill_soon: "قريبًا",
  intro_word: "مقدمة", intro_kicker: "ابدأ من هنا", intro_open: "افتح المقدمة",
  card_deck_body: "شرائح المحاضرة الأصلية جاهزة تفتحها. الشرح المكتوب لسه بيتكتب.",
  card_soon_body: "هتنزل هنا أول ما تخلص.",
  hub_error: "مش قادر يحمّل قائمة المحاضرات. جرّب تحديث الصفحة.",
  u_slides: "شريحة", u_parts: "أجزاء", u_terms: "مصطلح", u_minutes: "حوالي", u_min: "دقيقة قراية",
  u_questions: "سؤال",
  ex_what: "يعني إيه", ex_why: "ليه", ex_example: "مثال", ex_trap: "الغلطة",
  open_word: "افتح", see_slides_word: "شوف شرائح",
  deck_lede: "شرائح المحاضرة الأصلية، زي ما نزلت من الكورس.",
  bank_kicker: "بنك أسئلة",
  portrait_name: "أحمد",
  portrait_line: "علوم الحاسب والذكاء الاصطناعي — مدينة زويل للعلوم والتكنولوجيا",
  slide_word: "شريحة"
});
Object.assign(STR.en, {
  pill_open: "Full explanation", pill_deck: "Slides available", pill_soon: "Soon",
  intro_word: "Intro", intro_kicker: "Start here", intro_open: "Open the intro",
  card_deck_body: "The original slides are ready to study from. The written explanation is still being written.",
  card_soon_body: "It lands here as soon as it is finished.",
  hub_error: "Could not load the lecture list. Try refreshing the page.",
  u_slides: "slides", u_parts: "parts", u_terms: "terms", u_minutes: "about", u_min: "min read",
  u_questions: "questions",
  ex_what: "What it is", ex_why: "Why it exists", ex_example: "Example", ex_trap: "The trap",
  open_word: "Open", see_slides_word: "See the slides of",
  deck_lede: "The original lecture slides, exactly as they came from the course.",
  bank_kicker: "Question bank",
  portrait_name: "Ahmed Gamea",
  portrait_line: "Computer Science and Artificial Intelligence — Zewail City of Science and Technology",
  slide_word: "Slide"
});

const LANG = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch (e) { /* private mode */ }
  return "ar";
})();

const T = STR[LANG];
const t = (key) => (T[key] == null ? key : T[key]);
const isEN = LANG === "en";

function setLang(next) {
  try { localStorage.setItem(LANG_KEY, next); } catch (e) { /* ignore */ }
  const url = new URL(location.href);
  location.replace(url.toString());
}

/* fills [data-i18n] / [data-i18n-html] / [data-i18n-aria] before anything renders */
function applyStatic() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = T.dir;
  document.body.classList.toggle("lang-en", isEN);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = t(el.dataset.i18n);
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const v = t(el.dataset.i18nHtml);
    if (v != null) el.innerHTML = v;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const v = t(el.dataset.i18nAria);
    if (v != null) el.setAttribute("aria-label", v);
  });
  document.querySelectorAll("[data-lang-set]").forEach((el) => {
    el.classList.toggle("is-on", el.dataset.langSet === LANG);
    el.addEventListener("click", (ev) => {
      ev.preventDefault();
      if (el.dataset.langSet !== LANG) setLang(el.dataset.langSet);
    });
  });
}

/* keeps the current page + query when the language changes */
applyStatic();
