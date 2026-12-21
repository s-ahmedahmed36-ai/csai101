# CSAI 101 — course site

موقع بيجمع محاضرات CSAI 101 كلها في مكان واحد: الشرح شريحة شريحة بالمصري، الكود جاهز
للنسخ، وكل محاضرة ليها PDF تنزّله.

Static site, no build step, no server. GitHub Pages serves it as-is.


## اللغتين (عربي / English)

العربي والإنجليزي بيتعرضوا مع بعض في كل صفحة، مفيش زرار تبديل في الهيدر. الصفحة RTL
لأنها عربية أولًا، والإنجليزي بيتكتب جوه نفس السطر من غير ما يبوّظ الاتجاه، لأن المسافات
والحدود في الـ CSS مكتوبة بـ logical properties (`margin-inline`, `border-inline-start`).

- نصوص الواجهة كلها في `assets/js/i18n.js` (كائن `STR` للغتين). أي نص جديد بيتضاف هناك
  ويتستخدم في الـ JS بـ `t("key")` أو في الـ HTML بـ `data-i18n="key"`.
- المحتوى: العربي في `content/lectures/01.json` و `content/labs/01.json`،
  والإنجليزي في `content/en/lectures/01.json` و `content/en/labs/01.json` و `content/en/course.json`.
  نفس الشكل بالظبط، فالرندر واحد.
- الأسئلة ملف واحد بلغتين: كل سؤال فيه `q` و `q_en`، و `options` و `options_en`،
  و `why` و `why_en`، و `src` (جملة المصدر من الشرح).

## بنك الأسئلة (practice mode)

`content/questions/NN.json` — بنك أسئلة لكل محاضرة، ٥٥٣٩ سؤال إجمالًا (٥٠٠ لـ ٥٢٤ في كل ملف)، كل واحد فيه:

```json
{
  "id": "q001", "slide": 4, "type": "recall",
  "q": "السؤال بالعربي", "q_en": "The question in English",
  "options": ["...", "...", "...", "..."],
  "options_en": ["...", "...", "...", "..."],
  "answer": 0,
  "why": "ليه الإجابة صح", "why_en": "Why this is right",
  "src": "The line from the lecture this came from"
}
```

`type` واحد من: `recall` / `apply` / `code` / `trap` / `arith` / `trace` / `error` / `combined`.
`slide` لازم يكون رقم شريحة موجودة، و `src` لازم يكون فيه جملة من الشرح نفسه — ده اللي بيخلي
البنك موثوق.

## شيتات اللاب

`content/labs/01.json` بنفس فكرة المحاضرات: أقسام، وكل قسم فيه بنود. بند `fix` فيه كود غلط
وحل وقائمة أخطاء، وبند `write` فيه نص التمرين الإنجليزي، وشرح بالمصري، والحل، والتشغيل الحقيقي
(`inputs` و `run` — الاتنين متولّدين من تشغيل الكود فعلًا، مش مكتوبين بإيد).

## إزاي تضيف محاضرة جديدة

Adding lecture 2 is a content job, not a code job. Two steps:

1. **Drop the content file.** Put `content/lectures/02.json` next to `01.json`.
   Its shape is exactly `content/lectures/01.json`:

   ```json
   {
     "id": "02",
     "n": 2,
     "title_ar": "عنوان المحاضرة",
     "title_en": "Lecture Title",
     "subtitle_ar": "سطر بيقول المحاضرة بتغطي إيه",
     "pdf": "assets/pdf/CSAI101-L02-....pdf",
     "stats": { "slides": 0, "parts": 0, "terms": 0, "minutes": 45 },
     "outcomes": ["بعد المحاضرة دي هتعرف ..."],
     "parts": [
       {
         "id": "p1",
         "title_ar": "اسم الجزء",
         "title_en": "Part name",
         "range": "1–5",
         "slides": [
           {
             "n": 1,
             "title_ar": "عنوان الشريحة",
             "title_en": "Slide title",
             "blocks": [
               { "type": "text", "text": "سطر بيقول الشريحة بتقول إيه." },
               { "type": "term", "t": "variable", "d": "متغير: مساحة ليها اسم بتخزن قيمة." },
               { "type": "code", "lines": ["x = 4", "print(x)"] },
               { "type": "note", "text": "خد بالك ..." }
             ]
           }
         ]
       }
     ]
   }
   ```

   Block types: `text` (paragraph), `term` (English term + Egyptian-Arabic explanation),
   `code` (lines, copied with the copy button), `note` (the "خد بالك" callout).

2. **Add one entry** to `content/course.json` under `lectures`, with `status: "published"`
   and `file` pointing at the new JSON. Real title goes in `title_ar` / `title_en`.

A lecture can also exist with only its slide deck, before its explanation is written:

```json
{ "id": "02", "n": 2, "title_ar": "الانتقاء والتكرار", "title_en": "Selection and Looping",
  "status": "deck", "deck": "assets/pdf/lectures/L02.pdf" }
```

`status` decides what the page shows: `published` (full explanation), `deck` (slide PDF to
download, explanation still coming), `soon` (nothing yet). `kind: "intro"` marks the course
introduction, which sits before lecture 1 and is not numbered.

That's it. No page is rebuilt and no HTML is touched: `lecture.html` reads `?id=NN`,
loads `content/course.json`, then the lecture's own JSON. A lecture whose `status` is not
`"published"` shows the honest "لسه مش منزّلة" state, so a lecture that is still a deck, or not
written yet, is a real page and not a broken link. Today all 11 lectures are published; only the
course introduction (id 00) is deck-only.

The PDF goes in `assets/pdf/`; nothing else needs to change.

## Structure

```
index.html                 hub: hero, stats, the 12 lecture cards
lecture.html               one lecture, rendered from content/lectures/NN.json
assets/css/style.css       all styling (RTL, Arabic type scale, phone layout)
assets/js/course.js        hub renderer
assets/js/lecture.js       lecture renderer
assets/pdf/                the downloadable PDFs
content/course.json        course meta + the 12 lecture entries
content/lectures/NN.json   one file per lecture
```

## Local preview

Any static server works, because the pages fetch JSON:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` straight from the filesystem will
not work (browsers block `fetch` on `file://`).

## Notes

- Arabic-first, `dir="rtl"`, IBM Plex Sans Arabic for text and JetBrains Mono for code.
- Content source: the lecture slides by Dr. Ahmed Hamdy Abdel Gawad, CSAI 101, Fall 2026.
  The site explains the slides; it does not replace them.
